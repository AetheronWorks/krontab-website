// POST /functions/v1/waitlist — the waitlist registration endpoint.
// All dependencies are injected so the whole flow can be tested without Deno or Supabase.

import { validateSignup, type FieldErrors } from './validation.ts';
import type { WaitlistStore } from './store.ts';
import { adminNotificationEmail, confirmationEmail, type EmailSender } from './email.ts';
import type { BotVerifier } from './turnstile.ts';

export interface HandlerDeps {
  store: WaitlistStore;
  /** null when Resend is not configured: signups still work, emails are skipped. */
  email: EmailSender | null;
  adminEmail: string | null;
  /** null when Turnstile is not configured. */
  verifyBot: BotVerifier | null;
  /** Exact origins allowed to call the endpoint, e.g. https://krontab.co */
  allowedOrigins: string[];
  /** Keyed hash for client IPs, so raw IPs are never stored. */
  hashKey: (value: string) => Promise<string>;
  log?: (event: string, data?: Record<string, unknown>) => void;
  limits?: Partial<typeof DEFAULT_LIMITS>;
}

export const DEFAULT_LIMITS = {
  perIp: { limit: 5, windowSeconds: 600 },       // 5 attempts per IP per 10 minutes
  global: { limit: 300, windowSeconds: 3600 },   // 300 attempts per hour overall (caps email spend)
};

const MAX_BODY_BYTES = 10_000;
const SOURCE = 'landing_page';

export type ApiCode =
  | 'REGISTERED' | 'ALREADY_REGISTERED' | 'VALIDATION_ERROR' | 'BOT_CHECK_FAILED'
  | 'RATE_LIMITED' | 'METHOD_NOT_ALLOWED' | 'UNSUPPORTED_MEDIA_TYPE' | 'PAYLOAD_TOO_LARGE'
  | 'ORIGIN_NOT_ALLOWED' | 'SERVER_ERROR';

export interface ApiBody {
  success: boolean;
  code: ApiCode;
  message: string;
  fields?: FieldErrors;
  confirmationEmailSent?: boolean;
}

const MESSAGES: Record<ApiCode, string> = {
  REGISTERED: 'You have successfully joined the Krontab waitlist.',
  ALREADY_REGISTERED: 'This email is already registered.',
  VALIDATION_ERROR: 'Please check your details and try again.',
  BOT_CHECK_FAILED: "We couldn't complete the security check. Please try again.",
  RATE_LIMITED: 'Too many attempts. Please wait a few minutes and try again.',
  METHOD_NOT_ALLOWED: 'Method not allowed.',
  UNSUPPORTED_MEDIA_TYPE: 'Send the request as application/json.',
  PAYLOAD_TOO_LARGE: 'Request is too large.',
  ORIGIN_NOT_ALLOWED: 'Origin not allowed.',
  SERVER_ERROR: 'Something went wrong on our side. Please try again in a moment.',
};

export function clientIp(req: Request): string | null {
  const cf = req.headers.get('cf-connecting-ip');
  if (cf) return cf.trim();
  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0]!.trim() || null;
  return req.headers.get('x-real-ip')?.trim() || null;
}

