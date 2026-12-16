import { describe, expect, it } from 'vitest';
import { buildCsp } from '../../vite.config.js';

describe('Content-Security-Policy', () => {
  it('allows only self plus the waitlist API origin', () => {
    const csp = buildCsp({ endpoint: 'https://abc.supabase.co/functions/v1/waitlist' });
    expect(csp).toContain("script-src 'self';");
    expect(csp).toContain("connect-src 'self' https://abc.supabase.co;");
    expect(csp).toContain("frame-src 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toContain('unsafe-eval');
    expect(csp).not.toContain('cloudflare');
  });

  it('adds Cloudflare only when Turnstile is enabled', () => {
    const csp = buildCsp({ endpoint: 'https://abc.supabase.co/x', turnstile: true });
    expect(csp).toContain("script-src 'self' https://challenges.cloudflare.com;");
    expect(csp).toContain('frame-src https://challenges.cloudflare.com');
  });

  it('ignores an invalid endpoint instead of emitting a broken policy', () => {
    expect(buildCsp({ endpoint: 'not a url' })).toContain("connect-src 'self';");
  });
});
