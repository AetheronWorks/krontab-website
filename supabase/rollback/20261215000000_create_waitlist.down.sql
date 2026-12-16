-- Reverses supabase/migrations/20261215000000_create_waitlist.sql.
-- WARNING: this permanently deletes every waitlist signup. Export to CSV first.
-- Supabase migrations are forward-only; run this by hand in the SQL Editor if you must roll back,
-- then delete the row for version 20261215000000 from supabase_migrations.schema_migrations.

drop function if exists public.waitlist_rate_limit_hit(text, integer, integer);
drop table if exists public.waitlist_rate_limits;
drop trigger if exists waitlist_signups_set_updated_at on public.waitlist_signups;
drop table if exists public.waitlist_signups;
drop function if exists public.waitlist_set_updated_at();
