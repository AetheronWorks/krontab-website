import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckRounded from '@mui/icons-material/CheckRounded';
import NightlightRounded from '@mui/icons-material/NightlightRounded';
import { Wrap, Tag, Section } from './ui';
import { Person, SKIN } from './Figures';
import { C, display } from '../theme';

/* Brochure page 4: each card has its own flat illustration, as in the brochure. */

const float = (delay) => ({
  animation: `kbFloat 3.6s ease-in-out ${delay}s infinite`,
  '.kb-paused &': { animationPlayState: 'paused' },
  '@keyframes kbFloat': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-5px)' } },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});

const Badge = ({ children, delay = 0, sx }) => (
  <Box sx={{ position: 'absolute', top: 18, insetInlineEnd: 14, bgcolor: '#fff', borderRadius: '12px', px: 1.5, py: 1, zIndex: 2,
    boxShadow: '0 4px 14px rgba(27,31,39,.12)', display: 'flex', alignItems: 'center', gap: 1, ...float(delay), ...sx }}>{children}</Box>
);

function Art({ bg, viewBox, children, badge }) {
  return (
    <Box aria-hidden sx={{ position: 'relative', height: 210, overflow: 'hidden', borderBottom: `1px solid ${C.b1}`, mx: { xs: -2.5, md: -3.5 }, mt: { xs: -2.5, md: -3.5 } }}>
      <Box sx={{ position: 'absolute', left: '50%', top: 18, width: 260, height: 260, ml: '-130px', borderRadius: '50%', bgcolor: bg }} />
      <Box component="svg" viewBox={viewBox} sx={{ position: 'absolute', left: '50%', bottom: -2, height: 186, transform: 'translateX(-50%)', overflow: 'visible' }}>
        {children}
      </Box>
      {badge}
    </Box>
  );
}

const CARDS = [
  { who: 'For managers', items: ['Your evenings back', 'No more chasing cover', 'Handle changes from your phone'],
    art: <Art bg={C.sage} viewBox="0 0 120 200"
      badge={<Badge><NightlightRounded sx={{ color: '#D9A24A', fontSize: 22 }} /><Box sx={{ fontWeight: 700, fontSize: '0.875rem' }}>Home</Box></Badge>}>
      <Person wave="L" tie top={C.closed} skin={SKIN.a} />
    </Art> },
  { who: 'For your team', items: ['An easy app with clear alerts', 'Their turn to pick days off, and a fair share of shifts', 'Easy swaps, and thanks for covering'],
    art: <Art bg={C.muted2} viewBox="0 0 220 200"
      badge={<Badge delay={0.6}><Box sx={{ fontWeight: 700, fontSize: '0.875rem' }}>Easy swaps</Box></Badge>}>
      <Person x={0} apron phone top="#F4F4F2" skin={SKIN.b} hair="#6B3E1F" delay={0.4} />
      <Person x={100} chef wave="R" skin={SKIN.c} delay={0.9} />
    </Art> },
  { who: 'For owners', items: ['See the cost of each change before you OK it', 'One up-to-date roster, with a record of every change', 'Working hours checked against the rules you confirm'],
    art: <Art bg={C.warnSubtle} viewBox="0 0 120 200"
      badge={<Badge delay={1.2} sx={{ display: 'block' }}><Box sx={{ fontSize: '0.75rem', color: C.muted, fontWeight: 500 }}>Cost of change</Box><Box sx={{ fontWeight: 700, fontSize: '0.875rem' }}>Before you OK</Box></Badge>}>
      <Person phone top="#3A3F4A" skin={SKIN.a} delay={0.2} />
    </Art> },
];

export default function GetBack() {
  // Decorative loops run only while the cards are on screen.
  const ref = useRef(null);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.1 });
    io.observe(el); return () => io.disconnect();
  }, []);
  useEffect(() => {
    ref.current?.querySelectorAll('svg').forEach(s => (onScreen ? s.unpauseAnimations?.() : s.pauseAnimations?.()));
  }, [onScreen]);
  return (
    <Section ref={ref} className={onScreen ? '' : 'kb-paused'} id="get-back" aria-labelledby="getback-h" sx={{ pt: { xs: 2, md: 4 } }}>
      <Wrap>
        <Tag>What you get back</Tag>
        <Typography variant="h2" id="getback-h" sx={{ mt: 2, mb: { xs: 4, md: 6 } }}>Everyone gets something back</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3,1fr)' }, gap: { xs: 2.5, md: 3 } }}>
          {CARDS.map(({ who, art, items }) => (
            <Box key={who} sx={{ bgcolor: '#fff', borderRadius: '20px', p: { xs: 2.5, md: 3.5 }, border: `1px solid ${C.b1}`, overflow: 'hidden' }}>
              {art}
              <Typography component="h3" sx={{ fontFamily: display, fontWeight: 700, fontSize: '1.375rem', mt: 3, mb: 2 }}>{who}</Typography>
              <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.5 }}>
                {items.map(t => (
                  <Box component="li" key={t} sx={{ display: 'flex', gap: 1.25, color: C.body }}>
                    <CheckRounded sx={{ fontSize: 20, color: C.forest, mt: '2px', flex: 'none' }} />{t}
                  </Box>
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      </Wrap>
    </Section>
  );
}
