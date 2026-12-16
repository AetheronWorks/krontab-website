/* Waitlist API client. Turns every possible HTTP/network outcome into one of a few
   result kinds the form can render. Only a backend-confirmed save returns kind 'success'. */

const TIMEOUT_MS = 20000;

/** Personal data only ever goes over HTTPS. Plain http is allowed for local development hosts. */
export function isSafeEndpoint(endpoint) {
  try {
    const u = new URL(endpoint);
    return u.protocol === 'https:' || (u.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname));
  } catch {
    return false;
  }
}

/**
 * @returns {Promise<
 *   | { kind: 'success', confirmationEmailSent: boolean }
 *   | { kind: 'duplicate' }
 *   | { kind: 'validation', fields: Record<string, string> }
 *   | { kind: 'bot' }
 *   | { kind: 'rate_limited' }
 *   | { kind: 'error' }
 * >}
 */
export async function submitWaitlist(endpoint, payload, { fetchImpl = fetch, timeoutMs = TIMEOUT_MS } = {}) {
  if (!endpoint || !isSafeEndpoint(endpoint)) return { kind: 'error', reason: 'not_configured' };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  let res, body;
  try {
    res = await fetchImpl(endpoint, {
      method: 'POST',
      credentials: 'omit', // the API needs no cookies; never send any
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    body = await res.json().catch(() => null);
  } catch {
    return { kind: 'error', reason: 'network' };
  } finally {
    clearTimeout(timer);
  }

  const code = body?.code;
  if (res.ok && body?.success === true && code === 'REGISTERED') {
    return { kind: 'success', confirmationEmailSent: body.confirmationEmailSent === true };
  }
  if (code === 'ALREADY_REGISTERED') return { kind: 'duplicate' };
  if (code === 'VALIDATION_ERROR') return { kind: 'validation', fields: body.fields && typeof body.fields === 'object' ? body.fields : {} };
  if (code === 'BOT_CHECK_FAILED') return { kind: 'bot' };
  if (code === 'RATE_LIMITED' || res.status === 429) return { kind: 'rate_limited' };
  return { kind: 'error', reason: 'server' };
}
