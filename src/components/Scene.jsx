import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import { C } from '../theme';

/* Small looping "screen recordings" drawn in code.
   Each scene is a pure function of time t (ms). The clock only runs while the scene is on screen,
   the tab is visible, and the pointer or keyboard focus is not resting on it (WCAG 2.2.2).
   With reduced motion the scene shows its finished state and never moves. */

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const on = (t, at) => t >= at;
export const ramp = (t, at, dur) => {
  const p = Math.min(1, Math.max(0, (t - at) / dur));
  return 1 - (1 - p) ** 3;
};
const TR = 'opacity .45s ease, transform .5s cubic-bezier(.2,.7,.2,1), box-shadow .35s ease, background-color .35s ease, color .35s ease';
export const show = (v, dy = 8) => ({ opacity: v ? 1 : 0, transform: v ? 'none' : `translateY(${dy}px)`, transition: TR });
export const tr = { transition: TR };

function useScene(loop) {
  const ref = useRef(null);
  const held = useRef(false);
  const seen = useRef(false);
  const [state, setState] = useState(() => ({ t: reduced() ? Infinity : 0, run: 0 }));

  useEffect(() => {
    if (reduced()) { setState({ t: Infinity, run: 0 }); return undefined; }
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; }, { threshold: 0.35 });
    if (ref.current) io.observe(ref.current);
    let el = 0, last = performance.now();
    const id = setInterval(() => {
      const now = performance.now(), dt = Math.min(now - last, 250);
      last = now;
      if (held.current || !seen.current || document.hidden) return;
      el += dt;
      if (el >= loop) { el = 0; setState(s => ({ t: 0, run: s.run + 1 })); return; }
      setState(s => ({ t: el, run: s.run }));
    }, 100);
    return () => { clearInterval(id); io.disconnect(); };
  }, [loop]);

  const hold = v => () => { held.current = v; };
  return { ...state, bind: { ref, onMouseEnter: hold(true), onMouseLeave: hold(false), onFocus: hold(true), onBlur: hold(false) } };
}

/* children: (t, out) => scene. `out` is true for the last moment of each loop, so the scene fades before it restarts. */
export function Scene({ loop, label, children }) {
  const { t, run, bind } = useScene(loop);
  const out = Number.isFinite(t) && t > loop - 650;
  return (
    <Box {...bind} role="img" aria-label={label} tabIndex={0}
      sx={{ borderRadius: '28px', outline: 'none', '&:focus-visible': { boxShadow: `0 0 0 3px ${C.forest}` } }}>
      <Box key={run}>{children(t, out)}</Box>
    </Box>
  );
}
