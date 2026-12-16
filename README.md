# Krontab landing page (Material UI)

React + Vite + MUI version of the Krontab waitlist landing page (wording from the Krontab brochure).

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static output in dist/
npm run preview    # serve dist/ locally
```

## Waitlist form

The form posts to the Supabase Edge Function `waitlist`, which validates, rate limits, stores the
signup in Postgres and sends emails through Resend. Full setup, API, environment variables and the
founder workflow: **[docs/WAITLIST.md](docs/WAITLIST.md)**.

```bash
# .env.local  (see .env.example)
VITE_APPLY_ENDPOINT=https://<project-ref>.supabase.co/functions/v1/waitlist
```

Without `VITE_APPLY_ENDPOINT` the form shows an error and never fakes a successful submission.

## Tests

```bash
npm test     # Vitest: validation, API handler, Resend/REST clients, migration on real Postgres (PGlite), form states
```

## SEO and AI answer engines

`npm run build` prerenders both pages (`src/entry-server.jsx`, `scripts/prerender.mjs`), so crawlers that
don't run JavaScript (GPTBot, ClaudeBot, PerplexityBot) get the full HTML, critical CSS and schema.org
JSON-LD (Organization, WebSite, SoftwareApplication, FAQPage). The FAQ structured data is generated from
the `FAQ` array in `src/components/Faq.jsx`, so editing the FAQ updates both.

- `public/robots.txt` and `public/sitemap.xml`: update `<lastmod>` when content changes; add new pages there.
- Social preview: `public/web/og-image-1200x630.png`.
- Code that runs during render must not touch `window`/`document` (use effects), or the prerender breaks.

## Product video

The hero plays `public/video/krontab-product-video-720p.mp4` as a muted looping preview and
the 1080p file when someone taps "How it works" on a large screen. The poster is
`public/video/krontab-video-poster.jpg`. If the files are missing, the hero shows the animated roster card.

## Test parameters

- `?hero=split`: show the older split hero for comparison

## Deploy (GitHub Pages)

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.
One-time setup: repository Settings > Pages > Source: **GitHub Actions**.
Live at https://aetheronworks.github.io/krontab-website/. The workflow runs `npm test` before
building. Set repository variables `VITE_APPLY_ENDPOINT` (and optionally `VITE_TURNSTILE_SITE_KEY`)
under Settings > Secrets and variables > Actions > Variables. The backend deploys separately with
the Supabase CLI (see docs/WAITLIST.md).

## Before launch

See `../LAUNCH-CHECKLIST.md`. It covers the privacy notice, canonical domain,
country rule review, Arabic native review and founder-confirmed founding-restaurant terms.
