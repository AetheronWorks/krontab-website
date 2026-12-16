// Supabase Edge Function entry point (Deno). Reads configuration and wires the handler.
//
// Secrets (set with `supabase secrets set ...`; see README "Waitlist backend"):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY   injected automatically by Supabase
//   WAITLIST_ALLOWED_ORIGINS                  required, comma-separated, e.g. https://krontab.co,https://www.krontab.co
//   RESEND_API_KEY, WAITLIST_FROM_EMAIL       optional; without both, no emails are sent
//   WAITLIST_ADMIN_EMAIL                      optional; founder inbox for new-signup notices
//   TURNSTILE_SECRET_KEY                      optional; enables the Cloudflare Turnstile bot check

import { createHandler } from './handler.ts';
import { createSupabaseStore } from './store.ts';
import { createResendSender } from './email.ts';
import { createTurnstileVerifier } from './turnstile.ts';

const env = (k: string) => (Deno.env.get(k) ?? '').trim() || null;

const supabaseUrl = env('SUPABASE_URL');
const serviceKey = env('SUPABASE_SERVICE_ROLE_KEY');
if (!supabaseUrl || !serviceKey) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set');

const allowedOrigins = (env('WAITLIST_ALLOWED_ORIGINS') ?? '').split(',').map(s => s.trim().replace(/\/+$/, '')).filter(Boolean);
if (!allowedOrigins.length) console.warn(JSON.stringify({ fn: 'waitlist', event: 'no_allowed_origins', note: 'browser requests will be refused until WAITLIST_ALLOWED_ORIGINS is set' }));

const resendKey = env('RESEND_API_KEY');
const fromEmail = env('WAITLIST_FROM_EMAIL');
const turnstileSecret = env('TURNSTILE_SECRET_KEY');

const hmacKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(serviceKey), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
const hashKey = async (value: string) => {
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', hmacKey, new TextEncoder().encode(value)));
  return Array.from(sig.slice(0, 16), b => b.toString(16).padStart(2, '0')).join('');
};

const handle = createHandler({
  store: createSupabaseStore({ url: supabaseUrl, serviceKey }),
  email: resendKey && fromEmail ? createResendSender({ apiKey: resendKey, from: fromEmail }) : null,
  adminEmail: env('WAITLIST_ADMIN_EMAIL'),
  verifyBot: turnstileSecret ? createTurnstileVerifier({ secret: turnstileSecret }) : null,
  allowedOrigins,
  hashKey,
  // Structured logs without personal data: event names, signup ids and error codes only.
  log: (event, data) => console.log(JSON.stringify({ fn: 'waitlist', event, ...data })),
});

Deno.serve(async req => {
  try {
    return await handle(req);
  } catch (e) {
    console.error(JSON.stringify({ fn: 'waitlist', event: 'unhandled_error', error: (e as Error).name }));
    return new Response(JSON.stringify({ success: false, code: 'SERVER_ERROR', message: 'Something went wrong on our side. Please try again in a moment.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
});
