-- Krontab waitlist: signups table, abuse rate limiting, and locked-down access.
-- Rollback: supabase/rollback/20261215000000_create_waitlist.down.sql
--
-- Access model
--   * The public site never talks to the database. It calls the `waitlist` Edge Function,
--     which uses the service_role key (server-side only) to write here.
--   * Row Level Security is enabled with NO policies, and all privileges are revoked from
--     the `anon` and `authenticated` roles, so the public anon key can neither read nor write.
--   * The founder manages signups in the Supabase Dashboard (Table Editor / SQL Editor).

-- ---------------------------------------------------------------------------
-- Signups
-- ---------------------------------------------------------------------------
create table public.waitlist_signups (
  id                   uuid        primary key default gen_random_uuid(),
  name                 text        not null,
  -- Stored normalized: trimmed and lower-cased by the Edge Function. The check below
  -- guarantees nothing un-normalized can be written, even from the SQL editor.
  email                text        not null,
  -- E.164 format (+ followed by 8-15 digits), or null when not given.
  whatsapp             text,
  status               text        not null default 'pending',
  source               text        not null default 'landing_page',
  -- Set once the confirmation email is accepted by Resend. Lets the founder see who
  -- did not get one, and prevents a second confirmation for the same signup.
  confirmation_sent_at timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),

  constraint waitlist_signups_name_check
    check (char_length(btrim(name)) between 2 and 100),
  constraint waitlist_signups_email_normalized_check
    check (email = lower(btrim(email))),
  constraint waitlist_signups_email_format_check
    check (char_length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'),
  constraint waitlist_signups_whatsapp_check
    check (whatsapp is null or whatsapp ~ '^\+[1-9][0-9]{7,14}$'),
  constraint waitlist_signups_status_check
    check (status in ('pending', 'contacted', 'invited', 'unsubscribed')),
  constraint waitlist_signups_source_check
    check (char_length(source) between 1 and 50)
);

comment on table  public.waitlist_signups is 'Krontab waitlist registrations. Written only by the waitlist Edge Function (service_role).';
comment on column public.waitlist_signups.email  is 'Normalized: trimmed, lower-case. Unique.';
comment on column public.waitlist_signups.status is 'pending | contacted | invited | unsubscribed. Update by hand in the Dashboard.';
comment on column public.waitlist_signups.confirmation_sent_at is 'When the confirmation email was accepted by Resend; null if not sent.';

-- One signup per email. lower() makes this hold even if the normalization check is ever relaxed.
create unique index waitlist_signups_email_key on public.waitlist_signups (lower(email));
create index waitlist_signups_status_created_idx on public.waitlist_signups (status, created_at desc);

-- Keep updated_at current on every change (e.g. when the founder changes status).
create function public.waitlist_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger waitlist_signups_set_updated_at
  before update on public.waitlist_signups
  for each row execute function public.waitlist_set_updated_at();

alter table public.waitlist_signups enable row level security;
-- No policies on purpose: anon/authenticated get nothing. service_role bypasses RLS.
revoke all on table public.waitlist_signups from public, anon, authenticated;
grant select, insert, update, delete on table public.waitlist_signups to service_role;

-- ---------------------------------------------------------------------------
-- Rate limiting (fixed window). Buckets hold an HMAC of the client IP, never the raw IP.
-- ---------------------------------------------------------------------------
create table public.waitlist_rate_limits (
  bucket       text        not null,
  window_start timestamptz not null,
  hits         integer     not null default 0,
  primary key (bucket, window_start)
);

comment on table public.waitlist_rate_limits is 'Abuse protection counters for the waitlist endpoint. Holds hashed keys only; rows older than a day are purged automatically.';

create index waitlist_rate_limits_window_idx on public.waitlist_rate_limits (window_start);

alter table public.waitlist_rate_limits enable row level security;
revoke all on table public.waitlist_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on table public.waitlist_rate_limits to service_role;

-- Records one hit for `p_bucket` and returns true while the bucket is within `p_limit`
-- hits for the current window of `p_window_seconds`. Atomic under concurrency.
create function public.waitlist_rate_limit_hit(p_bucket text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_window timestamptz;
  v_hits   integer;
begin
  if p_bucket is null or p_limit is null or p_window_seconds is null
     or p_limit < 1 or p_window_seconds < 1 or char_length(p_bucket) > 200 then
    raise exception 'invalid rate limit arguments';
  end if;

  v_window := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);

  insert into public.waitlist_rate_limits as r (bucket, window_start, hits)
  values (p_bucket, v_window, 1)
  on conflict (bucket, window_start) do update set hits = r.hits + 1
  returning r.hits into v_hits;

  -- Occasional housekeeping so the table stays tiny.
  if random() < 0.05 then
    delete from public.waitlist_rate_limits where window_start < now() - interval '1 day';
  end if;

  return v_hits <= p_limit;
end;
$$;

revoke all on function public.waitlist_rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.waitlist_rate_limit_hit(text, integer, integer) to service_role;
revoke all on function public.waitlist_set_updated_at() from public, anon, authenticated;
