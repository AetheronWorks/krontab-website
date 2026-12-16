import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { Wrap, Tag } from './ui';
import { C } from '../theme';

/* FOUNDER CONFIRM before publishing: the facts below are the only company-specific values.
   Everything else on this page describes what the site and waitlist backend actually do
   (see docs/WAITLIST.md). If the setup changes (new provider, analytics, region), update this page. */
export const POLICY = {
  operator: 'Aetheron Works (Private) Limited', // legal entity name
  registeredIn: 'Sri Lanka',
  address: '407/3, Gemunu Mawatha, Pelenwaththa, Pannipitiya, Maharagama, Colombo, Western Province, Sri Lanka',
  contactEmail: 'info@aetheronworks.com',      // must be a monitored inbox
  effectiveDate: '16 December 2026',
  databaseRegion: 'Seoul, South Korea',        // Supabase project region
  retentionMonths: 24,
};
const TURNSTILE = !!(import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim();

const H2 = ({ id, children }) => (
  <Typography variant="h3" component="h2" id={id} sx={{ mt: { xs: 5, md: 6 }, mb: 1.5, scrollMarginTop: 24, fontSize: { xs: '1.375rem', md: '1.5rem' } }}>{children}</Typography>
);
const P = ({ children, sx }) => <Typography sx={{ color: C.body, lineHeight: 1.7, mb: 1.75, ...sx }}>{children}</Typography>;
const UL = ({ items }) => (
  <Box component="ul" sx={{ pl: 3, m: 0, mb: 1.75, display: 'grid', gap: 0.75, color: C.body, lineHeight: 1.7 }}>
    {items.map((t, i) => <li key={i}>{t}</li>)}
  </Box>
);
const Mail = () => <Box component="a" href={`mailto:${POLICY.contactEmail}`} sx={{ color: C.forest }}>{POLICY.contactEmail}</Box>;

function DataTable({ head, rows }) {
  return (
    <Box sx={{ overflowX: 'auto', mb: 2.5, border: `1px solid ${C.b2}`, borderRadius: '14px', bgcolor: '#fff' }}>
      <Table size="small" sx={{ minWidth: 560, '& td, & th': { verticalAlign: 'top', py: 1.25, fontSize: '0.9375rem', lineHeight: 1.55 } }}>
        <TableHead><TableRow>{head.map(h => <TableCell key={h} sx={{ fontWeight: 700, bgcolor: C.subtle }}>{h}</TableCell>)}</TableRow></TableHead>
        <TableBody>{rows.map((r, i) => <TableRow key={i}>{r.map((c, j) => <TableCell key={j}>{c}</TableCell>)}</TableRow>)}</TableBody>
      </Table>
    </Box>
  );
}

const SECTIONS = [
  ['who', 'Who we are'], ['collect', 'Information we collect'], ['use', 'How we use it and why'],
  ['emails', 'Emails we send you'], ['share', 'Who we share it with'], ['transfers', 'International transfers'],
  ['retention', 'How long we keep it'], ['security', 'How we protect it'], ['rights', 'Your rights'],
  ['cookies', 'Cookies and analytics'], ['children', 'Children'], ['changes', 'Changes to this policy'], ['contact', 'Contact us'],
];

export default function PrivacyPolicy() {
  return (
    <Box sx={{ bgcolor: C.cream, minHeight: '100vh' }}>
      <Box component="header" sx={{ borderBottom: `1px solid ${C.b2}` }}>
        <Wrap sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 1.5 }}>
          <Box component="a" href="./" aria-label="Krontab home" sx={{ display: 'flex' }}>
            <img src="logo/krontab-lockup-transparent.svg" alt="Krontab" width="150" height="53" style={{ display: 'block', height: 53, width: 150 }} />
          </Box>
          <Box component="a" href="./" sx={{ color: C.forest, fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>← Back to Krontab</Box>
        </Wrap>
      </Box>

      <Box component="main" id="main">
        <Wrap sx={{ maxWidth: 820, py: { xs: 6, md: 9 } }}>
          <Tag>Legal</Tag>
          <Typography variant="h2" component="h1" sx={{ mt: 2, color: C.heading }}>Privacy policy</Typography>
          <Typography sx={{ color: C.muted, mt: 1.5 }}>Effective {POLICY.effectiveDate}</Typography>

          <Box sx={{ mt: 4, p: { xs: 2.5, md: 3 }, bgcolor: C.sage, borderRadius: '16px' }}>
            <Typography sx={{ fontWeight: 700, mb: 1 }}>The short version</Typography>
            <UL items={[
              'When you join the Krontab waitlist we collect your name, your email and, if you choose, your WhatsApp number.',
              'We use them only to run the waitlist and to contact you about Krontab\'s launch. We don\'t sell them or use them for advertising.',
              'This website sets no cookies and runs no advertising or tracking scripts.',
              <>You can ask us at any time to see, correct or delete your details: email <Mail />.</>,
            ]} />
          </Box>

          <Box component="nav" aria-label="Contents" sx={{ mt: 4 }}>
            <Typography sx={{ fontWeight: 700, mb: 1 }}>Contents</Typography>
            <Box component="ol" sx={{ m: 0, pl: 3, display: 'grid', gap: 0.5, columns: { sm: 2 } }}>
              {SECTIONS.map(([id, t]) => <li key={id}><Box component="a" href={`#${id}`} sx={{ color: C.forest }}>{t}</Box></li>)}
            </Box>
          </Box>

          <H2 id="who">1. Who we are</H2>
          <P>
            Krontab is a roster app for restaurants, built by {POLICY.operator}{POLICY.registeredIn ? `, a company registered in ${POLICY.registeredIn}` : ''} (“we”, “us”).
            {POLICY.address ? ` Our registered office is at ${POLICY.address}.` : ''} We are responsible for the personal data described in this policy,
            which covers this website and the Krontab waitlist. Krontab is not yet launched; when it is, the app will have its own terms and privacy information.
          </P>
          <P>
            We handle personal data in line with the data protection laws that apply to us and to you. These include the UAE Personal Data Protection Law
            (Federal Decree-Law No. 45 of 2021), the Saudi Personal Data Protection Law, Qatar's Law No. 13 of 2016, Bahrain's Law No. 30 of 2018, Oman's
            Personal Data Protection Law (Royal Decree 6/2022), Sri Lanka's Personal Data Protection Act No. 9 of 2022 and, where it applies, the EU and UK GDPR.
          </P>

          <H2 id="collect">2. Information we collect</H2>
          <P><b>Information you give us.</b> When you join the waitlist:</P>
          <UL items={[
            'Your name (required).',
            'Your email address (required).',
            'Your WhatsApp number (optional). Leave it empty if you prefer email only.',
          ]} />
          <P>We also record when you signed up, where the signup came from (this website), where you are in the waitlist process (for example “contacted” or “invited”) and whether our confirmation email was sent.</P>
          <P><b>Information collected automatically.</b></P>
          <UL items={[
            'To stop spam and abuse, our waitlist service counts signup attempts per connection. It stores a one-way, keyed hash of your IP address, never the address itself, and deletes these counts within about a day.',
            'Like any website, our hosting providers keep short-lived technical logs (such as IP address, browser type and the page requested) to deliver the site and keep it secure.',
            'Our email provider records whether each email we send was delivered or bounced, so we can tell if a message did not reach you.',
            ...(TURNSTILE ? ['Cloudflare Turnstile checks that the form is being used by a person. It processes technical signals from your browser for that purpose only.'] : []),
          ]} />
          <P>We don't ask for, and you shouldn't send us, sensitive information such as health, religious or financial details through this website.</P>

          <H2 id="use">3. How we use it and why</H2>
          <DataTable
            head={['Purpose', 'Information used', 'Legal basis']}
            rows={[
              ['Add you to the waitlist and confirm your signup', 'Name, email, WhatsApp number (if given)', 'Your consent, given when you submit the form; taking steps at your request before a possible contract'],
              ['Contact you about Krontab\'s launch and founding-restaurant spots', 'Name, email, WhatsApp number (if given)', 'Your consent'],
              ['Prevent spam, abuse and duplicate signups', 'Hashed IP address, email address' + (TURNSTILE ? ', Turnstile signals' : ''), 'Our legitimate interest in keeping the service secure'],
              ['Keep records of what we sent and respond to your requests', 'Email, signup and email-delivery records', 'Our legal obligations and legitimate interests'],
            ]}
          />
          <P>We don't make automated decisions about you that have legal or similarly significant effects, and we don't build advertising profiles.</P>

          <H2 id="emails">4. Emails we send you</H2>
          <P>
            After you sign up we send one confirmation email. After that we only contact you about the Krontab waitlist and launch, for example when a
            founding spot opens, by email or, if you gave us your number, by WhatsApp. We don't send unrelated marketing without asking you first.
            To stop hearing from us, reply to any of our emails or write to <Mail />, and we'll take you off the list.
          </P>

          <H2 id="share">5. Who we share it with</H2>
          <P>We don't sell or rent your personal data. We share it only with service providers that process it for us under contract and on our instructions:</P>
          <DataTable
            head={['Provider', 'What they do for us', 'Where']}
            rows={[
              ['Supabase', 'Hosts the database and the service that receives waitlist signups', `Data stored in ${POLICY.databaseRegion}`],
              ['Resend', 'Sends our waitlist emails', 'United States and other regions where its email infrastructure runs'],
              ['GitHub (GitHub Pages)', 'Hosts this website', 'United States and global network'],
              ...(TURNSTILE ? [['Cloudflare', 'Turnstile bot check on the signup form', 'Global network']] : []),
            ]}
          />
          <P>
            We may also disclose information if the law requires it, to protect our rights or the safety of others, or to a buyer or successor if our
            business is reorganised or sold, who would then be bound by this policy.
          </P>

          <H2 id="transfers">6. International transfers</H2>
          <P>
            Our providers store and process data outside your country, including in South Korea and the United States. When we transfer personal data
            across borders, we rely on our providers' data processing terms and, where required, approved contractual safeguards, and we only use
            providers that keep the data secure and confidential.
          </P>

          <H2 id="retention">7. How long we keep it</H2>
          <UL items={[
            `Waitlist details: until you ask us to delete them, or ${POLICY.retentionMonths} months after our last contact with you, whichever comes first. If you become a Krontab customer, the app's own terms then apply.`,
            'Abuse-prevention counts (hashed IP): about one day.',
            'Technical logs kept by our providers: for the short periods set by those providers.',
            'Records of a deletion or opt-out request: only as long as needed to respect your request and show we did.',
          ]} />

          <H2 id="security">8. How we protect it</H2>
          <UL items={[
            'All traffic to this website and our waitlist service is encrypted with HTTPS.',
            'The database cannot be read or changed from the public website. Only our server-side waitlist service and authorised team members can access it.',
            'Access keys are kept server-side and never sent to your browser.',
            'Our logs record events and reference numbers, not your name, email or phone number.',
          ]} />
          <P>No system is completely secure. If a breach affects your personal data in a way that the law requires us to report, we will tell you and the relevant authority.</P>

          <H2 id="rights">9. Your rights</H2>
          <P>Depending on where you live, you can ask us to:</P>
          <UL items={[
            'confirm whether we hold your personal data and give you a copy of it;',
            'correct details that are wrong or incomplete;',
            'delete your details;',
            'stop or restrict how we use them, or object to a use based on our legitimate interests;',
            'give you your data in a portable format;',
            'withdraw your consent at any time. This does not affect anything we did before you withdrew it.',
          ]} />
          <P>
            To use any of these rights, email <Mail />. We may ask you to confirm your identity, for example by replying from the email address you signed
            up with. We reply within 30 days, and sooner where the law requires. There is no charge. If you are unhappy with our answer, you can complain
            to the data protection authority in your country.
          </P>

          <H2 id="cookies">10. Cookies and analytics</H2>
          <P>
            This website sets no cookies and stores nothing in your browser. It loads no advertising, social media or third-party tracking scripts; its fonts and
            video are served from our own site. {TURNSTILE ? 'The only third-party script is Cloudflare Turnstile on the signup form. ' : ''}
            If we add a privacy-friendly analytics tool in future, it will not use cookies or record your name, email or phone number, and we will update this policy first.
          </P>

          <H2 id="children">11. Children</H2>
          <P>Krontab is a business product for restaurant owners and managers. This website is not intended for anyone under 18, and we don't knowingly collect their data. If you think a child has given us their details, contact us and we'll delete them.</P>

          <H2 id="changes">12. Changes to this policy</H2>
          <P>We will update this policy when our services or the law change. The effective date at the top shows when it last changed. If a change significantly affects how we use your data, we will tell you by email before it takes effect.</P>

          <H2 id="contact">13. Contact us</H2>
          <P>
            Questions or requests about your personal data: <Mail />.{' '}
            {POLICY.address ? <><br />Post: {POLICY.operator}, {POLICY.address}.</> : null}
          </P>
        </Wrap>
      </Box>

      <Box component="footer" sx={{ borderTop: `1px solid ${C.b2}` }}>
        <Wrap sx={{ py: 4, color: C.t3, fontSize: '0.8125rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
          <span>© {new Date().getFullYear()} {POLICY.operator}. Krontab.</span>
          <Box component="a" href="./" sx={{ color: C.muted }}>Back to Krontab</Box>
        </Wrap>
      </Box>
    </Box>
  );
}
