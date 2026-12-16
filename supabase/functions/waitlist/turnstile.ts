// Optional Cloudflare Turnstile bot check. Enabled when TURNSTILE_SECRET_KEY is set.

export type BotVerifier = (token: string, remoteIp: string | null) => Promise<boolean>;

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export function createTurnstileVerifier(opts: { secret: string; fetch?: typeof fetch }): BotVerifier {
  const doFetch = opts.fetch ?? fetch;
  return async (token, remoteIp) => {
    if (!token || token.length > 2048) return false;
    const form = new URLSearchParams({ secret: opts.secret, response: token });
    if (remoteIp) form.set('remoteip', remoteIp);
    try {
      const res = await doFetch(VERIFY_URL, { method: 'POST', body: form, signal: AbortSignal.timeout(5000) });
      if (!res.ok) return false;
      const data = (await res.json()) as { success?: boolean };
      return data.success === true;
    } catch {
      return false;
    }
  };
}
