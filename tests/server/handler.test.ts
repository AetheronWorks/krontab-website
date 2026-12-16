import { describe, expect, it, vi } from 'vitest';
import { createHandler, type HandlerDeps } from '../../supabase/functions/waitlist/handler.ts';
import type { WaitlistStore } from '../../supabase/functions/waitlist/store.ts';
import type { EmailMessage, EmailSender } from '../../supabase/functions/waitlist/email.ts';

const ORIGIN = 'https://krontab.co';

/** In-memory stand-in for the database with the same uniqueness and rate-limit semantics. */
function memoryStore(opts: { failInsert?: boolean; failRateLimit?: boolean } = {}) {
  const rows: { id: string; email: string; name: string; whatsapp: string | null; source: string; confirmation_sent_at: string | null }[] = [];
  const hits = new Map<string, number>();
  const store: WaitlistStore = {
    async insertSignup(input) {
      if (opts.failInsert) return { ok: false, reason: 'error', detail: 'http 503 code none' };
      if (rows.some(r => r.email.toLowerCase() === input.email.toLowerCase())) return { ok: false, reason: 'duplicate' };
      const row = { id: `id-${rows.length + 1}`, ...input, confirmation_sent_at: null };
      rows.push(row);
      return { ok: true, signup: { id: row.id, created_at: '2026-12-15T10:00:00.000Z' } };
    },
    async rateLimitHit(bucket, limit) {
      if (opts.failRateLimit) throw new Error('rpc down');
      const n = (hits.get(bucket) ?? 0) + 1;
      hits.set(bucket, n);
      return n <= limit;
    },
    async markConfirmationSent(id) {
      const r = rows.find(x => x.id === id);
      if (r && !r.confirmation_sent_at) r.confirmation_sent_at = new Date().toISOString();
    },
  };
  return { store, rows, hits };
}

function fakeEmail(fail: (m: EmailMessage) => boolean = () => false) {
  const sent: EmailMessage[] = [];
  const sender: EmailSender = {
    async send(m) {
      if (fail(m)) return { ok: false, detail: 'http 500 application_error' };
      sent.push(m);
      return { ok: true, id: `em-${sent.length}` };
    },
  };
  return { sender, sent };
}

function setup(over: Partial<HandlerDeps> = {}, storeOpts = {}) {
  const mem = memoryStore(storeOpts);
  const mail = fakeEmail();
  const logs: { event: string; data?: Record<string, unknown> }[] = [];
  const handle = createHandler({
    store: mem.store,
    email: mail.sender,
    adminEmail: 'founder@krontab.co',
    verifyBot: null,
    allowedOrigins: [ORIGIN],
    hashKey: async v => `h(${v})`,
    log: (event, data) => logs.push({ event, data }),
    ...over,
  });
  return { handle, ...mem, ...mail, logs };
}

