import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CheckRounded from '@mui/icons-material/CheckRounded';
import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded';
import TrendingUpRounded from '@mui/icons-material/TrendingUpRounded';
import { Wrap, Tag } from './ui';
import { C } from '../theme';
import { track } from '../analytics';

/* LAUNCH BLOCKER: set VITE_APPLY_ENDPOINT (in .env) to the real form backend or CRM webhook.
   Without it the form validates, then says plainly that nothing was sent. */
const ENDPOINT = (import.meta.env.VITE_APPLY_ENDPOINT || '').trim();

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const phoneOk = v => /^\+?[\d\s()-]{8,20}$/.test(v) && v.replace(/\D/g, '').length >= 8;
const RULES = {
  name: v => v.trim().length >= 2 || 'Enter your name.',
  email: v => { v = v.trim(); if (!v) return 'Enter your email.'; return emailRe.test(v) || 'Enter a valid email, like name@restaurant.com.'; },
  whatsapp: v => !v.trim() || phoneOk(v.trim()) || 'Enter the number with its country code, like +971 50 123 4567, or leave it empty.',
};

const Perk = ({ icon: Icon, title, children }) => (
  <Box component="li" sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
    <Box component="span" sx={{ width: 64, height: 64, borderRadius: '14px', bgcolor: C.forest, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon sx={{ fontSize: 30, color: '#fff' }} /></Box>
    <Box>
      <Box sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '1.25rem', color: C.cream }}>{title}</Box>
      <Box sx={{ color: C.cream, opacity: 0.85 }}>{children}</Box>
    </Box>
  </Box>
);

