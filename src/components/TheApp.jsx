import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckRounded from '@mui/icons-material/CheckRounded';
import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded';
import NotificationsNoneRounded from '@mui/icons-material/NotificationsNoneRounded';
import LanguageRounded from '@mui/icons-material/LanguageRounded';
import TaskAltRounded from '@mui/icons-material/TaskAltRounded';
import { Wrap, Tag, Section } from './ui';
import { Scene, on, show, tr } from './Scene';
import { C, display } from '../theme';

/* Brochure page 11. */
const POINTS = [
  [ChatBubbleOutlineRounded, 'Alerts in the app or on WhatsApp', 'WhatsApp is coming later. One tap opens the right screen in the app.'],
  [NotificationsNoneRounded, 'Only what matters to them', 'No daily noise. Each person hears only about their own shifts and requests.'],
  [LanguageRounded, 'In each person’s own language', 'Clear words and icons for teams that speak many languages.'],
  [TaskAltRounded, 'Every step shown', 'Everyone can see if a message was sent, seen, accepted and confirmed.'],
];

const kbDot = { '@keyframes kbDot': { '0%, 80%, 100%': { opacity: 0.25, transform: 'none' }, '40%': { opacity: 1, transform: 'translateY(-2px)' } } };

/* A message slot keeps its height from the start, so nothing below it jumps.
   Until it arrives, incoming slots show typing dots. */
const Msg = ({ out, children, time, at, typing, t }) => {
  const here = on(t, at), dots = typing != null && on(t, typing) && !here;
  return (
    <Box sx={{ position: 'relative', alignSelf: out ? 'flex-end' : 'flex-start', maxWidth: '86%' }}>
      <Box sx={{ bgcolor: out ? C.sage : '#fff', borderRadius: '12px', p: '8px 10px', fontSize: '0.75rem', color: C.ink, lineHeight: 1.45, ...show(here) }}>
        {children}
        <Box sx={{ textAlign: 'end', fontSize: '0.6875rem', color: C.muted, mt: '2px' }}>{time}</Box>
      </Box>
      <Box aria-hidden sx={{ position: 'absolute', top: 0, insetInlineStart: 0, display: 'flex', gap: '4px', bgcolor: '#fff', borderRadius: '12px', px: 1.25, py: 1.25, opacity: dots ? 1 : 0, transition: 'opacity .25s', ...kbDot }}>
        {[0, 1, 2].map(i => <Box key={i} sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: C.muted, animation: dots ? `kbDot 1s ${i * 0.15}s infinite` : 'none' }} />)}
      </Box>
    </Box>
  );
};

