# Krontab waitlist: backend, setup and operations

```
Landing page (GitHub Pages)
   │  POST JSON  {name, email, whatsapp, website(honeypot), turnstileToken?}
   ▼
Supabase Edge Function  `waitlist`        supabase/functions/waitlist/
   ├─ origin allowlist (CORS)
   ├─ rate limit: 5 / IP / 10 min, 300 / hour overall   (hashed IPs, Postgres)
   ├─ honeypot + optional Cloudflare Turnstile
   ├─ validation + normalization
   ├─ insert  ──►  Postgres  public.waitlist_signups   (RLS on, no public access)
   └─ Resend: confirmation to the user + notice to the founder (never blocks the save)
```

The browser never holds a database credential. The function uses the `service_role` key, which
Supabase injects into the function at runtime and which is never in the frontend bundle.

## Files

| Path | What it is |
| --- | --- |
| `supabase/migrations/20261215000000_create_waitlist.sql` | Tables, constraints, unique email index, RLS, rate-limit function |
| `supabase/rollback/20261215000000_create_waitlist.down.sql` | Manual rollback (deletes all signups) |
| `supabase/functions/waitlist/index.ts` | Deno entry point: reads secrets, wires the handler |
| `supabase/functions/waitlist/handler.ts` | Request flow, response codes, email orchestration |
| `supabase/functions/waitlist/validation.ts` | Server-side validation and normalization |
| `supabase/functions/waitlist/store.ts` | Database access over Supabase REST (parameterized) |
| `supabase/functions/waitlist/email.ts` | Resend client and both email templates |
| `supabase/functions/waitlist/turnstile.ts` | Optional Turnstile verification |
| `supabase/config.toml` | Function config (`verify_jwt = false`) |
| `src/components/Apply.jsx`, `src/waitlist.js`, `src/components/Turnstile.jsx` | Frontend form, API client, bot-check widget |
| `tests/` | Vitest suites: validation, handler, store/email, migration (real Postgres via PGlite), frontend |

## API

`POST https://<project-ref>.supabase.co/functions/v1/waitlist`, `Content-Type: application/json`

```json
{ "name": "Restaurant Owner", "email": "owner@example.com", "whatsapp": "+94771234567" }
```

`whatsapp` may be omitted, `null` or empty. Spaces, dashes, brackets and a leading `00` are accepted
and stored as E.164 (`+94771234567`). Emails are trimmed and lower-cased (dots and `+tags` are kept).

| Status | `code` | Meaning |
| --- | --- | --- |
| 201 | `REGISTERED` | Saved. `confirmationEmailSent` says whether Resend accepted the confirmation. |
| 409 | `ALREADY_REGISTERED` | Email already on the list (case-insensitive). Nothing is sent again. |
| 422 | `VALIDATION_ERROR` | `fields` holds a message per bad field (`name`, `email`, `whatsapp`). |
| 400 | `VALIDATION_ERROR` | Malformed JSON or honeypot filled. |
| 400 | `BOT_CHECK_FAILED` | Turnstile is enabled and the token is missing or invalid. |
| 429 | `RATE_LIMITED` | Too many attempts. `Retry-After` header in seconds. |
| 403 | `ORIGIN_NOT_ALLOWED` | Browser request from an origin not in `WAITLIST_ALLOWED_ORIGINS`. |
| 405 / 413 / 415 | `METHOD_NOT_ALLOWED` / `PAYLOAD_TOO_LARGE` / `UNSUPPORTED_MEDIA_TYPE` | |
| 500 | `SERVER_ERROR` | Database or unexpected failure. No internal detail is returned. |

Every response is `{ success, code, message, ... }`. `success` is `true` only for `REGISTERED`.

## Environment variables

**Frontend build** (public; inlined into the bundle). Template: `.env.example`.

| Variable | Required | Notes |
| --- | --- | --- |
| `VITE_APPLY_ENDPOINT` | Yes | The function URL above. Without it the form shows an error and submits nothing. |
| `VITE_TURNSTILE_SITE_KEY` | No | Turns on the Turnstile widget. Set together with `TURNSTILE_SECRET_KEY`. |

No Supabase anon key is needed in the frontend: the function does not require a Supabase JWT.

**Edge Function secrets** (server-only). Template: `supabase/functions/.env.example`.