export default function Apply() {
  const [v, setV] = useState({ name: '', email: '', whatsapp: '', website: '' });
  const [err, setErr] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState(null); // {sev, text}
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const started = useRef(false);
  const refs = useRef({});
  const doneRef = useRef(null);

  const check = (name, val, force) => {
    if (!RULES[name]) return true;
    const r = RULES[name](val);
    if (force || touched[name]) setErr(e => ({ ...e, [name]: r === true ? '' : r }));
    return r === true;
  };
  const field = (name) => ({
    name, value: v[name], fullWidth: true,
    inputRef: el => { refs.current[name] = el; },
    error: !!err[name],
    onChange: e => { const val = e.target.value; setV(s => ({ ...s, [name]: val })); if (touched[name]) check(name, val, true); },
    onBlur: e => { if (e.target.value) { setTouched(t => ({ ...t, [name]: true })); check(name, e.target.value, true); } },
  });

  const submit = async (e) => {
    e.preventDefault();
    setStatus(null);
    if (v.website) return; // honeypot: silently drop bots
    const bad = Object.keys(RULES).filter(k => !check(k, v[k], true));
    setTouched(Object.fromEntries(Object.keys(RULES).map(k => [k, true])));
    if (bad.length) {
      bad.forEach(f => track('form_field_error', { field: f }));
      refs.current[bad[0]]?.focus();
      setStatus({ sev: 'error', text: bad.length === 1 ? 'Please fix the highlighted field.' : `Please fix the ${bad.length} highlighted fields.` });
      return;
    }
    if (!ENDPOINT) {
      console.warn('[Krontab] VITE_APPLY_ENDPOINT is not set. Configure the form backend before launch.');
      setStatus({ sev: 'warning', text: 'Not sent. This form isn\'t connected to an inbox yet, so you have not been added to the waitlist. Sign-ups open at launch.' });
      return;
    }
    const { website, ...data } = v; // eslint-disable-line no-unused-vars
    setSending(true);
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      track('form_submit', { whatsapp: data.whatsapp.trim() ? 'yes' : 'no' });
      setDone(true);
      setTimeout(() => doneRef.current?.focus(), 0);
    } catch {
      setStatus({ sev: 'error', text: 'Something went wrong and your details were not sent. Please try again in a moment.' });
    } finally { setSending(false); }
  };

  const helper = (name, hint) => err[name] || hint || ' ';

  return (
    <Box component="section" id="apply" aria-labelledby="apply-h" sx={{ pb: { xs: 6, md: 10 }, pt: { xs: 2, md: 4 } }}>
      <Box sx={{ position: 'relative', overflow: 'hidden', color: C.cream, borderRadius: { xs: '24px', md: '32px' }, mx: { xs: '8px', md: '16px' }, py: { xs: 7, md: 11 },
        bgcolor: C.ink }}>
        <Wrap sx={{ position: 'relative', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.1fr' }, gap: { xs: 5, md: 8 }, alignItems: 'start' }}>
          <Box>
            <Tag dark>Founding restaurants</Tag>
            <Typography variant="h2" id="apply-h" sx={{ mt: 2.5, color: C.cream }}>
              Run your restaurant, not your roster
            </Typography>

            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 5, display: 'grid', gap: 3.5 }}>
              <Perk icon={ChatBubbleOutlineRounded} title="A direct line to the founder">Questions go straight to the person building Krontab.</Perk>
              <Perk icon={TrendingUpRounded} title="Your requests shape the product">Founding restaurants help decide what we build next.</Perk>
            </Box>
            <Typography sx={{ color: C.cream, opacity: 0.85, fontStyle: 'italic', fontSize: '1.0625rem', mt: 5 }}>Turns roster chaos into a simple weekly routine.</Typography>
          </Box>

          <Box component="form" noValidate onSubmit={submit} onFocus={() => { if (!started.current) { started.current = true; track('form_start'); } }}
            sx={{ bgcolor: C.cream, color: C.ink, borderRadius: '20px', p: { xs: 2.5, md: 3.5 }, position: 'relative', boxShadow: 'none' }}>
            {done ? (
              <Box ref={doneRef} tabIndex={-1} sx={{ textAlign: 'center', py: 4, outline: 'none' }}>
                <Box sx={{ width: 52, height: 52, borderRadius: '50%', bgcolor: C.closed, color: C.ink, display: 'grid', placeItems: 'center', mx: 'auto', mb: 2 }}><CheckRounded /></Box>
                <Typography variant="h3" component="h3">You're on the waitlist</Typography>
                <Typography sx={{ color: C.muted, mt: 1, maxWidth: 420, mx: 'auto' }}>Thank you. We'll email you when a founding spot opens for your restaurant.</Typography>
              </Box>
            ) : (
              <>
                <Typography variant="h3" component="h3">Join the waitlist</Typography>
                <Typography sx={{ color: C.muted, fontSize: '0.875rem', mt: 0.5, mb: 2.5 }}>Limited founding spots. It takes less than a minute.</Typography>
                <Box sx={{ display: 'grid', rowGap: 0.5, mb: 1.5 }}>
                  <TextField label="Your name" autoComplete="name" required {...field('name')} helperText={helper('name')} />
                  <TextField label="Email" type="email" autoComplete="email" required {...field('email')} helperText={helper('email')} />
                  <TextField label="WhatsApp number (optional)" type="tel" autoComplete="tel" {...field('whatsapp')}
                    helperText={helper('whatsapp', 'Include the country code, e.g. +971.')} />
                </Box>
                <Box aria-hidden sx={{ position: 'absolute', insetInlineStart: 0, top: 0, width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' }}>
                  <label htmlFor="f-website">Leave this empty</label>
                  <input id="f-website" name="website" tabIndex={-1} autoComplete="off" value={v.website} onChange={e => setV(s => ({ ...s, website: e.target.value }))} />
                </Box>
                <Box role="status" aria-live="polite">{status && <Alert severity={status.sev} sx={{ mb: 2 }}>{status.text}</Alert>}</Box>
                <Button type="submit" variant="contained" size="large" fullWidth disabled={sending}>{sending ? 'Sending…' : 'Join the waitlist'}</Button>
                <Typography sx={{ fontSize: '0.75rem', color: C.t3, mt: 1.5 }}>
                  We use these details only to contact you about the waitlist. See the <Box component="a" href="#privacy" sx={{ color: C.muted }}>privacy notice</Box>.
                </Typography>
              </>
            )}
          </Box>
        </Wrap>
      </Box>
    </Box>
  );
}
