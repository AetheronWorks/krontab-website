/* Build-time prerendering (see scripts/prerender.mjs). Renders each page to static HTML with its
   critical CSS, so search engines and AI answer engines that don't run JavaScript (GPTBot,
   ClaudeBot, PerplexityBot…) see the full content. In the browser, React then takes over. */
import { renderToString } from 'react-dom/server';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import createEmotionServer from '@emotion/server/create-instance';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './theme';
import App from './App';
import PrivacyPolicy, { POLICY } from './components/PrivacyPolicy';
import { FAQ } from './components/Faq';

export const SITE = 'https://krontab.co/';

const PAGES = { main: App, privacy: PrivacyPolicy };

export function render(page) {
  const Page = PAGES[page];
  const cache = createCache({ key: 'css' });
  const { extractCriticalToChunks, constructStyleTagsFromChunks } = createEmotionServer(cache);
  const html = renderToString(
    <CacheProvider value={cache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Page />
      </ThemeProvider>
    </CacheProvider>,
  );
  const styles = constructStyleTagsFromChunks(extractCriticalToChunks(html));
  return { html, styles, jsonLd: structuredData(page) };
}

/* schema.org JSON-LD, built from the same data the page shows, so it can never drift from it. */
export function structuredData(page) {
  const org = {
    '@type': 'Organization',
    '@id': `${SITE}#organization`,
    name: 'Krontab',
    legalName: POLICY.operator,
    url: SITE,
    logo: `${SITE}web/favicon-512.png`,
    email: POLICY.contactEmail,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '407/3, Gemunu Mawatha, Pelenwaththa',
      addressLocality: 'Pannipitiya, Maharagama',
      addressRegion: 'Western Province',
      addressCountry: 'LK',
    },
  };
  const website = { '@type': 'WebSite', '@id': `${SITE}#website`, name: 'Krontab', url: SITE, publisher: { '@id': `${SITE}#organization` }, inLanguage: 'en' };
  if (page === 'privacy') {
    return { '@context': 'https://schema.org', '@graph': [org, website, {
      '@type': 'WebPage', '@id': `${SITE}privacy.html`, url: `${SITE}privacy.html`, name: 'Privacy policy | Krontab',
      isPartOf: { '@id': `${SITE}#website` }, inLanguage: 'en',
    }] };
  }
  const plain = parts => parts.join(' ');
  return { '@context': 'https://schema.org', '@graph': [
    org,
    website,
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE}#app`,
      name: 'Krontab',
      applicationCategory: 'BusinessApplication',
      description: 'Roster app for restaurants in the GCC. Rosters, sick calls, shift swaps and leave in one app, for kitchen and front-of-house teams. A manager approves every change.',
      url: SITE,
      publisher: { '@id': `${SITE}#organization` },
      audience: { '@type': 'BusinessAudience', audienceType: 'Restaurant owners and managers' },
      areaServed: ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Bahrain', 'Oman'].map(name => ({ '@type': 'Country', name })),
      inLanguage: ['en', 'ar'],
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE}#faq`,
      mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })),
    },
  ] };
}