/* Brochure p11: one alert, one tap, every step shown. */
function Chat({ t, out }) {
  const seen = on(t, 3900);
  const fade = { opacity: out ? 0 : 1, transition: 'opacity .5s ease' };
  return (
    <Box sx={{ position: 'relative', display: 'grid', placeItems: 'center', py: 3 }}>
      <Box aria-hidden sx={{ position: 'absolute', width: { xs: 300, sm: 400 }, height: { xs: 300, sm: 400 }, borderRadius: '50%', bgcolor: C.sage }} />
      <Box sx={{ position: 'relative', width: 250, border: `8px solid ${C.ink}`, borderRadius: '34px', bgcolor: C.muted2, overflow: 'hidden', zIndex: 1 }}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', bgcolor: C.cream, px: 1.5, pt: 2, pb: 1.25, borderBottom: `1px solid ${C.b2}` }}>
          <img src="logo/krontab-mark.svg" alt="" width="32" height="32" style={{ display: 'block' }} />
          <Box><Box sx={{ fontWeight: 700, fontSize: '0.875rem' }}>Krontab</Box><Box sx={{ fontSize: '0.6875rem', color: C.muted }}>Your shifts only</Box></Box>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: 1.25, pb: 2, ...fade }}>
          <Box sx={{ alignSelf: 'center', bgcolor: C.b2, borderRadius: 999, px: 1.25, py: '2px', fontSize: '0.6875rem', fontWeight: 600, ...show(on(t, 200), 0) }}>Thursday</Box>
          <Msg t={t} typing={600} at={1700} time="11:47 PM">Sara can't make Fri 7 pm. You're free and rested. Can you cover?
            <Box sx={{ borderTop: `1px solid ${C.b1}`, mt: 1, pt: 0.75, textAlign: 'center', color: C.approvedText, fontWeight: 700, borderRadius: '6px', ...tr, ...(on(t, 2700) && !on(t, 3100) && { bgcolor: C.sage }) }}>Open in Krontab</Box>
          </Msg>
          <Msg t={t} out at={3300} time={<>11:49 PM <Box component="span" sx={{ color: seen ? C.approvedText : C.muted, fontWeight: 700, ...tr }}>{seen ? '✓✓' : '✓'}</Box></>}>Yes, I can cover.</Msg>
          <Msg t={t} typing={4500} at={5500} time="11:49 PM">Thanks, Ravi. Fri 7 pm is confirmed. The team is told.</Msg>
        </Box>
      </Box>
      <Box sx={{ position: 'absolute', bottom: { xs: 0, sm: 4 }, insetInlineStart: { xs: 0, sm: 20 }, zIndex: 2, display: 'flex', gap: 1, alignItems: 'center', bgcolor: '#fff', borderRadius: '12px', px: 1.5, py: 1, boxShadow: '0 4px 18px rgba(27,31,39,.14)', fontSize: '0.75rem', fontWeight: 700, ...show(on(t, 6300) && !out) }}>
        <Box sx={{ width: 22, height: 22, borderRadius: '50%', bgcolor: C.closed, display: 'grid', placeItems: 'center' }}><CheckRounded sx={{ fontSize: 15, color: C.ink }} /></Box>Only your own shifts
      </Box>
    </Box>
  );
}

export default function TheApp() {
  return (
    <Section id="app" aria-labelledby="app-h" sx={{ pt: { xs: 4, md: 6 } }}>
      <Wrap>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap' }}>
          <Tag>The app</Tag>
          <Box component="span" sx={{ bgcolor: C.sage, color: C.ink, fontWeight: 600, fontSize: '0.8125rem', borderRadius: 999, px: 1.5, py: '4px' }}>For your team</Box>
        </Box>
        <Typography variant="h2" id="app-h" sx={{ mt: 2, mb: { xs: 3, md: 4 } }}>An app your team will actually open</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '.85fr 1.15fr' }, gap: { xs: 3, md: 6 }, alignItems: 'center' }}>
          <Box>
            <Scene loop={11000} label="Example chat, animated: at 11:47 pm Krontab asks Ravi to cover Sara's Friday 7 pm shift. Ravi taps Open in Krontab and replies yes. Krontab confirms the shift and tells the team.">{(t, out) => <Chat t={t} out={out} />}</Scene>
          </Box>
          <Box>
            <Typography sx={{ fontFamily: display, fontWeight: 700, fontStyle: 'italic', color: C.forest, fontSize: { xs: '1.25rem', md: '1.5rem' }, mb: 3 }}>
              Fewer messages, sent where your team already reads them.
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              {POINTS.map(([Icon, t, d]) => (
                <Box key={t} sx={{ bgcolor: '#fff', borderRadius: '18px', p: 2.5 }}>
                  <Box sx={{ display: 'flex', gap: 1.75, alignItems: 'center' }}>
                    <Box sx={{ width: 52, height: 52, borderRadius: '14px', bgcolor: C.ink, color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon /></Box>
                    <Typography component="h3" sx={{ fontFamily: display, fontWeight: 700, fontSize: '1.125rem', lineHeight: 1.3 }}>{t}</Typography>
                  </Box>
                  <Typography sx={{ color: C.muted, mt: 1.75 }}>{d}</Typography>
                </Box>
              ))}
            </Box>
            <Typography sx={{ color: C.muted, mt: 2.5 }}>Made only for restaurants, kitchen and front of house, with GCC seasons built in.</Typography>
          </Box>
        </Box>
      </Wrap>
    </Section>
  );
}
