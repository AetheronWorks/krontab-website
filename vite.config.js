import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

/* Content-Security-Policy for the production build. GitHub Pages can't send response headers,
   so the policy ships as a <meta> tag (build only, so the dev server's inline HMR script still works).
   It allows only this site's own files, the waitlist API origin and, when enabled, Cloudflare Turnstile.
   If you add a third-party script (e.g. analytics), add its origin here or the browser will block it. */
export function buildCsp({ endpoint = '', turnstile = false } = {}) {
  let api = '';
  try { if (endpoint) api = new URL(endpoint).origin; } catch { /* invalid URL: leave it out */ }
  const cf = turnstile ? ' https://challenges.cloudflare.com' : '';
  return [
    "default-src 'self'",
    `script-src 'self'${cf}`,
    "style-src 'self' 'unsafe-inline'", // MUI/Emotion injects <style> tags at runtime
    "img-src 'self' data:",
    "font-src 'self' data:",
    "media-src 'self'",
    `connect-src 'self'${api ? ' ' + api : ''}${cf}`,
    `frame-src ${turnstile ? 'https://challenges.cloudflare.com' : "'none'"}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ');
}

function securityMeta(env) {
  const csp = buildCsp({ endpoint: (env.VITE_APPLY_ENDPOINT || '').trim(), turnstile: !!(env.VITE_TURNSTILE_SITE_KEY || '').trim() });
  return {
    name: 'krontab-security-meta',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: html => html.replace('<meta charset="utf-8">',
        `<meta charset="utf-8">\n  <meta http-equiv="Content-Security-Policy" content="${csp}">\n  <meta name="referrer" content="strict-origin-when-cross-origin">`),
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    plugins: [react(), securityMeta(env)],
    base: './',
    build: {
      rollupOptions: {
        // Two pages: the landing page and the privacy policy (privacy.html).
        input: { main: resolve(import.meta.dirname, 'index.html'), privacy: resolve(import.meta.dirname, 'privacy.html') },
      },
    },
    test: {
      include: ['tests/**/*.test.{js,jsx,ts}'],
      environment: 'node', // frontend tests opt into jsdom per file
      testTimeout: 20000,
    },
  };
});
