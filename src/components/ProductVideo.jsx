import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import PlayArrowRounded from '@mui/icons-material/PlayArrowRounded';
import PauseRounded from '@mui/icons-material/PauseRounded';
import { C } from '../theme';
import { track, prefersReducedMotion } from '../analytics';

/* Product film in the hero. Files live in public/video/ (copied from 05-Product-Video).
   Preview: the 720p file plays muted and looping while on screen, with a pause button (WCAG 2.2.2).
   "How it works": plays from the start with controls (the film has no audio track); 1080p on large screens.
   If the files are missing, the fallback (the roster card) is shown instead. */
const SRC_SM = 'video/krontab-product-video-720p.mp4';
const SRC_LG = 'video/krontab-product-video-1080p.mp4';
const POSTER = 'video/krontab-video-poster.jpg';
const fmt = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

export default function ProductVideo({ fallback }) {
  const v = useRef(null);
  const held = useRef(false);
  const reduce = prefersReducedMotion();
  const [failed, setFailed] = useState(false);
  const [full, setFull] = useState(false);
  const [paused, setPaused] = useState(reduce);
  const [dur, setDur] = useState(null);

  // Muted preview plays only while on screen (and never with reduced motion or after the user paused it).
  useEffect(() => {
    const el = v.current;
    if (!el || full || failed) return undefined;
    el.muted = true;
    if (reduce || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !held.current) el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [full, failed, reduce]);

  const playFull = () => {
    const el = v.current;
    if (!el) return;
    track('video_play', { where: 'hero' });
    if (window.innerWidth >= 1024) { el.src = SRC_LG; el.load(); }
    el.currentTime = 0;
    el.muted = false;
    setFull(true);
    el.play().catch(() => {});
  };
  const backToPreview = () => {
    const el = v.current;
    if (!el) return;
    setFull(false);
    el.muted = true;
    if (el.currentSrc.endsWith(SRC_LG)) { el.src = SRC_SM; el.load(); }
    el.currentTime = 0;
  };
  const togglePreview = () => {
    const el = v.current;
    held.current = !paused;
    setPaused(!paused);
    if (paused) el.play().catch(() => {}); else el.pause();
  };

  if (failed) return fallback;

  return (
    <Box sx={{ position: 'relative', borderRadius: { xs: '14px', md: '18px' }, overflow: 'hidden', aspectRatio: '16 / 9', bgcolor: C.cream,
      boxShadow: '0 30px 60px -20px rgba(27,31,39,.5), 0 0 0 1px rgba(255,255,255,.35)' }}>
      <video ref={v} src={SRC_SM} poster={POSTER} muted loop={!full} playsInline preload="metadata" controls={full}
        aria-label="Krontab product video"
        onLoadedMetadata={e => { if (Number.isFinite(e.currentTarget.duration)) setDur(e.currentTarget.duration); }}
        onError={() => setFailed(true)}
        onEnded={() => { if (full) backToPreview(); }}
        style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />

      {!full && (<>
        <Box aria-hidden sx={{ position: 'absolute', inset: 0, background: 'radial-gradient(60% 60% at 50% 55%, rgba(27,31,39,.28) 0%, rgba(27,31,39,0) 70%)', pointerEvents: 'none' }} />
        <ButtonBase onClick={playFull} aria-label={`Play how it works video${dur ? `, ${fmt(dur)}` : ''}`}
          sx={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', display: 'flex', alignItems: 'center', gap: { xs: 1, md: 1.5 },
            pl: '6px', pr: { xs: 2, md: 2.5 }, py: '6px', borderRadius: 999, color: '#fff', bgcolor: 'rgba(27,31,39,.72)', backdropFilter: 'blur(12px)',
            boxShadow: '0 10px 30px rgba(27,31,39,.35)', fontFamily: 'inherit', fontWeight: 700, fontSize: { xs: '0.9375rem', md: '1.125rem' }, whiteSpace: 'nowrap',
            transition: 'transform .2s, background-color .2s', '&:hover': { bgcolor: 'rgba(27,31,39,.85)' }, '&:active': { transform: 'translate(-50%, -50%) scale(.97)' },
            '&.Mui-focusVisible': { outline: `3px solid ${C.cream}`, outlineOffset: 3 } }}>
          <Box component="span" sx={{ width: { xs: 36, md: 44 }, height: { xs: 36, md: 44 }, borderRadius: '50%', bgcolor: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}>
            <PlayArrowRounded sx={{ color: C.ink, fontSize: { xs: 22, md: 26 } }} />
          </Box>
          How it works
          {dur && <Box component="span" sx={{ fontWeight: 500, opacity: 0.75, fontVariantNumeric: 'tabular-nums' }}>{fmt(dur)}</Box>}
        </ButtonBase>
        {!reduce && (
          <IconButton onClick={togglePreview} aria-label={paused ? 'Play preview' : 'Pause preview'} size="small"
            sx={{ position: 'absolute', right: { xs: 8, md: 14 }, bottom: { xs: 8, md: 14 }, width: 44, height: 44, color: '#fff', bgcolor: 'rgba(27,31,39,.55)',
              '&:hover': { bgcolor: 'rgba(27,31,39,.75)' } }}>
            {paused ? <PlayArrowRounded fontSize="small" /> : <PauseRounded fontSize="small" />}
          </IconButton>
        )}
      </>)}
    </Box>
  );
}
