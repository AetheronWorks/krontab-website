// Runs the real migration against an in-process Postgres (PGlite) and checks the schema,
// constraints, uniqueness, rate-limit function and access restrictions.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';

const sql = readFileSync(fileURLToPath(new URL('../../supabase/migrations/20261215000000_create_waitlist.sql', import.meta.url)), 'utf8');
const rollback = readFileSync(fileURLToPath(new URL('../../supabase/rollback/20261215000000_create_waitlist.down.sql', import.meta.url)), 'utf8');

let db: PGlite;

async function asRole<T>(role: string, fn: () => Promise<T>): Promise<T> {
  await db.exec(`set role ${role}`);
  try { return await fn(); } finally { await db.exec('reset role'); }
}

beforeAll(async () => {
  db = new PGlite();
  // Supabase's built-in roles. service_role bypasses RLS on Supabase.
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    grant usage on schema public to anon, authenticated, service_role;
    -- Supabase grants these by default on new tables; the migration must revoke them.
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
  `);
  await db.exec(sql);
}, 60000);

describe('waitlist migration', () => {
  it('creates the table with the expected defaults', async () => {
    const { rows } = await db.query<{ status: string; source: string; id: string; created_at: Date; updated_at: Date; whatsapp: string | null }>(
      `insert into public.waitlist_signups (name, email) values ('Ana', 'ana@example.com') returning *`);
    expect(rows[0]).toMatchObject({ status: 'pending', source: 'landing_page', whatsapp: null });
    expect(rows[0].id).toMatch(/^[0-9a-f-]{36}$/);
    expect(rows[0].created_at).toBeInstanceOf(Date);
  });

  it('enforces one signup per email, case-insensitively', async () => {
    await db.query(`insert into public.waitlist_signups (name, email) values ('Bo', 'bo@example.com')`);
    await expect(db.query(`insert into public.waitlist_signups (name, email) values ('Bo 2', 'bo@example.com')`)).rejects.toMatchObject({ code: '23505' });
  });

  it('only accepts normalized, well-formed data', async () => {
    const bad = [
      `('Cy', 'Cy@Example.com', null)`,       // not lower-case
      `('Cy', ' cy@example.com', null)`,      // not trimmed
      `('Cy', 'not-an-email', null)`,
      `('C', 'cy@example.com', null)`,        // name too short
      `('Cy', 'cy@example.com', '0771234567')`, // not E.164
    ];
    for (const v of bad) {
      await expect(db.query(`insert into public.waitlist_signups (name, email, whatsapp) values ${v}`), v).rejects.toMatchObject({ code: '23514' });
    }
    await db.query(`insert into public.waitlist_signups (name, email, whatsapp) values ('Cy', 'cy@example.com', '+971501234567')`);
  });

  it('restricts status to the workflow values', async () => {
    await expect(db.query(`update public.waitlist_signups set status = 'vip' where email = 'ana@example.com'`)).rejects.toMatchObject({ code: '23514' });
    for (const s of ['contacted', 'invited', 'unsubscribed', 'pending']) {
      await db.query(`update public.waitlist_signups set status = $1 where email = 'ana@example.com'`, [s]);
    }
  });

  it('bumps updated_at on update', async () => {
    const before = (await db.query<{ updated_at: Date }>(`select updated_at from public.waitlist_signups where email = 'ana@example.com'`)).rows[0].updated_at;
    await db.query(`update public.waitlist_signups set updated_at = '2000-01-01', status = 'contacted' where email = 'ana@example.com'`);
    const after = (await db.query<{ updated_at: Date }>(`select updated_at from public.waitlist_signups where email = 'ana@example.com'`)).rows[0].updated_at;
    expect(after.getTime()).toBeGreaterThanOrEqual(before.getTime());
  });

  it('denies the public anon and authenticated roles any access', async () => {
    for (const role of ['anon', 'authenticated']) {
      await asRole(role, async () => {
        await expect(db.query(`select * from public.waitlist_signups`)).rejects.toMatchObject({ code: '42501' });
        await expect(db.query(`insert into public.waitlist_signups (name, email) values ('Ev', 'ev@example.com')`)).rejects.toMatchObject({ code: '42501' });
        await expect(db.query(`update public.waitlist_signups set status = 'invited'`)).rejects.toMatchObject({ code: '42501' });
        await expect(db.query(`delete from public.waitlist_signups`)).rejects.toMatchObject({ code: '42501' });
        await expect(db.query(`select * from public.waitlist_rate_limits`)).rejects.toMatchObject({ code: '42501' });
        await expect(db.query(`select public.waitlist_rate_limit_hit('x', 1, 60)`)).rejects.toMatchObject({ code: '42501' });
      });
    }
  });

  it('has row level security enabled on both tables', async () => {
    const { rows } = await db.query<{ relname: string; relrowsecurity: boolean }>(
      `select relname, relrowsecurity from pg_class where relname in ('waitlist_signups', 'waitlist_rate_limits') order by relname`);
    expect(rows).toEqual([{ relname: 'waitlist_rate_limits', relrowsecurity: true }, { relname: 'waitlist_signups', relrowsecurity: true }]);
  });

  it('lets service_role insert and read', async () => {
    await asRole('service_role', async () => {
      await db.query(`insert into public.waitlist_signups (name, email) values ('Sv', 'sv@example.com')`);
      const { rows } = await db.query(`select 1 from public.waitlist_signups where email = 'sv@example.com'`);
      expect(rows).toHaveLength(1);
      await db.query(`update public.waitlist_signups set confirmation_sent_at = now() where email = 'sv@example.com' and confirmation_sent_at is null`);
    });
  });

  it('rate-limit function counts hits per bucket and window', async () => {
    await asRole('service_role', async () => {
      const hit = async (b: string) => (await db.query<{ ok: boolean }>(`select public.waitlist_rate_limit_hit($1, 3, 600) as ok`, [b])).rows[0].ok;
      expect([await hit('ip:a'), await hit('ip:a'), await hit('ip:a'), await hit('ip:a')]).toEqual([true, true, true, false]);
      expect(await hit('ip:b')).toBe(true);
      await expect(db.query(`select public.waitlist_rate_limit_hit('x', 0, 600)`)).rejects.toThrow(/invalid rate limit/);
    });
  });

  it('rollback script removes everything', async () => {
    await db.exec(rollback);
    const { rows } = await db.query(`select 1 from pg_class where relname like 'waitlist_%'`);
    expect(rows).toHaveLength(0);
  });
});
