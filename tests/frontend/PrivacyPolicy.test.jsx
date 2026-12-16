// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../../src/theme';
import PrivacyPolicy, { POLICY } from '../../src/components/PrivacyPolicy';

afterEach(cleanup);

describe('Privacy policy page', () => {
  it('covers the required sections and matches what the waitlist actually collects', () => {
    render(<ThemeProvider theme={theme}><PrivacyPolicy /></ThemeProvider>);
    expect(screen.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeTruthy();
    for (const h of ['Who we are', 'Information we collect', 'Who we share it with', 'How long we keep it', 'Your rights', 'Contact us']) {
      expect(screen.getByRole('heading', { level: 2, name: new RegExp(h) })).toBeTruthy();
    }
    const text = document.body.textContent;
    expect(text).toMatch(/WhatsApp number \(optional\)/);
    expect(text).toMatch(/Supabase/);
    expect(text).toMatch(/Resend/);
    expect(text).toContain(POLICY.databaseRegion);
    expect(text).toMatch(/sets no cookies/);
    // Turnstile is not configured in tests, so it must not be claimed.
    expect(text).not.toMatch(/Turnstile/);
    expect(screen.getAllByRole('link', { name: POLICY.contactEmail }).length).toBeGreaterThan(0);
  });
});
