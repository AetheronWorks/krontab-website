import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import { C, shadow } from '../theme';

/* Content column: 1210px at desktop, like the reference layout. */
export function Wrap({ children, sx, ...rest }) {
  return (
    <Box sx={{ maxWidth: 1210, mx: 'auto', px: { xs: '18px', sm: '24px' }, '@media (min-width:1260px)': { px: 0 }, ...sx }} {...rest}>
      {children}
    </Box>
  );
}

/* Section eyebrow, as in the brand guide ("01 · WHO WE ARE"): Forest, uppercase, letter-spaced. */
export function Tag({ children, dark = false, sx }) {
  return (
    <Box component="span" sx={{
      display: 'inline-flex', alignItems: 'center', color: dark ? C.sage : C.forest,
      fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', lineHeight: 1.3, ...sx,
    }}>{children}</Box>
  );
}

/* Second line of a headline, in Muted (no gradients: Calm Green palette only). */
export function Accent({ children, block = true }) {
  return <Box component="span" sx={{ display: block ? 'block' : 'inline', color: C.muted }}>{children}</Box>;
}

/* The one Sage highlight allowed per piece, on the key phrase (brand guide, social tile). */
export function Highlight({ children }) {
  return (
    <Box component="span" sx={{ backgroundImage: `linear-gradient(transparent 58%, ${C.sage} 58%, ${C.sage} 96%, transparent 96%)`,
      boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', px: '0.06em' }}>{children}</Box>
  );
}

/* Section header: tag + headline on the left, supporting paragraph beside it. */
export function SectionHead({ tag, line1, line2, aside, dark = false, id, center = false, sx }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: center ? '1fr' : '1.55fr 1fr' }, gap: { xs: 2.5, md: 7 }, alignItems: 'start',
      mb: { xs: 4, md: 7 }, textAlign: center ? 'center' : 'start', justifyItems: center ? 'center' : 'stretch', ...sx }}>
      <Box>
        {tag && <Tag dark={dark}>{tag}</Tag>}
        <Typography variant="h2" component="h2" id={id} sx={{ mt: tag ? 2.5 : 0, color: dark ? C.cream : C.heading, maxWidth: center ? 760 : 'none' }}>
          {line1}
          {line2 && (dark ? <Box component="span" sx={{ display: 'block', color: C.sage }}>{line2}</Box> : <Accent>{line2}</Accent>)}
        </Typography>
      </Box>
      {aside && (
        <Typography sx={{ fontSize: { xs: '1.0625rem', md: '1.125rem' }, lineHeight: 1.65, color: dark ? C.cream : C.muted,
          maxWidth: center ? 640 : 460, pt: { md: '4px' } }}>
          {aside}
        </Typography>
      )}
    </Box>
  );
}

export function Section({ children, tint = false, sx, ...rest }) {
  return <Box component="section" sx={{ py: { xs: 9, md: 13 }, bgcolor: tint ? C.tint : 'transparent', ...sx }} {...rest}>{children}</Box>;
}

/* Status language: text + symbol, never colour alone. */
const STATUS = {
  // Brand: Published/approved = Ink on Closed Green · Swap/warning = Amber on #FCEFD3 · Open shift/gap = Brick on #FDE4E1
  // Approved text on Sage = #176A47. Sent, seen, accepted, approved, confirmed stay separate steps.
  available: { label: 'Available', icon: '●', bg: C.sage, fg: C.approvedText },
  conflict: { label: 'Rule conflict', icon: '✕', bg: C.dangerSubtle, fg: C.brick },
  recommended: { label: 'Recommended', icon: '★', bg: C.sage, fg: C.approvedText },
  sent: { label: 'Sent', bg: '#fff', fg: C.ink, ring: C.b3 },
  seen: { label: 'Seen', bg: C.muted2, fg: C.ink },
  accepted: { label: 'Accepted', bg: C.sage, fg: C.approvedText },
  approved: { label: 'Approved', bg: C.closed, fg: C.ink },
  acknowledged: { label: 'Confirmed', bg: C.sage, fg: C.approvedText },
  ineligible: { label: 'Not eligible', bg: C.muted2, fg: C.muted },
  leave: { label: 'On leave', bg: C.muted2, fg: C.muted },
  warn: { label: '', bg: C.warnSubtle, fg: C.amber },
  sample: { label: 'Example data', bg: C.warnSubtle, fg: C.amber },
  uncovered: { label: 'Open shift', icon: '✕', bg: C.dangerSubtle, fg: C.brick },
  onshift: { label: 'On shift', bg: C.sage, fg: C.approvedText },
};
export function Status({ kind, label, check, sx }) {
  const s = STATUS[kind];
  const text = `${s.icon ? s.icon + ' ' : ''}${label ?? s.label}${check ? ' ✓' : ''}`;
  return <Chip size="small" label={text} sx={{ bgcolor: s.bg, color: s.fg, boxShadow: s.ring ? `inset 0 0 0 1px ${s.ring}` : 'none', ...sx }} />;
}

/* Phone mock. */
export function Phone({ children, sx, ...rest }) {
  return (
    <Box sx={{ width: '100%', maxWidth: 248, border: `7px solid ${C.ink}`, borderRadius: '34px', bgcolor: C.paper, p: '14px 11px 16px', boxShadow: shadow.lg, ...sx }} {...rest}>
      {children}
    </Box>
  );
}
export function PCard({ tone = 'shift', title, children, sx }) {
  const tones = { shift: [C.forest, '#fff'], change: [C.warn, C.warnSubtle], off: [C.b3, C.subtle] };
  const [line, bg] = tones[tone];
  return (
    <Box sx={{ bgcolor: bg, border: `1px solid ${C.b1}`, borderInlineStart: `4px solid ${line}`, borderRadius: '12px', p: '10px', mb: 1, fontSize: '0.75rem', color: C.muted, ...sx }}>
      {title && <Box sx={{ fontWeight: 600, fontSize: '0.8125rem', color: C.ink }}>{title}</Box>}
      {children}
    </Box>
  );
}
export function PBtn({ done, children }) {
  return (
    <Box sx={{ mt: 1, borderRadius: 999, textAlign: 'center', py: '7px', fontWeight: 600, fontSize: '0.75rem',
      bgcolor: done ? C.sage : C.forest, color: done ? C.approvedText : '#fff' }}>{children}</Box>
  );
}

/* "Product window" card. */
export function Win({ title, sub, right, children, sx, ...rest }) {
  return (
    <Box sx={{ bgcolor: '#fff', border: `1px solid ${C.b2}`, borderRadius: '18px', overflow: 'hidden',
      boxShadow: shadow.lg, ...sx }} {...rest}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5, px: 2, py: 1.5, borderBottom: `1px solid ${C.b1}`, bgcolor: C.subtle }}>
        <Box>
          <Box sx={{ fontWeight: 600, fontSize: '0.9375rem', color: C.ink }}>{title}</Box>
          {sub && <Box sx={{ fontSize: '0.75rem', color: C.t3 }}>{sub}</Box>}
        </Box>
        {right}
      </Box>
      {children}
    </Box>
  );
}

export function Avatar({ initials, color }) {
  return <Box aria-hidden sx={{ width: 34, height: 34, borderRadius: '50%', bgcolor: color, color: '#fff', display: 'grid', placeItems: 'center', fontSize: '0.75rem', fontWeight: 600, flex: 'none' }}>{initials}</Box>;
}
