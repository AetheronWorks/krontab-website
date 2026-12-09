import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import ArrowDownwardRounded from '@mui/icons-material/ArrowDownwardRounded';
import { Wrap, Highlight } from './ui';
import RosterCard from './RosterCard';
import { C } from '../theme';

const CHIPS = ['Kitchen', 'Front of house', 'Made for the GCC'];

export default function Hero() {
  return (
    <Box component="section" id="top" aria-labelledby="hero-h" sx={{
      position: 'relative', overflow: 'hidden', isolation: 'isolate',
      bgcolor: C.cream,
      /* Calm brand backdrop: Sage glow behind the roster card, a hint of Closed Green,
         a warm Amber-subtle corner, fading back to Paper so the next section joins cleanly. Static, no motion. */
      backgroundImage: [
        `linear-gradient(to bottom, rgba(247,245,240,0) 70%, ${C.cream} 100%)`,
        'radial-gradient(55% 60% at 82% 38%, rgba(221,235,227,.95) 0%, rgba(221,235,227,0) 70%)',
        'radial-gradient(30% 35% at 92% 85%, rgba(47,158,110,.10) 0%, rgba(47,158,110,0) 70%)',
        'radial-gradient(40% 45% at 2% 100%, rgba(252,239,211,.75) 0%, rgba(252,239,211,0) 70%)',
        'radial-gradient(35% 40% at 10% 5%, rgba(221,235,227,.45) 0%, rgba(221,235,227,0) 70%)',
      ].join(', '),
      // fine grain stops gradient banding and gives the paper a printed feel
      '&::after': {
        content: '""', position: 'absolute', inset: 0, zIndex: -1, pointerEvents: 'none', opacity: 0.05, mixBlendMode: 'multiply',
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
      },
      // The first screen shows only the hero; the next section starts below the fold.
      minHeight: '100vh', '@supports (min-height: 100svh)': { minHeight: '100svh' },
      display: 'flex', alignItems: 'center',
    }}>
      <Wrap sx={{ position: 'relative', width: '100%', pt: { xs: '108px', md: '112px' }, pb: { xs: 6, md: 7 },
        display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.05fr 1fr' }, gap: { xs: 6, md: 6 }, alignItems: 'center' }}>
        <Box>
          <Typography variant="h1" id="hero-h" sx={{ mt: 0, color: C.heading, fontSize: { xs: '2.25rem', sm: '2.75rem', md: '3rem' }, lineHeight: { xs: 1.2, md: '56px' } }}>
            Run your restaurant, <Highlight>not your roster</Highlight>
          </Typography>
          <Typography sx={{ mt: 2.5, fontSize: { xs: '1.0625rem', md: '1.1875rem' }, lineHeight: 1.65, color: C.muted, maxWidth: 520, textWrap: 'pretty' }}>
            Rosters, sick calls, swaps and leave, handled in one easy app.
          </Typography>

          <Box component="ul" aria-label="Who it is for" sx={{ listStyle: 'none', p: 0, m: 0, mt: 3.5, display: 'flex', flexWrap: 'wrap', gap: 1.25 }}>
            {CHIPS.map(c => <Box component="li" key={c} sx={{ bgcolor: C.sage, color: C.ink, fontWeight: 600, fontSize: '0.9375rem', borderRadius: 999, px: 2, py: 1 }}>{c}</Box>)}
          </Box>
          <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap', mt: 3.5 }}>
            <Button href="#apply" data-cta="hero" variant="contained" size="large" endIcon={<ArrowForwardRounded />} sx={{ width: { xs: '100%', sm: 'auto' } }}>Join the waitlist</Button>
            <Button href="#week" variant="outlined" size="large" endIcon={<ArrowDownwardRounded />} sx={{ width: { xs: '100%', sm: 'auto' } }}>
              See your week with Krontab
            </Button>
          </Box>
        </Box>

        <Box>
          <RosterCard />
        </Box>
      </Wrap>
    </Box>
  );
}
