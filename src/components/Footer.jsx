import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Wrap } from './ui';
import { NAV } from './NavBar';
import { C } from '../theme';

const H = ({ children }) => <Typography variant="overline" component="h2" sx={{ color: C.t3, display: 'block', mb: 1.5 }}>{children}</Typography>;

export default function Footer() {
  return (
    <Box component="footer" sx={{ pb: 5, color: C.muted, fontSize: '0.875rem' }}>
      <Wrap>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1.2fr .8fr 1.4fr' }, gap: 5, borderTop: `1px solid ${C.b2}`, pt: 4 }}>
          <Box>
            <img src="logo/krontab-lockup-transparent.svg" alt="Krontab" width="170" height="60" style={{ display: 'block', height: 60, width: 170, marginInlineStart: -10, marginBottom: 8 }} />
            <Typography sx={{ color: C.heading, fontWeight: 600, fontSize: '0.875rem' }}>Effortless roster fixing · krontab.co</Typography>
            <Typography sx={{ color: C.t3, fontSize: '0.8125rem', mt: 0.5 }}>Roster app for restaurants in the GCC. Kitchen and front of house.</Typography>
            {/* FOUNDER CONFIRM: company legal name, registration and contact details. */}
          </Box>
          <Box>
            <H>On this page</H>
            <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 0.75 }}>
              {[...NAV, ['#apply', 'Join the waitlist']].map(([href, l]) => (
                <li key={href}><Box component="a" href={href} data-cta={href === '#apply' ? 'footer' : undefined} sx={{ color: C.muted, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>{l}</Box></li>
              ))}
            </Box>
          </Box>
          <Box id="privacy" sx={{ gridColumn: { sm: '1 / -1', md: 'auto' } }}>
            <H>Privacy notice</H>
            {/* LAUNCH BLOCKER: replace with the full, legally reviewed privacy notice (data-protection law of each GCC country you operate in). */}
            <Typography sx={{ color: C.t3, fontSize: '0.8125rem' }}>
              The waitlist form collects your name, your email and, if you choose to give it, your WhatsApp number. We use it only to contact you about the waitlist. A full privacy notice, including where data is stored and how to ask for deletion, will be published before sign-ups open.
            </Typography>
            <Typography sx={{ color: C.t3, fontSize: '0.8125rem', mt: 1 }}>This page doesn't use advertising cookies. Any analytics record page events without personal details.</Typography>
          </Box>
        </Box>
        <Box sx={{ mt: 4, fontSize: '0.75rem', color: C.t3, lineHeight: 1.7, display: 'grid', gap: 1 }}>
          <p style={{ margin: 0 }}><b>Concept preview.</b> All names, branches, rosters, times and scores shown are example data. Krontab is pre-launch and not yet available.</p>
          <p style={{ margin: 0 }}><b>Rules:</b> Krontab checks working hours against the rules you confirm for your country. Rules shown on this page are illustrations, not legal advice.</p>
        </Box>
      </Wrap>
    </Box>
  );
}
