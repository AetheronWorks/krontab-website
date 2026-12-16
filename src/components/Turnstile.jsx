import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import Box from '@mui/material/Box';

/* Cloudflare Turnstile bot check, used only when VITE_TURNSTILE_SITE_KEY is set.
   Appearance "interaction-only": invisible for most people, shows a checkbox only when needed. */
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let loading;
function loadScript() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SCRIPT; s.async = true; s.defer = true;
    s.onload = () => resolve(window.turnstile);
    s.onerror = () => { loading = undefined; reject(new Error('turnstile load failed')); };
    document.head.appendChild(s);
  });
  return loading;
}

const Turnstile = forwardRef(function Turnstile({ siteKey, onToken }, ref) {
  const el = useRef(null);
  const widget = useRef(null);
  const cb = useRef(onToken);
  cb.current = onToken;

  useImperativeHandle(ref, () => ({
    reset() { cb.current(''); if (widget.current != null) window.turnstile?.reset(widget.current); },
  }), []);

  useEffect(() => {
    let cancelled = false;
    loadScript().then(ts => {
      if (cancelled || !el.current || !ts) return;
      widget.current = ts.render(el.current, {
        sitekey: siteKey,
        appearance: 'interaction-only',
        callback: t => cb.current(t),
        'expired-callback': () => cb.current(''),
        'error-callback': () => cb.current(''),
      });
    }).catch(() => cb.current(''));
    return () => {
      cancelled = true;
      if (widget.current != null) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, [siteKey]);

  return <Box ref={el} sx={{ mb: 1, '&:empty': { display: 'none' } }} />;
});

export default Turnstile;
