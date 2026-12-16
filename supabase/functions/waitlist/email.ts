// Transactional email through the Resend HTTP API, plus the two waitlist templates.
// Every user-supplied value is HTML-escaped before it goes into a template.

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Resend de-duplicates sends with the same key for 24 hours. */
  idempotencyKey: string;
}

export interface EmailSender {
  send(msg: EmailMessage): Promise<{ ok: true; id: string } | { ok: false; detail: string }>;
}

const RESEND_URL = 'https://api.resend.com/emails';
const EMAIL_TIMEOUT_MS = 8000;

export function createResendSender(opts: { apiKey: string; from: string; fetch?: typeof fetch }): EmailSender {
  const doFetch = opts.fetch ?? fetch;
  return {
    async send(msg) {
      try {
        const res = await doFetch(RESEND_URL, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${opts.apiKey}`,
            'Content-Type': 'application/json',
            'Idempotency-Key': msg.idempotencyKey,
          },
          body: JSON.stringify({
            from: opts.from,
            to: [msg.to],
            subject: msg.subject,
            html: msg.html,
            text: msg.text,
            ...(msg.replyTo ? { reply_to: msg.replyTo } : {}),
          }),
          signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
        });
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { name?: string };
          return { ok: false, detail: `http ${res.status} ${body.name ?? ''}`.trim() };
        }
        const body = (await res.json().catch(() => ({}))) as { id?: string };
        return { ok: true, id: body.id ?? '' };
      } catch (e) {
        return { ok: false, detail: `network: ${(e as Error).name}` };
      }
    },
  };
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

const wrap = (inner: string) => `<!DOCTYPE html>
<html lang="en"><body style="margin:0;padding:24px;background:#F7F5F0;font-family:Inter,Arial,sans-serif;color:#1B1F27;">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px;line-height:1.6;font-size:16px;">
${inner}
</div></body></html>`;

export function confirmationEmail(p: { name: string }): { subject: string; html: string; text: string } {
  const subject = "You're on the Krontab waitlist!";
  const text = `Hi ${p.name},

Thanks for your interest in Krontab.

You've successfully joined our waitlist. We're building a simpler way to manage restaurant operations and staff rosters, and we're looking forward to sharing more with you.

We'll contact you when we're ready to welcome our founding restaurants.

Thanks,
The Krontab Team

You're receiving this because this address was used to join the Krontab waitlist. If that wasn't you, or you'd like to be removed, just reply to this email.`;
  const n = escapeHtml(p.name);
  const html = wrap(`<p style="margin:0 0 16px;">Hi ${n},</p>
<p style="margin:0 0 16px;">Thanks for your interest in Krontab.</p>
<p style="margin:0 0 16px;">You've successfully joined our waitlist. We're building a simpler way to manage restaurant operations and staff rosters, and we're looking forward to sharing more with you.</p>
<p style="margin:0 0 16px;">We'll contact you when we're ready to welcome our founding restaurants.</p>
<p style="margin:0 0 24px;">Thanks,<br>The Krontab Team</p>
<p style="margin:0;font-size:12px;color:#5B6270;">You're receiving this because this address was used to join the Krontab waitlist. If that wasn't you, or you'd like to be removed, just reply to this email.</p>`);
  return { subject, html, text };
}

export function adminNotificationEmail(p: { name: string; email: string; whatsapp: string | null; createdAt: string }): { subject: string; html: string; text: string } {
  const when = new Date(p.createdAt);
  const stamp = isNaN(when.getTime()) ? p.createdAt : when.toISOString().replace('T', ' ').replace(/\.\d+Z$/, ' UTC');
  const subject = 'New Krontab waitlist registration';
  const text = `New waitlist registration

Name: ${p.name}
Email: ${p.email}
WhatsApp: ${p.whatsapp ?? 'Not provided'}
Registered: ${stamp}`;
  const row = (k: string, v: string) => `<tr><td style="padding:4px 16px 4px 0;color:#5B6270;">${k}</td><td style="padding:4px 0;">${escapeHtml(v)}</td></tr>`;
  const html = wrap(`<h1 style="margin:0 0 16px;font-size:20px;">New waitlist registration</h1>
<table style="border-collapse:collapse;font-size:15px;">
${row('Name', p.name)}
${row('Email', p.email)}
${row('WhatsApp', p.whatsapp ?? 'Not provided')}
${row('Registered', stamp)}
</table>`);
  return { subject, html, text };
}
