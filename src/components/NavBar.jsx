import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import MenuRounded from '@mui/icons-material/MenuRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import { C, shadow } from '../theme';

export const NAV = [
  ['#week', 'Your week'],
  ['#features', 'How it helps'],
  ['#app', 'The app'],
  ['#faq', 'FAQ'],
];

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <Box component="header" sx={{ position: 'fixed', top: { xs: 8, md: 11 }, insetInline: 0, zIndex: 1100, px: { xs: '10px', sm: '16px' }, '@media (min-width:1260px)': { px: 0 } }}>
      <Box component="nav" aria-label="Main" sx={{
        maxWidth: 1210, mx: 'auto', height: { xs: 60, md: 64 }, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        pl: '4px', pr: '10px', borderRadius: '16px', border: `1px solid ${C.b2}`,
        bgcolor: 'rgba(247,245,240,.92)', backdropFilter: 'blur(12px)',
        boxShadow: scrolled ? shadow.md : 'none', transition: 'box-shadow .3s, background-color .3s, border-color .3s',
        '@media (prefers-reduced-transparency: reduce)': { bgcolor: C.cream, backdropFilter: 'none' },
      }}>
        <Box component="a" href="#top" aria-label="Krontab, back to top" sx={{ display: 'flex', alignItems: 'center', borderRadius: 1 }}>
          <img src="logo/krontab-lockup-transparent.svg" alt="Krontab" width="150" height="53" style={{ display: 'block', height: 53, width: 150 }} />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, md: 4.5 } }}>
          <Box component="ul" sx={{ display: { xs: 'none', md: 'flex' }, gap: 4.5, listStyle: 'none', m: 0, p: 0 }}>
            {NAV.map(([href, label]) => (
              <li key={href}>
                <Box component="a" href={href} sx={{ color: C.muted, fontSize: '0.9rem', fontWeight: 500, textDecoration: 'none', py: 1, transition: 'color .2s', '&:hover': { color: C.heading } }}>{label}</Box>
              </li>
            ))}
          </Box>
          <Button href="#apply" data-cta="nav" variant="contained" size="small"
            sx={{ minHeight: 44, px: 2, fontSize: '0.875rem' }}>
            Join<Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>&nbsp;the waitlist</Box>
          </Button>
          <IconButton aria-label="Open menu" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(true)}
            sx={{ display: { md: 'none' }, color: C.heading, border: `1px solid ${C.b2}`, borderRadius: '14px', width: 44, height: 44 }}>
            <MenuRounded fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      <Drawer anchor="top" open={open} onClose={() => setOpen(false)} id="mobile-menu"
        slotProps={{ paper: { sx: { bgcolor: C.cream, color: C.heading, px: 2, pt: 1.5, pb: 3 } } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <img src="logo/krontab-lockup-transparent.svg" alt="Krontab" width="150" height="53" style={{ display: 'block', height: 53, width: 150 }} />
          <IconButton aria-label="Close menu" onClick={() => setOpen(false)} sx={{ color: C.heading }}><CloseRounded /></IconButton>
        </Box>
        <List component="nav" aria-label="Mobile">
          {NAV.map(([href, label]) => (
            <ListItemButton key={href} component="a" href={href} onClick={() => setOpen(false)}
              sx={{ borderBottom: `1px solid ${C.b1}`, py: 1.75, fontWeight: 600, fontSize: '1.0625rem' }}>{label}</ListItemButton>
          ))}
        </List>
        <Button href="#apply" data-cta="menu" variant="contained" size="large" fullWidth onClick={() => setOpen(false)} sx={{ mt: 2 }}>
          Join the waitlist
        </Button>
      </Drawer>
    </Box>
  );
}
