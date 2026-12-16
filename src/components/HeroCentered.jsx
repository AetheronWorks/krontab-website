import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import ArrowDownwardRounded from '@mui/icons-material/ArrowDownwardRounded';
import CheckRounded from '@mui/icons-material/CheckRounded';
import { Wrap } from './ui';
import RosterCard from './RosterCard';
import ProductVideo from './ProductVideo';
import { C } from '../theme';
import { prefersReducedMotion } from '../analytics';

const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/* "not your roster" gets the roster card's own story: a dashed Short-staffed box that becomes Covered.
   Plays once, then stays covered. Reduced motion shows it covered from the start. */
function Covered({ children }) {
  const [stage, setStage] = useState(() => (prefersReducedMotion() ? 2 : 0));
  useEffect(() => {
    if (stage === 2) return undefined;
    const a = setTimeout(() => setStage(1), 500);
    const b = setTimeout(() => setStage(2), 2300);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ok = stage === 2, on = stage > 0;
  const line = ok ? C.closed : C.brick;
  return (
    <Box component="span" sx={{ position: 'relative', display: 'inline-block', px: '0.14em', mx: '-0.04em', whiteSpace: 'nowrap' }}>
      <Box component="span" aria-hidden sx={{ position: 'absolute', inset: '0.06em -0.02em -0.02em', borderRadius: '0.16em',
        border: `0.045em ${ok ? 'solid' : 'dashed'} ${line}`, bgcolor: ok ? 'rgba(221,235,227,.75)' : 'rgba(253,228,225,.7)',
        opacity: on ? 1 : 0, transform: on ? 'none' : 'scale(.97)', transition: 'opacity .4s ease, transform .5s cubic-bezier(.2,.7,.2,1), background-color .45s, border-color .45s' }} />
      <Box component="span" aria-hidden sx={{ position: 'absolute', top: 0, right: '0.1em', transform: `translateY(-62%) ${on ? '' : 'translateY(6px)'}`,
        display: 'inline-flex', alignItems: 'center', gap: '4px', fontFamily: 'Inter, sans-serif', fontSize: { xs: '0.75rem', md: '0.875rem' }, fontWeight: 700,
        letterSpacing: 0, lineHeight: 1, px: 1, py: '5px', borderRadius: 999, bgcolor: ok ? C.closed : C.brick, color: ok ? C.ink : '#fff',
        opacity: on ? 1 : 0, transition: 'opacity .35s, background-color .45s, color .45s, transform .5s cubic-bezier(.2,.7,.2,1)' }}>
        {/* Label drawn with CSS so it isn't part of the <h1> text that search engines read. */}
        {ok && <CheckRounded sx={{ fontSize: '1.1em' }} />}<Box component="span" sx={{ '&::after': { content: ok ? '"Covered"' : '"Short-staffed"' } }} />
      </Box>
      <Box component="span" sx={{ position: 'relative' }}>{children}</Box>
    </Box>
  );
}

export default function HeroCentered() {
  return (
    <Box component="section" id="top" aria-labelledby="hero-h" sx={{
      position: 'relative', overflow: 'hidden', isolation: 'isolate', bgcolor: C.cream,
      backgroundImage: [
        `linear-gradient(to bottom, rgba(247,245,240,0) 60%, ${C.cream} 100%)`,
        'radial-gradient(50% 45% at 50% 18%, rgba(221,235,227,.9) 0%, rgba(221,235,227,0) 70%)',
        'radial-gradient(30% 35% at 0% 40%, rgba(252,239,211,.6) 0%, rgba(252,239,211,0) 70%)',
      ].join(', '),
    }}>
      <Wrap sx={{ pt: { xs: '120px', md: '152px' }, pb: { xs: 6, md: 9 }, textAlign: 'center' }}>
        <Typography variant="h1" id="hero-h" sx={{ mt: 0, mx: 'auto', color: C.heading, fontSize: { xs: '2.5rem', sm: '3.5rem', md: '4.5rem' },
          lineHeight: { xs: 1.12, md: 1.06 }, letterSpacing: '-0.035em', maxWidth: 980 }}>
          Run your restaurant,{' '}
          <Box component="span" sx={{ display: 'block', mt: { xs: 3, sm: 2.5 } }}><Covered>not your roster</Covered></Box>
        </Typography>
        <Typography sx={{ mt: { xs: 3, md: 3.5 }, mx: 'auto', fontSize: { xs: '1.125rem', md: '1.3125rem' }, lineHeight: 1.55, color: C.muted, maxWidth: 560, textWrap: 'pretty' }}>
          Rosters, sick calls, swaps and leave, handled in one easy app.
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap', justifyContent: 'center', mt: { xs: 3.5, md: 4 } }}>
          <Button href="#apply" data-cta="hero" variant="contained" size="large" endIcon={<ArrowForwardRounded />} sx={{ width: { xs: '100%', sm: 'auto' } }}>Join the waitlist</Button>
          <Button href="#week" variant="outlined" size="large" endIcon={<ArrowDownwardRounded />} sx={{ width: { xs: '100%', sm: 'auto' } }}>See your week with Krontab</Button>
        </Box>
        <Typography sx={{ mt: 2.5, fontSize: '0.9375rem', color: C.muted }}>For kitchen and front of house · Made for the GCC</Typography>

        {/* the product film, big and wide, on a framed brand-green panel */}
        <Box sx={{ position: 'relative', mt: { xs: 5, md: 8 }, borderRadius: { xs: '22px', md: '32px' }, overflow: 'hidden', isolation: 'isolate',
          px: { xs: 1.25, sm: 4, md: 8 }, pt: { xs: 3, md: 7 }, pb: { xs: 3, md: 7 }, textAlign: 'start',
          backgroundColor: C.forest,
          backgroundImage: [
            'radial-gradient(55% 70% at 12% 8%, rgba(221,235,227,.85) 0%, rgba(221,235,227,0) 60%)',
            `radial-gradient(60% 80% at 88% 12%, ${C.closed} 0%, rgba(47,158,110,0) 65%)`,
            'radial-gradient(70% 90% at 70% 110%, rgba(27,31,39,.55) 0%, rgba(27,31,39,0) 60%)',
            'radial-gradient(45% 60% at 8% 100%, rgba(252,239,211,.55) 0%, rgba(252,239,211,0) 60%)',
          ].join(', '),
          '&::after': { content: '""', position: 'absolute', inset: 0, zIndex: -1, opacity: 0.16, mixBlendMode: 'overlay', backgroundImage: GRAIN, pointerEvents: 'none' } }}>
          <Box sx={{ maxWidth: 1040, mx: 'auto' }}>
            <ProductVideo fallback={<RosterCard />} />
          </Box>
        </Box>
      </Wrap>
    </Box>
  );
}