| Variable | Required | Notes |
| --- | --- | --- |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Automatic | Injected by Supabase. Never set or expose them yourself. |
| `WAITLIST_ALLOWED_ORIGINS` | Yes | Comma-separated exact origins, e.g. `https://krontab.co,https://www.krontab.co`. Browser requests from anything else get 403. |
| `RESEND_API_KEY` | For email | Resend API key with "Sending access". |
| `WAITLIST_FROM_EMAIL` | For email | Sender on a Resend-verified domain, e.g. `Krontab <hello@krontab.co>`. |
| `WAITLIST_ADMIN_EMAIL` | No | Founder inbox: gets a notice per signup; Reply-To of confirmations. |
| `TURNSTILE_SECRET_KEY` | No | Turnstile secret. When set, every signup must carry a valid token. |

Without `RESEND_API_KEY` and `WAITLIST_FROM_EMAIL`, signups are still saved and the success screen
does not claim an email was sent.

## Local development

Prerequisites: Node 20+, Docker (for the local Supabase stack). The Supabase CLI runs through `npx`.

```bash
npm install
npm test                                   # all suites, no Docker or network needed

npx supabase start                         # local Postgres + API + Studio (first run pulls images)
npx supabase db reset                      # applies supabase/migrations
cp supabase/functions/.env.example supabase/functions/.env   # fill in what you need
npx supabase functions serve waitlist --env-file supabase/functions/.env

echo "VITE_APPLY_ENDPOINT=http://127.0.0.1:54321/functions/v1/waitlist" > .env.local
npm run dev                                # http://localhost:5173
```

Make sure `http://localhost:5173` is in `WAITLIST_ALLOWED_ORIGINS` locally. Local Studio
(http://127.0.0.1:54323) shows the `waitlist_signups` table.

## Production setup (one-time)

### 1. Supabase

1. Create a project at https://supabase.com/dashboard. Choose the region you are comfortable storing
   GCC customer data in, and record it for the privacy notice.
2. Link and push the schema:
   ```bash
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase db push --remote   # applies supabase/migrations (the CLI targets the local stack without --remote)
   ```
3. Set secrets and deploy the function:
   ```bash
   npx supabase secrets set WAITLIST_ALLOWED_ORIGINS="https://krontab.co,https://www.krontab.co,https://aetheronworks.github.io,http://localhost:5173"
   npx supabase secrets set RESEND_API_KEY=re_... WAITLIST_FROM_EMAIL="Krontab <hello@krontab.co>" WAITLIST_ADMIN_EMAIL=founder@...
   npx supabase functions deploy waitlist --use-api   # no Docker needed; reads verify_jwt = false from supabase/config.toml
   ```
4. Check it:
   ```bash
   curl -i -X POST https://<project-ref>.supabase.co/functions/v1/waitlist \
     -H 'content-type: application/json' \
     -d '{"name":"Deploy Test","email":"you+deploytest@yourdomain.com"}'
   ```
   Expect `201`. Delete the test row in the Table Editor afterwards.

### 2. Resend

1. Sign up at https://resend.com, then **Domains → Add domain** (`krontab.co`, or a subdomain such as
   `mail.krontab.co`), and add the DNS records it shows (SPF, DKIM, and ideally DMARC) at your DNS host.
2. Wait until the domain shows **Verified**. Until then Resend only delivers to your own account email.
3. **API Keys → Create** with "Sending access", restricted to that domain. Store it only with
   `supabase secrets set`.
4. Use a `WAITLIST_FROM_EMAIL` on the verified domain.

### 3. Cloudflare Turnstile (recommended)

1. Cloudflare dashboard → **Turnstile → Add widget**, hostnames `krontab.co`, `www.krontab.co`,
   `aetheronworks.github.io` (and `localhost` for dev), mode **Managed**.
2. `npx supabase secrets set TURNSTILE_SECRET_KEY=...`
3. Add repository variable `VITE_TURNSTILE_SITE_KEY` (GitHub → Settings → Secrets and variables →
   Actions → Variables) and redeploy the site.

Set both or neither: if only the secret is set, every signup is rejected with `BOT_CHECK_FAILED`.

### 4. Frontend (GitHub Pages)

