import { describe, expect, it } from 'vitest';
import { render, structuredData } from '../../src/entry-server.jsx';
import { FAQ } from '../../src/components/Faq.jsx';

const text = html => html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ');

describe('prerendered landing page (what crawlers without JavaScript see)', () => {
  const { html, styles } = render('main');

  it('contains the real content, one clean h1 and critical CSS', () => {
    expect(text(html).split(' ').length).toBeGreaterThan(1000);
    expect(html.match(/<h1/g)).toHaveLength(1);
    const h1 = text(html.match(/<h1[\s\S]*?<\/h1>/)[0]).trim();
    expect(h1).toBe('Run your restaurant, not your roster');
    expect(styles).toContain('data-emotion');
  });

  it('includes every FAQ answer in the HTML', () => {
    const body = text(html);
    for (const [q, a] of FAQ) {
      expect(body).toContain(q);
      expect(body).toContain(a[0].slice(0, 60));
    }
  });
});

describe('structured data', () => {
  it('describes the organisation, site, app and FAQ, matching the visible FAQ exactly', () => {
    const ld = structuredData('main');
    const types = ld['@graph'].map(n => n['@type']);
    expect(types).toEqual(['Organization', 'WebSite', 'SoftwareApplication', 'FAQPage']);
    const faq = ld['@graph'].find(n => n['@type'] === 'FAQPage');
    expect(faq.mainEntity.map(q => q.name)).toEqual(FAQ.map(([q]) => q));
    expect(faq.mainEntity[0].acceptedAnswer.text).toMatch(/^Krontab is a roster app for restaurants/);
    const org = ld['@graph'][0];
    expect(org.legalName).toBe('Aetheron Works (Private) Limited');
    expect(org.address.addressCountry).toBe('LK');
  });

  it('privacy page renders and has its own WebPage node', () => {
    expect(text(render('privacy').html)).toContain('Privacy policy');
    expect(structuredData('privacy')['@graph'].map(n => n['@type'])).toContain('WebPage');
  });
});
