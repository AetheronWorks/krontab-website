// Runs after `vite build` and `vite build --ssr src/entry-server.jsx --outDir dist-ssr`.
// Injects each page's server-rendered HTML, critical CSS and JSON-LD into dist/*.html.
import { readFileSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');
const entry = readdirSync(ssrDir).find(f => /^entry-server\.(m?js)$/.test(f));
if (!entry) throw new Error('SSR bundle not found in dist-ssr/');
const { render } = await import(pathToFileURL(join(ssrDir, entry)).href);

// "<" is escaped so JSON-LD can never close its <script> element early.
const ldTag = data => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

for (const [page, file] of [['main', 'index.html'], ['privacy', 'privacy.html']]) {
  const path = join(dist, file);
  const tpl = readFileSync(path, 'utf8');
  if (!tpl.includes('<div id="root"></div>')) throw new Error(`${file}: #root placeholder not found`);
  const { html, styles, jsonLd } = render(page);
  if (html.length < 500) throw new Error(`${file}: prerendered HTML is suspiciously short`);
  const out = tpl
    .replace('</head>', `  ${styles}\n  ${ldTag(jsonLd)}\n</head>`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`);
  writeFileSync(path, out);
  console.log(`prerendered ${file}: ${(html.length / 1024).toFixed(0)} KB HTML`);
}
rmSync(ssrDir, { recursive: true, force: true });
