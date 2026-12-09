import { createTheme, alpha } from '@mui/material/styles';

/* Krontab Brand Guide (Dec 2026) — Calm Green palette, used strictly.
   Ink #1B1F27 · Paper #F7F5F0 · Forest #1F7A53 (interactive) · Closed Green #2F9E6E (success fills/icons only, never text or buttons)
   Sage #DDEBE3 (tints, secondary buttons, highlight) · Muted #5B6270 · Amber #8A4B00 on #FCEFD3 · Brick #B42318 on #FDE4E1 · approved text #176A47 */
export const C = {
  // surfaces
  cream: '#F7F5F0',        // Paper — main background
  tint: '#FFFFFF',         // alternating band (white, like the brand's cards)
  tint2: '#FFFFFF',
  paper: '#FBFAF7',        // subtle surface inside cards
  subtle: '#FBFAF7',
  muted2: '#EEEBE5',       // "Off" cells, neutral chips
  // text
  heading: '#1B1F27',      // Midnight Ink
  ink: '#1B1F27',
  body: '#1B1F27',
  muted: '#5B6270',        // Muted
  t3: '#5B6270',
  // brand
  forest: '#1F7A53',       // buttons, links, anything interactive
  forestHover: '#176A47',
  approvedText: '#176A47', // approved text on Sage
  closed: '#2F9E6E',       // Closed Green — fills and icons only
  vivid: '#2F9E6E',
  sage: '#DDEBE3',
  successSubtle: '#DDEBE3',
  mintLine: '#C5DCCF',
  // legacy keys mapped onto the palette (no off-brand hues)
  indigo: '#1F7A53',
  indigoSubtle: '#DDEBE3',
  teal: '#1F7A53',
  // states
  amber: '#8A4B00',
  warn: '#8A4B00',
  warnSubtle: '#FCEFD3',
  warnLine: '#EED9AE',
  brick: '#B42318',
  dangerSubtle: '#FDE4E1',
  dangerLine: '#F3C4BE',
  info: '#1B1F27',
  infoSubtle: '#EEEBE5',
  // lines
  b1: '#ECE9E2',
  b2: '#DFDBD2',
  b3: '#C9C4B9',
  night: '#1B1F27',
  night2: '#1B1F27',
  nightLine: '#DFDBD2',
  new: '#1F7A53',
};

export const shadow = {
  sm: '0 1px 2px rgba(27,31,39,.05)',
  md: '0 1px 2px rgba(27,31,39,.04), 0 8px 24px -10px rgba(27,31,39,.12)',
  lg: '0 2px 6px rgba(27,31,39,.04), 0 24px 56px -20px rgba(27,31,39,.20)',
  btn: 'none',
};

export const display = '"Manrope", "Inter", system-ui, sans-serif';
export const ui = '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif';
export const arabic = '"IBM Plex Sans Arabic", "Noto Sans Arabic", "Segoe UI", Tahoma, sans-serif';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: C.forest, dark: C.forestHover, contrastText: '#fff' },
    secondary: { main: C.sage, contrastText: C.ink },
    success: { main: C.closed, contrastText: C.ink },
    error: { main: C.brick },
    warning: { main: C.amber },
    info: { main: C.ink },
    text: { primary: C.ink, secondary: C.muted },
    background: { default: C.cream, paper: '#fff' },
    divider: C.b2,
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: ui,
    // Type scale: H1 Manrope 800 48/56 · H2 Manrope 700 32/40 · H3 Manrope 700 22/30 · Body Inter 400 16/24
    h1: { textWrap: 'balance', fontFamily: display, fontWeight: 800, fontSize: 'clamp(2.25rem, 4.2vw, 3rem)', lineHeight: 1.1667, letterSpacing: '-0.025em' },
    h2: { textWrap: 'balance', fontFamily: display, fontWeight: 700, fontSize: 'clamp(1.625rem, 2.6vw, 2rem)', lineHeight: 1.25, letterSpacing: '-0.02em' },
    h3: { textWrap: 'balance', fontFamily: display, fontWeight: 700, fontSize: '1.375rem', lineHeight: 1.364, letterSpacing: '-0.01em' },
    h4: { fontFamily: display, fontWeight: 700, fontSize: '1.0625rem', lineHeight: 1.4 },
    body1: { fontSize: '1rem', lineHeight: 1.5 },
    body2: { fontSize: '0.875rem', lineHeight: 1.43 },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: 0 },
    caption: { fontSize: '0.75rem', lineHeight: 1.333, fontWeight: 500 },
    overline: { fontWeight: 600, letterSpacing: '0.12em', fontSize: '0.75rem', lineHeight: 1.333 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { scrollBehavior: 'smooth', overflowX: 'clip' },
        body: { overflowX: 'clip', WebkitFontSmoothing: 'antialiased', color: C.ink, backgroundColor: C.cream },
        '[id]': { scrollMarginTop: '96px' },
        '::selection': { background: C.sage },
        ':focus-visible': { outline: `3px solid ${alpha(C.forest, 0.6)}`, outlineOffset: 3, borderRadius: 6 },
        '@media (prefers-reduced-motion: reduce)': {
          html: { scrollBehavior: 'auto' },
          '*, *::before, *::after': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important' },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        // Primary: Forest, white text (5.29:1). Secondary: Sage, Ink text (13.42:1). Radius 14px.
        root: { borderRadius: 14, minHeight: 44, paddingInline: 18, fontSize: '0.9375rem',
          transition: 'background-color .2s, border-color .2s, transform .15s', '&:active': { transform: 'translateY(1px)' } },
        containedPrimary: { '&:hover': { backgroundColor: C.forestHover } },
        outlined: { border: 0, backgroundColor: C.sage, color: C.ink,
          '&:hover': { border: 0, backgroundColor: '#CFE2D7' }, '&.Mui-disabled': { border: 0, backgroundColor: C.muted2 } },
        sizeLarge: { minHeight: 52, paddingInline: 24, fontSize: '1rem' },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, fontSize: '0.75rem', height: 24, borderRadius: 999 },
        label: { paddingInline: 9 },
      },
    },
    MuiAccordion: {
      defaultProps: { disableGutters: true, elevation: 0 },
      styleOverrides: {
        root: { border: `1px solid ${C.b2}`, borderRadius: '14px !important', marginBottom: 10, background: '#fff',
          '&::before': { display: 'none' }, '&.Mui-expanded': { borderColor: C.b3 } },
      },
    },
    MuiAccordionSummary: {
      styleOverrides: { root: { paddingInline: 20, minHeight: 60 }, content: { fontWeight: 600, fontSize: '1rem', margin: '16px 0', color: C.ink } },
    },
    MuiAccordionDetails: { styleOverrides: { root: { paddingInline: 20, paddingTop: 0, color: C.muted } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 14, background: '#fff',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: C.b3 },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: C.muted } },
      },
    },
    MuiFormLabel: { styleOverrides: { root: { color: C.muted } } },
    MuiFormHelperText: { styleOverrides: { root: { marginInline: 2, color: C.muted } } },
    MuiTab: { styleOverrides: { root: { textTransform: 'none' } } },
    MuiPaper: { styleOverrides: { outlined: { borderColor: C.b2 } } },
    MuiCard: { styleOverrides: { root: { borderRadius: 16 } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 14 } } },
  },
});

export default theme;
export { alpha };
