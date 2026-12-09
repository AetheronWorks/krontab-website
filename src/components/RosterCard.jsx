import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import { C, shadow, display } from '../theme';
import { prefersReducedMotion } from '../analytics';

/* Hero card: a printed store rota made live. The dinner rush is short-staffed, Krontab adds two suggested shifts, the gap turns green.
   Loops every 14 s (as in the original hero-card file). Reduced motion shows the end state. Example data. */

const H0 = 10, N = 16;                                   // 10:00 → 02:00
const P = [['Sara A.', 'FC', '10:00-14:00,14:30-18:00'], ['Nadia K.', 'BC', '11:00-15:00,15:30-19:00'], ['Omar T.', 'PA', '15:00-18:30,19:00-23:00'],
  ['Amina R.', 'D1', '16:00-19:30,20:00-02:00'], ['Ravi M.', 'M', '18:00-21:00,21:30-02:00']];
const SUG = [['Leila S.', 'FC', '18:00-23:00'], ['Yusuf H.', 'BC', '19:00-22:00']];

const hr = s => { const [a, b] = s.split(':').map(Number); const v = a + b / 60; return v < H0 ? v + 24 : v; };
const segs = r => r[2].split(',').map(p => p.split('-'));
const on = (rows, t) => rows.filter(r => segs(r).some(([a, b]) => t >= hr(a) && t < hr(b))).length;
const before = Array.from({ length: N }, (_, i) => on(P, H0 + i + 0.5));
const after = Array.from({ length: N }, (_, i) => on([...P, ...SUG], H0 + i + 0.5));
const gapIdx = before.map((b, i) => (b < after[i] ? i : -1)).filter(i => i >= 0);
const G0 = gapIdx[0], G1 = gapIdx[gapIdx.length - 1] + 1;
const pad = n => String(n % 24).padStart(2, '0');

const EVENTS = [300, 2400, 4300, 4700, 5100, 5500, 6000, 6700, 7900];
const LOOP = 14000;
const PILLS = ['Rested', 'Right skills', 'No overtime'];
const ROW_H = 30, HEAD_H = 28;

function Bar({ a, b, idx, show, suggested }) {
  const x = hr(a) - H0, w = hr(b) - hr(a);
  return (
    <Box sx={{ position: 'absolute', top: 6, bottom: 6, left: `${(x / N) * 100}%`, width: `${(w / N) * 100}%`, borderRadius: '3px',
      background: suggested ? C.closed : `repeating-linear-gradient(135deg, ${C.ink} 0 5px, #3A3F4A 5px 7px)`, color: suggested ? C.ink : '#fff',
      display: 'flex', alignItems: 'center', px: '4px', overflow: 'hidden', whiteSpace: 'nowrap', fontSize: '0.6875rem', fontWeight: 600, fontVariantNumeric: 'tabular-nums',
      transformOrigin: 'left', transform: show ? 'scaleX(1)' : 'scaleX(0)',
      transition: `transform .7s cubic-bezier(.2,.8,.2,1) ${suggested ? 250 : idx * 120}ms` }}>
      <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{a}–{b}</Box>
    </Box>
  );
}

function Row({ r, show, suggested, idx0, rowIn = true }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'var(--nc) minmax(0,1fr)', borderTop: `1px solid ${C.b1}`, overflow: 'hidden',
      height: ROW_H, opacity: rowIn ? 1 : 0, transition: 'opacity .5s' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px', px: '8px', borderRight: `1px solid ${C.b1}`, whiteSpace: 'nowrap', overflow: 'hidden' }}>
        <Box component="span" sx={{ fontWeight: 600, fontSize: '0.75rem', color: suggested ? C.approvedText : C.ink, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r[0]}</Box>
        <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, fontSize: '0.6875rem', fontWeight: 600, color: C.muted, bgcolor: C.muted2, borderRadius: '4px', px: '4px' }}>{r[1]}</Box>
      </Box>
      <Box sx={{ position: 'relative', backgroundImage: `repeating-linear-gradient(90deg, ${C.b1} 0 1px, transparent 1px calc(100% / ${N}))` }}>
        {segs(r).map(([a, b], k) => <Bar key={a} a={a} b={b} idx={idx0 + k} show={show} suggested={suggested} />)}
      </Box>
    </Box>
  );
}