export function createHandler(deps: HandlerDeps) {
  const log = deps.log ?? (() => {});
  const limits = { ...DEFAULT_LIMITS, ...deps.limits };
  const allowed = new Set(deps.allowedOrigins);

  const corsHeaders = (origin: string | null): Record<string, string> =>
    origin && allowed.has(origin)
      ? {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'content-type, accept',
          'Access-Control-Max-Age': '86400',
          Vary: 'Origin',
        }
      : { Vary: 'Origin' };

  return async function handle(req: Request): Promise<Response> {
    const origin = req.headers.get('origin');
    const cors = corsHeaders(origin);
    const reply = (status: number, code: ApiCode, extra: Partial<ApiBody> = {}, headers: Record<string, string> = {}) =>
      new Response(JSON.stringify({ success: code === 'REGISTERED', code, message: MESSAGES[code], ...extra } satisfies ApiBody), {
        status,
        headers: { ...cors, ...headers, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
      });

    // Browsers always send Origin on cross-origin POSTs. Requests from other sites are refused.
    // Requests without Origin (curl, server-to-server) are allowed but still rate limited.
    if (origin !== null && !allowed.has(origin)) {
      log('origin_rejected');
      return reply(403, 'ORIGIN_NOT_ALLOWED');
    }
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST') return reply(405, 'METHOD_NOT_ALLOWED', {}, { Allow: 'POST, OPTIONS' });
    if (!(req.headers.get('content-type') ?? '').toLowerCase().startsWith('application/json')) {
      return reply(415, 'UNSUPPORTED_MEDIA_TYPE');
    }

    // Rate limit before doing any other work, so junk requests count too.
    const ip = clientIp(req);
    try {
      const ipKey = 'ip:' + (await deps.hashKey(ip ?? 'unknown'));
      const [ipOk, globalOk] = await Promise.all([
        deps.store.rateLimitHit(ipKey, limits.perIp.limit, limits.perIp.windowSeconds),
        deps.store.rateLimitHit('global', limits.global.limit, limits.global.windowSeconds),
      ]);
      if (!ipOk || !globalOk) {
        log('rate_limited', { scope: ipOk ? 'global' : 'ip' });
        return reply(429, 'RATE_LIMITED', {}, { 'Retry-After': String(ipOk ? limits.global.windowSeconds : limits.perIp.windowSeconds) });
      }
    } catch (e) {
      // Fail open: a rate-limiter fault must not take signups down. Bot check and unique email still apply.
      log('rate_limit_unavailable', { error: (e as Error).message });
    }

    const raw = await req.text();
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return reply(413, 'PAYLOAD_TOO_LARGE');
    let body: Record<string, unknown>;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object');
      body = parsed;
    } catch {
      return reply(400, 'VALIDATION_ERROR');
    }

    // Honeypot: the hidden "website" field is never filled by people.
    if (typeof body.website === 'string' && body.website.trim()) {
      log('honeypot_triggered');
      return reply(400, 'VALIDATION_ERROR');
    }

    const result = validateSignup(body);
    if (!result.ok) {
      log('validation_failed', { fields: Object.keys(result.fields) });
      return reply(422, 'VALIDATION_ERROR', { fields: result.fields });
    }

    if (deps.verifyBot) {
      const token = typeof body.turnstileToken === 'string' ? body.turnstileToken : '';
      if (!(await deps.verifyBot(token, ip))) {
        log('bot_check_failed');
        return reply(400, 'BOT_CHECK_FAILED');
      }
    }

    const signup = result.value;
    const saved = await deps.store.insertSignup({ ...signup, source: SOURCE });
    if (!saved.ok) {
      if (saved.reason === 'duplicate') {
        log('duplicate_signup');
        return reply(409, 'ALREADY_REGISTERED');
      }
      log('insert_failed', { detail: saved.detail });
      return reply(500, 'SERVER_ERROR');
    }
    const { id, created_at } = saved.signup;
    log('signup_saved', { id, whatsapp: signup.whatsapp ? 'yes' : 'no' });

    // Emails: the signup is already saved, so failures here never fail the request.
    let confirmationEmailSent = false;
    if (!deps.email) {
      log('email_not_configured', { id });
    } else {
      const sender = deps.email;
      const confirm = confirmationEmail({ name: signup.name });
      const tasks: Promise<void>[] = [
        sender.send({ to: signup.email, ...confirm, replyTo: deps.adminEmail ?? undefined, idempotencyKey: `waitlist-confirmation/${id}` })
          .then(async r => {
            if (!r.ok) return log('confirmation_email_failed', { id, detail: r.detail });
            confirmationEmailSent = true;
            log('confirmation_email_sent', { id });
            await deps.store.markConfirmationSent(id).catch(e => log('mark_confirmation_failed', { id, error: (e as Error).message }));
          }),
      ];
      if (deps.adminEmail) {
        const notice = adminNotificationEmail({ ...signup, createdAt: created_at });
        tasks.push(
          sender.send({ to: deps.adminEmail, ...notice, idempotencyKey: `waitlist-admin/${id}` })
            .then(r => log(r.ok ? 'admin_email_sent' : 'admin_email_failed', { id, ...(r.ok ? {} : { detail: r.detail }) })),
        );
      } else {
        log('admin_email_not_configured', { id });
      }
      await Promise.allSettled(tasks);
    }

    return reply(201, 'REGISTERED', { confirmationEmailSent });
  };
}
