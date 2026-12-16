// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../../src/theme';
import Apply from '../../src/components/Apply';
import { submitWaitlist } from '../../src/waitlist';

const ENDPOINT = 'https://p.supabase.co/functions/v1/waitlist';
const reply = (status, body) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));

function renderForm(props = {}) {
  return render(<ThemeProvider theme={theme}><Apply endpoint={ENDPOINT} turnstileSiteKey="" {...props} /></ThemeProvider>);
}

async function fill(user, { name = 'Restaurant Owner', email = 'owner@example.com', whatsapp = '' } = {}) {
  if (name) await user.type(screen.getByLabelText(/your name/i), name);
  if (email) await user.type(screen.getByLabelText(/^email/i), email);
  if (whatsapp) await user.type(screen.getByLabelText(/whatsapp/i), whatsapp);
}
const submitBtn = () => screen.getByRole('button', { name: /join/i });

let fetchMock;
beforeEach(() => { fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('Apply waitlist form', () => {
  it('no longer shows the "not connected" warning', () => {
    renderForm();
    expect(screen.queryByText(/isn't connected to an inbox/i)).toBeNull();
  });

  it('shows the success state only after the backend confirms, and says the email was sent', async () => {
    const user = userEvent.setup();
    let resolve;
    fetchMock.mockReturnValue(new Promise(r => { resolve = r; }));
    renderForm();
    await fill(user, { whatsapp: '+971 50 123 4567' });
    await user.click(submitBtn());

    // Submitting: button disabled with a loading label, no success yet.
    const btn = screen.getByRole('button', { name: /joining/i });
    expect(btn.disabled).toBe(true);
    expect(screen.queryByText(/you're on the waitlist/i)).toBeNull();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(ENDPOINT);
    expect(JSON.parse(init.body)).toEqual({ name: 'Restaurant Owner', email: 'owner@example.com', whatsapp: '+971501234567', website: '' });

    resolve(new Response(JSON.stringify({ success: true, code: 'REGISTERED', message: 'ok', confirmationEmailSent: true }), { status: 201 }));
    expect(await screen.findByText(/you're on the waitlist/i)).toBeTruthy();
    expect(screen.getByText(/we've sent a confirmation to/i)).toBeTruthy();
    expect(screen.getByText('owner@example.com')).toBeTruthy();
  });

  it('does not claim a confirmation email when none was sent', async () => {
    const user = userEvent.setup();
    fetchMock.mockReturnValue(reply(201, { success: true, code: 'REGISTERED', message: 'ok', confirmationEmailSent: false }));
    renderForm();
    await fill(user);
    await user.click(submitBtn());
    expect(await screen.findByText(/your details are saved/i)).toBeTruthy();
    expect(screen.queryByText(/sent a confirmation/i)).toBeNull();
  });

  it('prevents duplicate submissions while a request is in flight', async () => {
    const user = userEvent.setup();
    fetchMock.mockReturnValue(new Promise(() => {}));
    renderForm();
    await fill(user);
    await user.click(submitBtn());
    // The disabled button can't be clicked; Enter in a field or a scripted submit must not resend either.
    expect(screen.getByRole('button', { name: /joining/i }).disabled).toBe(true);
    await user.type(screen.getByLabelText(/your name/i), '{Enter}');
    screen.getByLabelText(/your name/i).closest('form').requestSubmit();
    await new Promise(r => setTimeout(r, 20));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('shows a friendly message for an already registered email', async () => {
    const user = userEvent.setup();
    fetchMock.mockReturnValue(reply(409, { success: false, code: 'ALREADY_REGISTERED', message: 'This email is already registered.' }));
    renderForm();
    await fill(user);
    await user.click(submitBtn());
    expect(await screen.findByText(/already on the waitlist/i)).toBeTruthy();
    expect(screen.queryByText(/you're on the waitlist/i)).toBeNull();
  });

  it('shows client-side field errors without calling the backend', async () => {
    const user = userEvent.setup();
    renderForm();
    await fill(user, { name: '', email: 'nope', whatsapp: '12345' });
    await user.click(submitBtn());
    expect(screen.getByText('Enter your name.')).toBeTruthy();
    expect(screen.getByText(/enter a valid email/i)).toBeTruthy();
    expect(screen.getByText(/with its country code/i)).toBeTruthy();
    expect(screen.getByText(/fix the 3 highlighted fields/i)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows server-side field errors from a VALIDATION_ERROR response', async () => {
    const user = userEvent.setup();
    fetchMock.mockReturnValue(reply(422, { success: false, code: 'VALIDATION_ERROR', message: 'Please check your details and try again.', fields: { email: 'Enter a valid email, like name@restaurant.com.' } }));
    renderForm();
    await fill(user, { email: 'a@b.co' });
    await user.click(submitBtn());
    expect(await screen.findByText(/enter a valid email/i)).toBeTruthy();
    expect(screen.getByLabelText(/^email/i).getAttribute('aria-invalid')).toBe('true');
  });

  it('shows a retry-friendly error on network failure and keeps the entered data', async () => {
    const user = userEvent.setup();
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderForm();
    await fill(user, { whatsapp: '+971501234567' });
    await user.click(submitBtn());
    expect(await screen.findByText(/haven't been added yet/i)).toBeTruthy();
    expect(screen.getByLabelText(/your name/i).value).toBe('Restaurant Owner');
    expect(screen.getByLabelText(/^email/i).value).toBe('owner@example.com');
    expect(screen.getByLabelText(/whatsapp/i).value).toBe('+971501234567');

    // Retry succeeds.
    fetchMock.mockReturnValueOnce(reply(201, { success: true, code: 'REGISTERED', message: 'ok', confirmationEmailSent: true }));
    await user.click(submitBtn());
    expect(await screen.findByText(/you're on the waitlist/i)).toBeTruthy();
  });

  it('treats a 500 as an error, not a success', async () => {
    const user = userEvent.setup();
    fetchMock.mockReturnValue(reply(500, { success: false, code: 'SERVER_ERROR', message: 'x' }));
    renderForm();
    await fill(user);
    await user.click(submitBtn());
    expect(await screen.findByText(/haven't been added yet/i)).toBeTruthy();
    expect(submitBtn().disabled).toBe(false);
  });

  it('shows the rate-limit message', async () => {
    const user = userEvent.setup();
    fetchMock.mockReturnValue(reply(429, { success: false, code: 'RATE_LIMITED', message: 'x' }));
    renderForm();
    await fill(user);
    await user.click(submitBtn());
    expect(await screen.findByText(/too many attempts/i)).toBeTruthy();
  });

  it('shows an error, not success, when the endpoint is not configured', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderForm({ endpoint: '' });
    await fill(user);
    await user.click(submitBtn());
    expect(await screen.findByText(/haven't been added yet/i)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('submitWaitlist', () => {
  it('only reports success for a 2xx REGISTERED response', async () => {
    const f = (status, body) => vi.fn(() => reply(status, body));
    expect(await submitWaitlist(ENDPOINT, {}, { fetchImpl: f(200, { success: true }) })).toEqual({ kind: 'error', reason: 'server' });
    expect(await submitWaitlist(ENDPOINT, {}, { fetchImpl: f(200, {}) })).toEqual({ kind: 'error', reason: 'server' });
    expect(await submitWaitlist(ENDPOINT, {}, { fetchImpl: f(201, { success: true, code: 'REGISTERED' }) })).toEqual({ kind: 'success', confirmationEmailSent: false });
    expect(await submitWaitlist(ENDPOINT, {}, { fetchImpl: f(400, { code: 'BOT_CHECK_FAILED' }) })).toEqual({ kind: 'bot' });
    expect(await submitWaitlist(ENDPOINT, {}, { fetchImpl: vi.fn(() => Promise.resolve(new Response('<html>', { status: 502 }))) })).toEqual({ kind: 'error', reason: 'server' });
  });

  it('times out hung requests', async () => {
    const hang = vi.fn((_u, init) => new Promise((_r, reject) => init.signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))));
    expect(await submitWaitlist(ENDPOINT, {}, { fetchImpl: hang, timeoutMs: 20 })).toEqual({ kind: 'error', reason: 'network' });
  });
});

describe('API client hardening', () => {
  it('refuses non-HTTPS endpoints except local development hosts', async () => {
    const { isSafeEndpoint } = await import('../../src/waitlist');
    expect(isSafeEndpoint('https://p.supabase.co/functions/v1/waitlist')).toBe(true);
    expect(isSafeEndpoint('http://127.0.0.1:54321/functions/v1/waitlist')).toBe(true);
    expect(isSafeEndpoint('http://localhost:54321/x')).toBe(true);
    expect(isSafeEndpoint('http://p.supabase.co/functions/v1/waitlist')).toBe(false);
    expect(isSafeEndpoint('javascript:alert(1)')).toBe(false);
    expect(isSafeEndpoint('not a url')).toBe(false);
    const f = vi.fn();
    expect(await submitWaitlist('http://evil.example/collect', {}, { fetchImpl: f })).toMatchObject({ kind: 'error' });
    expect(f).not.toHaveBeenCalled();
  });

  it('never sends cookies with the request', async () => {
    const f = vi.fn(() => reply(201, { success: true, code: 'REGISTERED' }));
    await submitWaitlist(ENDPOINT, {}, { fetchImpl: f });
    expect(f.mock.calls[0][1].credentials).toBe('omit');
  });
});