export default function RosterCard() {
  const still = prefersReducedMotion();
  const [ms, setMs] = useState(still ? Infinity : 0);
  const [run, setRun] = useState(0);
  const root = useRef(null);
  const held = useRef(false);      // pointer over the card or keyboard focus inside it
  const seen = useRef(true);       // card on screen
  // Clock that only runs while the card is visible, the tab is shown, and nobody is hovering or focusing it (WCAG 2.2.2 without a button).
  useEffect(() => {
    if (still) { setMs(Infinity); return undefined; }
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; }, { threshold: 0.2 });
    if (root.current) io.observe(root.current);
    let elapsed = 0, last = performance.now(), stage = 0;
    const id = setInterval(() => {
      const now = performance.now(), dt = now - last; last = now;
      if (held.current || !seen.current || document.hidden) return;
      elapsed += dt;
      if (elapsed >= LOOP) { elapsed = 0; stage = 0; setMs(0); setRun(r => r + 1); return; }
      const s = EVENTS.filter(e => elapsed >= e).pop() ?? 0;
      if (s !== stage) { stage = s; setMs(s); }
    }, 100);
    return () => { clearInterval(id); io.disconnect(); };
  }, [still]);

  const barsIn = ms >= 300, fixed = ms >= 7900, short = ms >= 2400 && !fixed, finding = ms >= 4300 && !fixed;
  const pillsOn = [4700, 5100, 5500].filter(e => ms >= e).length;
  const msg = fixed ? '2 shifts added · every hour covered'
    : finding ? 'Krontab is finding cover…'
    : short ? `Dinner rush ${pad(H0 + G0)}:00–${pad(H0 + G1)}:00 is short-staffed`
    : 'Loading Friday…';
  const dot = fixed ? C.closed : finding ? '#D9A24A' : short ? C.brick : C.b3;
  let idx = 0;

  return (
    <Box ref={root} role="group"
      onMouseEnter={() => { held.current = true; }} onMouseLeave={() => { held.current = false; }}
      onFocus={() => { held.current = true; }} onBlur={() => { held.current = false; }}
      aria-label={`Example roster for Friday, 10:00 to 02:00. The dinner rush from ${pad(H0 + G0)}:00 to ${pad(H0 + G1)}:00 is short-staffed. Krontab checks rest, skills and overtime, adds two suggested shifts for Leila and Yusuf, and every hour is covered.`}
      sx={{ bgcolor: '#fff', border: `1px solid ${C.b2}`, borderRadius: '20px', boxShadow: shadow.lg, overflow: 'hidden' }}>
      {/* header */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1, px: 2, pt: 1.75, pb: 1.25 }}>
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ fontFamily: display, fontWeight: 700, color: C.heading, fontSize: '0.95rem' }}>Al Barsha · Friday</Box>
          <Box sx={{ fontSize: '0.75rem', color: C.t3 }}>Store roster · 10:00 to 02:00</Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box component="span" sx={{ fontSize: '0.6875rem', fontWeight: 600, color: C.amber, bgcolor: C.warnSubtle, borderRadius: 999, px: 1, py: '3px', whiteSpace: 'nowrap' }}>Sample data</Box>
        </Box>
      </Box>

      {/* the sheet */}
      <Box key={run} aria-hidden sx={{ position: 'relative', mx: 1.5, border: `1px solid ${C.b1}`, borderRadius: '8px', overflow: 'hidden', '--nc': '74px', '@media (min-width:600px)': { '--nc': '124px' } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'var(--nc) minmax(0,1fr)', height: HEAD_H, bgcolor: C.subtle }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', px: '8px', borderRight: `1px solid ${C.b1}`, fontSize: '0.6875rem', fontWeight: 500, color: C.t3, whiteSpace: 'nowrap' }}>Name</Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${N}, minmax(0,1fr))` }}>
            {Array.from({ length: N }, (_, i) => (
              <Box key={i} component="span" sx={{ display: 'grid', placeItems: 'center', borderLeft: `1px solid ${C.b1}`, fontSize: '0.6875rem', fontWeight: 600, color: C.t3, fontVariantNumeric: 'tabular-nums',
                visibility: { xs: i % 2 ? 'hidden' : 'visible', sm: 'visible' } }}>{pad(H0 + i)}</Box>
            ))}
          </Box>
        </Box>
        {P.map(r => { const i0 = idx; idx += segs(r).length; return <Row key={r[0]} r={r} show={barsIn} idx0={i0} />; })}
        {SUG.map((r, i) => { const inn = ms >= 6000 + i * 700; return <Row key={r[0]} r={r} suggested show={inn} rowIn={inn} idx0={0} />; })}

        {/* short-staffed → covered window */}
        <Box sx={{ position: 'absolute', top: HEAD_H, bottom: 0, pointerEvents: 'none', borderRadius: '4px', transition: 'all .4s',
          left: `calc(var(--nc) + (100% - var(--nc)) * ${G0 / N})`, width: `calc((100% - var(--nc)) * ${(G1 - G0) / N})`,
          border: `2px dashed ${fixed ? C.closed : short ? C.brick : 'transparent'}`,
          bgcolor: fixed ? 'rgba(47,158,110,.10)' : short ? 'rgba(180,35,24,.08)' : 'transparent' }}>
          <Box component="span" sx={{ position: 'absolute', top: -(HEAD_H - 4), left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap',
            fontSize: '0.6875rem', fontWeight: 700, borderRadius: 999, px: 1, py: '1px', transition: 'opacity .3s',
            opacity: fixed || short ? 1 : 0, bgcolor: fixed ? C.closed : C.brick, color: fixed ? C.ink : '#fff' }}>{fixed ? 'Covered' : 'Short-staffed'}</Box>
        </Box>
      </Box>

      {/* footer */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1, px: 2, py: 1.5 }}>
        <Box aria-live={run === 0 ? 'polite' : 'off'} sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: '0.8125rem', fontWeight: 600, color: C.heading }}>
          <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', flex: 'none', bgcolor: dot, transition: 'background-color .3s' }} />{msg}
        </Box>
        <Box aria-hidden sx={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          {PILLS.map((p, k) => {
            const lit = k < pillsOn;
            return <Box key={p} component="span" sx={{ fontSize: '0.6875rem', fontWeight: 600, px: '8px', py: '3px', borderRadius: 999, whiteSpace: 'nowrap', transition: 'all .3s',
              bgcolor: lit ? C.sage : C.muted2, color: lit ? C.approvedText : C.t3 }}>{p}{lit ? ' ✓' : ''}</Box>;
          })}
        </Box>
      </Box>
    </Box>
  );
}
