import { describe, expect, it, vi } from 'vitest';
import { createSupabaseStore } from '../../supabase/functions/waitlist/store.ts';
import { adminNotificationEmail, confirmationEmail, createResendSender, escapeHtml } from '../../supabase/functions/waitlist/email.ts';
import { createTurnstileVerifier } from '../../supabase/functions/waitlist/turnstile.ts';

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const input = { name: 'Ana', email: 'ana@example.com', whatsapp: null, source: 'landing_page' };

describe('Supabase store (PostgREST)', () => {
  it('inserts through the REST API with the service key and returns the row', async () => {
    const fetch = vi.fn(async () => json(201, [{ id: 'u1', created_at: '2026-12-15T00:00:00Z' }]));
    const store = createSupabaseStore({ url: 'https://p.supabase.co/', serviceKey: 'eyJhbGciOi.test', fetch });
    expect(await store.insertSignup(input)).toEqual({ ok: true, signup: { id: 'u1', created_at: '2026-12-15T00:00:00Z' } });
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://p.supabase.co/rest/v1/waitlist_signups?select=id,created_at');
    const h = init.headers as Record<string, string>;
    expect(h.apikey).toBe('eyJhbGciOi.test');
    expect(h.Authorization).toBe('Bearer eyJhbGciOi.test');
    expect(h.Prefer).toBe('return=representation');
    expect(JSON.parse(init.body as string)).toEqual(input);
  });

  it('sends new-style secret keys only as apikey', async () => {
    const fetch = vi.fn(async () => json(201, [{ id: 'u1', created_at: 'x' }]));
    await createSupabaseStore({ url: 'https://p.supabase.co', serviceKey: 'sb_secret_abc', fetch }).insertSignup(input);
    const h = (fetch.mock.calls[0] as unknown as [string, RequestInit])[1].headers as Record<string, string>;
    expect(h.apikey).toBe('sb_secret_abc');
    expect(h.Authorization).toBeUndefined();
  });

  it('maps a unique violation to duplicate', async () => {
    const fetch = vi.fn(async () => json(409, { code: '23505', message: 'duplicate key value violates unique constraint "waitlist_signups_email_key" Key (lower(email))=(ana@example.com)' }));
    const r = await createSupabaseStore({ url: 'https://p', serviceKey: 'k', fetch }).insertSignup(input);
    expect(r).toEqual({ ok: false, reason: 'duplicate' });
  });

  it('maps other failures to a generic error without the database message', async () => {
    const fetch = vi.fn(async () => json(400, { code: '23514', message: 'violates check constraint ... ana@example.com' }));
    const r = await createSupabaseStore({ url: 'https://p', serviceKey: 'k', fetch }).insertSignup(input);
    expect(r).toEqual({ ok: false, reason: 'error', detail: 'http 400 code 23514' });
    const down = vi.fn(async () => { throw new TypeError('fetch failed'); });
    expect(await createSupabaseStore({ url: 'https://p', serviceKey: 'k', fetch: down }).insertSignup(input)).toMatchObject({ ok: false, reason: 'error' });
  });

  it('calls the rate limit RPC and marks confirmations only once', async () => {
    const fetch = vi.fn(async (url: string) => (url.includes('/rpc/') ? json(200, false) : new Response(null, { status: 204 })));
    const store = createSupabaseStore({ url: 'https://p', serviceKey: 'k', fetch: fetch as unknown as typeof globalThis.fetch });
    expect(await store.rateLimitHit('ip:abc', 5, 600)).toBe(false);
    expect(JSON.parse((fetch.mock.calls[0] as unknown as [string, RequestInit])[1].body as string)).toEqual({ p_bucket: 'ip:abc', p_limit: 5, p_window_seconds: 600 });
    await store.markConfirmationSent('u1');
    const [url, init] = fetch.mock.calls[1] as unknown as [string, RequestInit];
    expect(url).toBe('https://p/rest/v1/waitlist_signups?id=eq.u1&confirmation_sent_at=is.null');
    expect(init.method).toBe('PATCH');
  });

  it('throws when the rate limit RPC fails, so the handler can fail open', async () => {
    const fetch = vi.fn(async () => json(500, {}));
    await expect(createSupabaseStore({ url: 'https://p', serviceKey: 'k', fetch }).rateLimitHit('b', 1, 1)).rejects.toThrow();
  });
});

