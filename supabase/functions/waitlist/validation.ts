// Server-side validation and normalization for waitlist signups.
// Runtime-neutral (no Deno or Node APIs) so it runs in the Edge Function and in Vitest.

export interface SignupInput {
  name: string;
  email: string;
  whatsapp: string | null;
}

export type FieldErrors = Partial<Record<keyof SignupInput, string>>;

export type ValidationResult =
  | { ok: true; value: SignupInput }
  | { ok: false; fields: FieldErrors };

const NAME_MIN = 2;
const NAME_MAX = 100;
const EMAIL_MAX = 254;
const EMAIL_LOCAL_MAX = 64;

// Pragmatic email check: one @, no whitespace or characters that are never valid unquoted,
// dot-separated domain labels, alphabetic TLD of 2+ chars. Matches the database check.
const EMAIL_RE = /^[^\s@"(),:;<>[\]\\]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\u0000-\u001f\u007f-\u009f]/;
// E.164: + then 8-15 digits, first digit non-zero.
const E164_RE = /^\+[1-9]\d{7,14}$/;

/** Trim, lower-case and NFC-normalize an email. Does NOT strip dots or +tags. */
export function normalizeEmail(raw: string): string {
  return raw.normalize('NFC').trim().toLowerCase();
}

/** Strip spacing/punctuation and convert a leading 00 to +. Returns null if empty. */
export function normalizeWhatsapp(raw: string): string | null {
  const compact = raw.trim().replace(/[\s().\- ]/g, '');
  if (!compact) return null;
  return compact.startsWith('00') ? '+' + compact.slice(2) : compact;
}

export function normalizeName(raw: string): string {
  return raw.normalize('NFC').trim().replace(/\s+/g, ' ');
}

export function validateSignup(body: unknown): ValidationResult {
  const fields: FieldErrors = {};
  const src = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;

  // name
  let name = '';
  if (typeof src.name !== 'string' || !normalizeName(src.name)) {
    fields.name = 'Enter your name.';
  } else {
    name = normalizeName(src.name);
    if (CONTROL_RE.test(name)) fields.name = 'Your name contains characters we can\'t accept.';
    else if (name.length < NAME_MIN) fields.name = 'Enter your name.';
    else if (name.length > NAME_MAX) fields.name = `Use ${NAME_MAX} characters or fewer.`;
  }

  // email
  let email = '';
  if (typeof src.email !== 'string' || !src.email.trim()) {
    fields.email = 'Enter your email.';
  } else {
    email = normalizeEmail(src.email);
    const local = email.split('@')[0] ?? '';
    if (email.length > EMAIL_MAX || local.length > EMAIL_LOCAL_MAX || !EMAIL_RE.test(email) || email.includes('..')) {
      fields.email = 'Enter a valid email, like name@restaurant.com.';
    }
  }

  // whatsapp (optional)
  let whatsapp: string | null = null;
  if (src.whatsapp !== undefined && src.whatsapp !== null) {
    if (typeof src.whatsapp !== 'string') {
      fields.whatsapp = 'Enter the number with its country code, like +971 50 123 4567, or leave it empty.';
    } else {
      whatsapp = normalizeWhatsapp(src.whatsapp);
      if (whatsapp !== null && !E164_RE.test(whatsapp)) {
        fields.whatsapp = 'Enter the number with its country code, like +971 50 123 4567, or leave it empty.';
      }
    }
  }

  if (Object.keys(fields).length) return { ok: false, fields };
  return { ok: true, value: { name, email, whatsapp } };
}
