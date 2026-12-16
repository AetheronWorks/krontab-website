// Database access through Supabase's REST API (PostgREST), using the service_role key.
// PostgREST sends values as parameters, never as SQL text, so input cannot inject SQL.
// Plain fetch (no SDK) keeps this runtime-neutral and dependency-free.

import type { SignupInput } from './validation.ts';

export interface SavedSignup {
  id: string;
  created_at: string;
}

export type InsertResult =
  | { ok: true; signup: SavedSignup }
  | { ok: false; reason: 'duplicate' }
  | { ok: false; reason: 'error'; detail: string };

export interface WaitlistStore {
  insertSignup(input: SignupInput & { source: string }): Promise<InsertResult>;
  /** Returns true if the hit is within the limit. Throws on infrastructure errors. */
  rateLimitHit(bucket: string, limit: number, windowSeconds: number): Promise<boolean>;
  markConfirmationSent(id: string): Promise<void>;
}

const UNIQUE_VIOLATION = '23505';
const DB_TIMEOUT_MS = 8000;

export function createSupabaseStore(opts: {
  url: string;
  serviceKey: string;
  fetch?: typeof fetch;
}): WaitlistStore {
  const doFetch = opts.fetch ?? fetch;
  const base = opts.url.replace(/\/+$/, '') + '/rest/v1';
  const headers: Record<string, string> = {
    apikey: opts.serviceKey,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  // Legacy service_role keys are JWTs and also go in Authorization. New `sb_secret_` keys
  // must only be sent as `apikey`.
  if (opts.serviceKey.startsWith('eyJ')) headers.Authorization = `Bearer ${opts.serviceKey}`;

  const call = (path: string, init: RequestInit) =>
    doFetch(base + path, { ...init, headers: { ...headers, ...(init.headers as Record<string, string> | undefined) }, signal: AbortSignal.timeout(DB_TIMEOUT_MS) });

  return {
    async insertSignup(input) {
      let res: Response;
      try {
        res = await call('/waitlist_signups?select=id,created_at', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ name: input.name, email: input.email, whatsapp: input.whatsapp, source: input.source }),
        });
      } catch (e) {
        return { ok: false, reason: 'error', detail: `network: ${(e as Error).name}` };
      }
      if (res.ok) {
        const rows = (await res.json()) as SavedSignup[];
        const signup = Array.isArray(rows) ? rows[0] : undefined;
        if (!signup?.id) return { ok: false, reason: 'error', detail: 'insert returned no row' };
        return { ok: true, signup };
      }
      const err = (await res.json().catch(() => ({}))) as { code?: string };
      if (err.code === UNIQUE_VIOLATION) return { ok: false, reason: 'duplicate' };
      // Only status and Postgres error code: never the message, which can echo values.
      return { ok: false, reason: 'error', detail: `http ${res.status} code ${err.code ?? 'none'}` };
    },

    async rateLimitHit(bucket, limit, windowSeconds) {
      const res = await call('/rpc/waitlist_rate_limit_hit', {
        method: 'POST',
        body: JSON.stringify({ p_bucket: bucket, p_limit: limit, p_window_seconds: windowSeconds }),
      });
      if (!res.ok) throw new Error(`rate limit rpc failed: http ${res.status}`);
      return (await res.json()) === true;
    },

    async markConfirmationSent(id) {
      const res = await call(`/waitlist_signups?id=eq.${encodeURIComponent(id)}&confirmation_sent_at=is.null`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ confirmation_sent_at: new Date().toISOString() }),
      });
      if (!res.ok) throw new Error(`mark confirmation failed: http ${res.status}`);
    },
  };
}
