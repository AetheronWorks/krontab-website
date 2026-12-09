# Krontab landing page (Material UI)

React + Vite + MUI version of the Krontab waitlist landing page (wording from the Krontab brochure).

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static output in dist/
npm run preview    # serve dist/ locally
```

## Application form

The form posts JSON to `VITE_APPLY_ENDPOINT`. Without it, the form validates but
shows "Not sent" and never fakes a successful submission.

```bash
# .env.local
VITE_APPLY_ENDPOINT=https://your-endpoint.example/apply
```

## Product video

The hero plays `public/video/krontab-product-video-720p.mp4` as a muted looping preview and
the 1080p file when someone taps "How it works" on a large screen. The poster is
`public/video/krontab-video-poster.jpg`. If the files are missing, the hero shows the animated roster card.

## Test parameters

- `?hero=split`: show the older split hero for comparison

## Deploy (GitHub Pages)

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.
One-time setup: repository Settings > Pages > Source: **GitHub Actions**.
Live at https://aetheronworks.github.io/krontab-website/. To connect the waitlist form,
add a repository variable `VITE_APPLY_ENDPOINT` (Settings > Secrets and variables > Actions > Variables).

## Before launch

See `../LAUNCH-CHECKLIST.md`. It covers the form endpoint, privacy notice, canonical domain,
country rule review, Arabic native review and founder-confirmed founding-restaurant terms.