Add repository variable `VITE_APPLY_ENDPOINT` = `https://<project-ref>.supabase.co/functions/v1/waitlist`
and push to `main` (or re-run the workflow). The workflow runs `npm test` before building and warns if
the endpoint variable is missing.

## Founder workflow (Supabase Dashboard)

- **View / search / filter:** Table Editor → `waitlist_signups`. Use **Filter** (e.g. `status` is
  `pending`, `email` contains `@gmail`) and **Sort** by `created_at`.
- **Export CSV:** Table Editor → the table's **Export → Export table as CSV**, or run a query in the
  SQL Editor and use **Download CSV** on the result.
- **Track progress:** edit `status` to `contacted`, `invited` or `unsubscribed`. `updated_at`
  changes automatically.
- **Who didn't get a confirmation:** `confirmation_sent_at` is empty.

Handy SQL Editor queries:

```sql
-- Counts per status
select status, count(*) from waitlist_signups group by status order by status;

-- Newest pending signups
select created_at, name, email, whatsapp from waitlist_signups
where status = 'pending' order by created_at desc;

-- Mark people as contacted
update waitlist_signups set status = 'contacted' where email in ('a@example.com', 'b@example.com');

-- Deletion request (privacy)
delete from waitlist_signups where email = lower(trim('Person@Example.com'));
```

Function logs: Dashboard → Edge Functions → `waitlist` → Logs. They contain event names, signup ids
and error codes only (no names, emails, phone numbers or IPs). Watch for `confirmation_email_failed`,
`insert_failed` and `rate_limit_unavailable`.

## Security notes

- RLS is enabled on both tables with no policies, and all privileges are revoked from `anon` and
  `authenticated`; the migration test proves the public roles can't read, write or call the function.
- The database rejects un-normalized or malformed emails, non-E.164 numbers and unknown statuses,
  even for writes made from the SQL editor.
- Database writes go through PostgREST, which sends values as parameters (no SQL is built from input).
- Rate-limit keys are an HMAC of the IP (keyed with the service-role key); raw IPs are never stored,
  and counters older than a day are purged.
- Email templates HTML-escape every user value. Subjects are fixed, so no header injection.
- Resend `Idempotency-Key`s (`waitlist-confirmation/<id>`) plus the unique email index mean a retry
  can't produce a second confirmation.
- Content-Security-Policy: the production build adds a CSP `<meta>` tag (see `buildCsp` in
  `vite.config.js`) allowing only the site's own files, the waitlist API origin and, when enabled,
  Cloudflare Turnstile. **If you add any third-party script (e.g. analytics), add its origin there**,
  or the browser will block it. GitHub Pages can't send headers, so `frame-ancestors`
  (clickjacking) and HSTS are not available until the site moves behind a host that can set them.
- HTTPS: both GitHub Pages and Supabase serve HTTPS only. Enable **Enforce HTTPS** in the
  GitHub Pages settings for a custom domain.

## Production checklist

- [ ] Supabase project created; region recorded in the privacy notice
- [ ] `npx supabase db push --remote` applied the migration
- [ ] `WAITLIST_ALLOWED_ORIGINS` lists every live origin (custom domain, `www`, GitHub Pages)
- [ ] Function deployed; `curl` test returns 201; test row deleted
- [ ] Resend domain verified; `RESEND_API_KEY`, `WAITLIST_FROM_EMAIL`, `WAITLIST_ADMIN_EMAIL` set
- [ ] Test signup received the confirmation, and the founder received the notice
- [ ] Turnstile site key and secret both set (or both left empty on purpose)
- [ ] GitHub variable `VITE_APPLY_ENDPOINT` set; site redeployed; real signup from the live site works
- [ ] Privacy policy (`privacy.html`, values in `POLICY` at the top of `src/components/PrivacyPolicy.jsx`): company name, address and contact inbox confirmed; legally reviewed
- [ ] Supabase project: database backups enabled (paid plans) or a regular CSV export scheduled
- [ ] Spend alerts set in Supabase and Resend

## Rollback

Supabase migrations are forward-only. To undo, export the data first, then run
`supabase/rollback/20261215000000_create_waitlist.down.sql` in the SQL Editor and delete version
`20261215000000` from `supabase_migrations.schema_migrations`. To take the form offline without
touching data, `npx supabase functions delete waitlist` (the form then shows its error state).