describe('Resend sender', () => {
  it('posts to Resend with the idempotency key and reply-to', async () => {
    const fetch = vi.fn(async () => json(200, { id: 'em_1' }));
    const sender = createResendSender({ apiKey: 're_test', from: 'Krontab <hello@krontab.co>', fetch });
    const r = await sender.send({ to: 'ana@example.com', subject: 's', html: '<p>h</p>', text: 't', replyTo: 'founder@krontab.co', idempotencyKey: 'waitlist-confirmation/u1' });
    expect(r).toEqual({ ok: true, id: 'em_1' });
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.resend.com/emails');
    const h = init.headers as Record<string, string>;
    expect(h.Authorization).toBe('Bearer re_test');
    expect(h['Idempotency-Key']).toBe('waitlist-confirmation/u1');
    expect(JSON.parse(init.body as string)).toEqual({ from: 'Krontab <hello@krontab.co>', to: ['ana@example.com'], subject: 's', html: '<p>h</p>', text: 't', reply_to: 'founder@krontab.co' });
  });

  it('reports API and network failures instead of throwing', async () => {
    const bad = createResendSender({ apiKey: 'k', from: 'f', fetch: vi.fn(async () => json(422, { name: 'validation_error' })) });
    expect(await bad.send({ to: 'a', subject: 's', html: 'h', text: 't', idempotencyKey: 'k' })).toEqual({ ok: false, detail: 'http 422 validation_error' });
    const down = createResendSender({ apiKey: 'k', from: 'f', fetch: vi.fn(async () => { throw new TypeError('x'); }) });
    expect(await down.send({ to: 'a', subject: 's', html: 'h', text: 't', idempotencyKey: 'k' })).toMatchObject({ ok: false });
  });
});

describe('email templates', () => {
  it('confirmation uses the requested copy and escapes the name', () => {
    const e = confirmationEmail({ name: '<script>alert(1)</script> & Co' });
    expect(e.subject).toBe("You're on the Krontab waitlist!");
    expect(e.text).toContain("You've successfully joined our waitlist.");
    expect(e.text).toContain("We'll contact you when we're ready to welcome our founding restaurants.");
    expect(e.html).not.toContain('<script>');
    expect(e.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt; &amp; Co');
  });

  it('admin notice lists every field and escapes them', () => {
    const e = adminNotificationEmail({ name: 'A"<b>', email: 'a@example.com', whatsapp: null, createdAt: '2026-12-15T08:30:00.123Z' });
    expect(e.text).toContain('Registered: 2026-12-15 08:30:00 UTC');
    expect(e.text).toContain('WhatsApp: Not provided');
    expect(e.html).toContain('A&quot;&lt;b&gt;');
  });

  it('escapeHtml covers the five special characters', () => {
    expect(escapeHtml(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&#39;');
  });
});

describe('Turnstile verifier', () => {
  it('accepts only a successful siteverify response', async () => {
    const ok = createTurnstileVerifier({ secret: 's', fetch: vi.fn(async () => json(200, { success: true })) });
    expect(await ok('tok', '1.2.3.4')).toBe(true);
    const no = createTurnstileVerifier({ secret: 's', fetch: vi.fn(async () => json(200, { success: false })) });
    expect(await no('tok', null)).toBe(false);
    expect(await ok('', null)).toBe(false);
    const down = createTurnstileVerifier({ secret: 's', fetch: vi.fn(async () => { throw new Error(); }) });
    expect(await down('tok', null)).toBe(false);
  });
});
