import { describe, expect, it } from 'vitest';
import { normalizeEmail, normalizeWhatsapp, validateSignup } from '../../supabase/functions/waitlist/validation.ts';

describe('validateSignup', () => {
  it('accepts a valid signup and normalizes it', () => {
    const r = validateSignup({ name: '  Restaurant   Owner ', email: '  Owner@Example.COM ', whatsapp: '+94 77 123-4567' });
    expect(r).toEqual({ ok: true, value: { name: 'Restaurant Owner', email: 'owner@example.com', whatsapp: '+94771234567' } });
  });

  it('accepts an omitted, null or empty WhatsApp number', () => {
    for (const whatsapp of [undefined, null, '', '   ']) {
      const r = validateSignup({ name: 'Ana', email: 'ana@example.com', whatsapp });
      expect(r.ok && r.value.whatsapp).toBe(null);
    }
  });

  it('converts a 00 prefix to +', () => {
    expect(normalizeWhatsapp('00971 50 123 4567')).toBe('+971501234567');
  });

  it('rejects a missing name', () => {
    for (const name of [undefined, '', '   ', 'A', 42]) {
      const r = validateSignup({ name, email: 'a@example.com' });
      expect(r.ok).toBe(false);
      expect(!r.ok && r.fields.name).toBeTruthy();
    }
  });

  it('rejects an over-long name or one with control characters', () => {
    expect(validateSignup({ name: 'x'.repeat(101), email: 'a@example.com' }).ok).toBe(false);
    expect(validateSignup({ name: 'Ana\u0000', email: 'a@example.com' }).ok).toBe(false);
  });

  it('rejects a missing email', () => {
    for (const email of [undefined, '', '  ', null, 5]) {
      const r = validateSignup({ name: 'Ana', email });
      expect(!r.ok && r.fields.email).toBe('Enter your email.');
    }
  });

  it('rejects invalid emails', () => {
    for (const email of ['plain', 'a@b', 'a@b.c', 'a b@example.com', 'a@@example.com', 'a@example..com', 'a..b@example.com', '<a>@example.com', `${'x'.repeat(65)}@example.com`, `a@${'x'.repeat(250)}.com`]) {
      const r = validateSignup({ name: 'Ana', email });
      expect(r.ok, email).toBe(false);
      expect(!r.ok && r.fields.email).toMatch(/valid email/);
    }
  });

  it('rejects invalid WhatsApp numbers', () => {
    for (const whatsapp of ['12345', '0771234567', '+0771234567', '+1234567', '+1234567890123456', 'call me', 12345]) {
      const r = validateSignup({ name: 'Ana', email: 'ana@example.com', whatsapp });
      expect(r.ok, String(whatsapp)).toBe(false);
      expect(!r.ok && r.fields.whatsapp).toMatch(/country code/);
    }
  });

  it('reports every bad field at once and survives non-object bodies', () => {
    const r = validateSignup(null);
    expect(!r.ok && Object.keys(r.fields).sort()).toEqual(['email', 'name']);
  });
});

describe('normalizeEmail', () => {
  it('trims and lower-cases but keeps dots and plus tags', () => {
    expect(normalizeEmail('  First.Last+Tag@Gmail.Com ')).toBe('first.last+tag@gmail.com');
  });
});