let ipCounter = 0;
function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request('https://x.supabase.co/functions/v1/waitlist', {
    method: 'POST',
    headers: { origin: ORIGIN, 'content-type': 'application/json', 'x-forwarded-for': `10.0.0.${++ipCounter}`, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

const valid = { name: 'Restaurant Owner', email: 'owner@example.com', whatsapp: '+94771234567' };

describe('waitlist handler', () => {
  it('registers a valid signup, stores normalized data and sends both emails', async () => {
    const t = setup();
    const res = await t.handle(post({ ...valid, email: '  Owner@Example.com ' }));
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ success: true, code: 'REGISTERED', message: 'You have successfully joined the Krontab waitlist.', confirmationEmailSent: true });
    expect(res.headers.get('access-control-allow-origin')).toBe(ORIGIN);
    expect(t.rows).toHaveLength(1);
    expect(t.rows[0]).toMatchObject({ name: 'Restaurant Owner', email: 'owner@example.com', whatsapp: '+94771234567', source: 'landing_page' });
    expect(t.rows[0].confirmation_sent_at).not.toBeNull();
    const confirmation = t.sent.find(m => m.to === 'owner@example.com')!;
    expect(confirmation.subject).toBe("You're on the Krontab waitlist!");
    expect(confirmation.idempotencyKey).toBe('waitlist-confirmation/id-1');
    expect(confirmation.replyTo).toBe('founder@krontab.co');
    const admin = t.sent.find(m => m.to === 'founder@krontab.co')!;
    expect(admin.text).toContain('owner@example.com');
    expect(admin.text).toContain('+94771234567');
    expect(admin.text).toContain('2026-12-15 10:00:00 UTC');
  });

  it('works without a WhatsApp number', async () => {
    const t = setup();
    const res = await t.handle(post({ name: 'Ana', email: 'ana@example.com' }));
    expect(res.status).toBe(201);
    expect(t.rows[0].whatsapp).toBeNull();
    expect(t.sent.find(m => m.to === 'founder@krontab.co')!.text).toContain('WhatsApp: Not provided');
  });

  it.each([
    ['missing name', { email: 'a@example.com' }, 'name'],
    ['missing email', { name: 'Ana' }, 'email'],
    ['invalid email', { name: 'Ana', email: 'not-an-email' }, 'email'],
    ['invalid WhatsApp', { name: 'Ana', email: 'a@example.com', whatsapp: '12345' }, 'whatsapp'],
  ])('rejects %s with field-level errors', async (_l, body, field) => {
    const t = setup();
    const res = await t.handle(post(body));
    expect(res.status).toBe(422);
    const json = await res.json();
    expect(json).toMatchObject({ success: false, code: 'VALIDATION_ERROR', message: 'Please check your details and try again.' });
    expect(json.fields[field]).toBeTruthy();
    expect(t.rows).toHaveLength(0);
    expect(t.sent).toHaveLength(0);
  });

  it('rejects malformed JSON and non-object bodies', async () => {
    const t = setup();
    expect((await t.handle(post('{nope'))).status).toBe(400);
    expect((await t.handle(post('[1,2]'))).status).toBe(400);
  });

  it('reports duplicates case-insensitively and sends no second confirmation', async () => {
    const t = setup();
    await t.handle(post(valid));
    const res = await t.handle(post({ ...valid, email: 'OWNER@example.com ' }));
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ success: false, code: 'ALREADY_REGISTERED', message: 'This email is already registered.' });
    expect(t.rows).toHaveLength(1);
    expect(t.sent.filter(m => m.to === 'owner@example.com')).toHaveLength(1);
  });

  it('handles repeated concurrent submissions: one saved, the rest are duplicates', async () => {
    const t = setup();
    const results = await Promise.all([1, 2, 3].map(() => t.handle(post(valid))));
    expect(results.map(r => r.status).sort()).toEqual([201, 409, 409]);
    expect(t.rows).toHaveLength(1);
    expect(t.sent.filter(m => m.to === 'owner@example.com')).toHaveLength(1);
  });

  it('returns a safe 500 when the database fails, without leaking details', async () => {
    const t = setup({}, { failInsert: true });
    const res = await t.handle(post(valid));
    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json).toEqual({ success: false, code: 'SERVER_ERROR', message: 'Something went wrong on our side. Please try again in a moment.' });
    expect(t.sent).toHaveLength(0);
  });

  it('keeps the signup successful when the email service fails', async () => {
    const mail = fakeEmail(() => true);
    const t = setup({ email: mail.sender });
    const res = await t.handle(post(valid));
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ success: true, confirmationEmailSent: false });
    expect(t.rows).toHaveLength(1);
    expect(t.rows[0].confirmation_sent_at).toBeNull();
    expect(t.logs.map(l => l.event)).toEqual(expect.arrayContaining(['confirmation_email_failed', 'admin_email_failed']));
  });

  it('still reports the confirmation when only the admin email fails', async () => {
    const mail = fakeEmail(m => m.to === 'founder@krontab.co');
    const t = setup({ email: mail.sender });
    expect(await (await t.handle(post(valid))).json()).toMatchObject({ confirmationEmailSent: true });
  });

  it('registers without sending email when Resend is not configured', async () => {
    const t = setup({ email: null });
    const res = await t.handle(post(valid));
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ success: true, confirmationEmailSent: false });
    expect(t.logs.map(l => l.event)).toContain('email_not_configured');
  });

  it('rate limits per IP', async () => {
    const t = setup({ limits: { perIp: { limit: 2, windowSeconds: 600 } } });
    const ip = { 'x-forwarded-for': '203.0.113.9, 10.0.0.1' };
    expect((await t.handle(post({ ...valid, email: 'a1@example.com' }, ip))).status).toBe(201);
    expect((await t.handle(post({ ...valid, email: 'a2@example.com' }, ip))).status).toBe(201);
    const res = await t.handle(post({ ...valid, email: 'a3@example.com' }, ip));
    expect(res.status).toBe(429);
    expect(res.headers.get('retry-after')).toBe('600');
    expect(await res.json()).toMatchObject({ success: false, code: 'RATE_LIMITED' });
    // Keys are hashed; the raw IP never reaches the store.
    expect([...t.hits.keys()]).toContain('ip:h(203.0.113.9)');
    // Another IP is unaffected.
    expect((await t.handle(post({ ...valid, email: 'b@example.com' }))).status).toBe(201);
  });

  it('rate limits globally', async () => {
    const t = setup({ limits: { global: { limit: 1, windowSeconds: 3600 } } });
    expect((await t.handle(post(valid))).status).toBe(201);
    expect((await t.handle(post({ ...valid, email: 'c@example.com' }))).status).toBe(429);
  });

  it('counts invalid requests toward the rate limit', async () => {
    const t = setup({ limits: { perIp: { limit: 1, windowSeconds: 600 } } });
    const ip = { 'x-forwarded-for': '198.51.100.7' };
    expect((await t.handle(post({ name: '' }, ip))).status).toBe(422);
    expect((await t.handle(post(valid, ip))).status).toBe(429);
  });

  it('fails open when the rate limiter is unavailable', async () => {
    const t = setup({}, { failRateLimit: true });
    expect((await t.handle(post(valid))).status).toBe(201);
    expect(t.logs.map(l => l.event)).toContain('rate_limit_unavailable');
  });

  it('rejects the honeypot without saving', async () => {
    const t = setup();
    const res = await t.handle(post({ ...valid, website: 'http://spam.example' }));
    expect(res.status).toBe(400);
    expect(t.rows).toHaveLength(0);
  });

  it('enforces the Turnstile check when configured', async () => {
    const verifyBot = vi.fn(async (token: string) => token === 'good');
    const t = setup({ verifyBot });
    const bad = await t.handle(post({ ...valid, turnstileToken: 'bad' }));
    expect(bad.status).toBe(400);
    expect(await bad.json()).toMatchObject({ code: 'BOT_CHECK_FAILED' });
    expect((await t.handle(post({ ...valid }))).status).toBe(400);
    expect((await t.handle(post({ ...valid, turnstileToken: 'good' }))).status).toBe(201);
    expect(t.rows).toHaveLength(1);
  });

  it('does not spend a Turnstile token on invalid input', async () => {
    const verifyBot = vi.fn(async () => true);
    const t = setup({ verifyBot });
    await t.handle(post({ name: 'Ana', email: 'bad', turnstileToken: 'x' }));
    expect(verifyBot).not.toHaveBeenCalled();
  });

  it('enforces the CORS origin allowlist', async () => {
    const t = setup();
    const res = await t.handle(post(valid, { origin: 'https://evil.example' }));
    expect(res.status).toBe(403);
    expect(res.headers.get('access-control-allow-origin')).toBeNull();
    expect(t.rows).toHaveLength(0);
    const pre = await t.handle(new Request('https://x/', { method: 'OPTIONS', headers: { origin: ORIGIN } }));
    expect(pre.status).toBe(204);
    expect(pre.headers.get('access-control-allow-methods')).toContain('POST');
  });

  it('rejects other methods, content types and oversized bodies', async () => {
    const t = setup();
    expect((await t.handle(new Request('https://x/', { method: 'GET', headers: { origin: ORIGIN } }))).status).toBe(405);
    expect((await t.handle(post('name=a', { 'content-type': 'application/x-www-form-urlencoded' }))).status).toBe(415);
    expect((await t.handle(post({ ...valid, name: 'x'.repeat(20000) }))).status).toBe(413);
  });

  it('never logs personal data', async () => {
    const t = setup();
    await t.handle(post({ ...valid, email: 'private.person@example.com' }));
    await t.handle(post({ ...valid, email: 'private.person@example.com' }));
    await t.handle(post({ name: 'Secret Name', email: 'bad' }));
    const dump = JSON.stringify(t.logs);
    expect(dump).not.toMatch(/private\.person|Restaurant Owner|Secret Name|94771234567|10\.0\.0\./);
  });
});
