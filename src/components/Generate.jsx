import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Slider from '@mui/material/Slider';
import IconButton from '@mui/material/IconButton';
import PlayArrowRounded from '@mui/icons-material/PlayArrowRounded';
import PauseRounded from '@mui/icons-material/PauseRounded';
import ReplayRounded from '@mui/icons-material/ReplayRounded';
import CheckRounded from '@mui/icons-material/CheckRounded';
import PriorityHighRounded from '@mui/icons-material/PriorityHighRounded';
import SwapHorizRounded from '@mui/icons-material/SwapHorizRounded';
import { Wrap, SectionHead, Section, Status } from './ui';
import { C, shadow, display } from '../theme';
import { track, prefersReducedMotion } from '../analytics';

/* "Roster generation" film: a week drafted from availability, leave and demand,
   rule-checked, one gap fixed, then published. Every frame is a pure function of t.
   Same sample team as the hero; Thursday here matches the hero's Thursday. */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const NEED = [4, 5, 4, 4, 5, 4, 4];
// m = 07–15, d = 11–19, e = 15–23, off, na = unavailable, lv = leave, gap = open slot later filled
const PEOPLE = [
  ['Joseph M.', 'Grill', ['m', 'na', 'e', 'd', 'd', 'off', 'm']],
  ['Arjun P.', 'Grill', ['e', 'e', 'd', 'off', 'd', 'e', 'off']],
  ['Priya K.', 'Cold', ['na', 'd', 'd', 'e', 'off', 'e', 'd']],
  ['Hassan T.', 'Pastry', ['d', 'd', 'off', 'm', 'e', 'e', 'off']],
  ['Grace S.', 'Floor', ['m', 'm', 'lv', 'lv', 'm', 'gap', 'e']],
  ['Ali R.', 'Floor', ['off', 'e', 'e', 'e', 'd', 'off', 'e']],
];
const SHIFT = {
  m: { label: '07–15', short: '07', bg: C.sage, fg: C.ink },
  d: { label: '11–19', short: '11', bg: C.sage, fg: C.ink },
  e: { label: '15–23', short: '15', bg: C.sage, fg: C.ink },
  off: { label: 'off', bg: C.muted2, fg: C.t3 },
  na: { label: 'n/a', bg: C.paper, fg: C.t3, hatch: true },
  lv: { label: 'Leave', bg: C.warnSubtle, fg: C.amber },
  sick: { label: 'Sick', bg: C.dangerSubtle, fg: C.brick, bar: C.brick },
  gap: { label: 'Open', bg: C.dangerSubtle, fg: C.brick, bar: C.brick },
};
const WORK = new Set(['m', 'd', 'e']);

const T = { wa: 9.9, msg: [10.4, 11.1, 11.8], reply: 12.9, seen: 13.2, avail: 0.25, gen: 1.0, col: 0.42, row: 0.05, scan: 4.2, scanEnd: 5.9, checks: [4.5, 4.95, 5.4, 5.85], fill: 6.6, fixed: 6.9, kpi: 7.3, press: 8.8, published: 9.0, sent: 9.4 };
/* After publishing, the same week lives on (brochure pp. 5, 6 and 9): a sick call at night, a swap, a leave request. */
const S = {
  sick: 15.2, sickMsg: 15.6, cand: [16.5, 16.8, 17.1], pick: 18.0, ask: 18.3, press: 19.0, asked: 19.2, steps: [19.5, 20.1, 20.7], cover: 20.8, sickDone: 21.4,
  swap: 24.0, swapCard: 24.4, swapNote: 24.9, swapChecks: [25.6, 26.1, 26.6], swapBtn: 27.1, swapPress: 27.8, swapOk: 28.0, swapFlip: 28.1, swapTold: 28.9,
  leave: 32.0, leaveCard: 32.4, leaveIf: 33.2, leaveWho: 33.9, leaveNote: 34.4, leaveBtn: 34.8, leavePress: 35.6, leaveOk: 35.8, leaveSteps: [36.3, 36.9, 37.6], leaveAcc: 37.6,
  end: 42,
};
const PHASES = [[0, 'Draft'], [4.2, 'Rules'], [8.8, 'Publish'], [S.sick, 'Sick call'], [S.swap, 'Swap'], [S.leave, 'Leave']];
const prog = (t, t0, d) => Math.max(0, Math.min(1, (t - t0) / d));
const ease = p => 1 - Math.pow(1 - p, 3);
const cellAt = (r, c, k) => (k === 'na' || k === 'lv') ? T.avail + (r + c) * 0.04 : T.gen + c * T.col + r * T.row;
const rise = (t, at) => { const p = ease(prog(t, at, 0.35)); return { opacity: p, y: (1 - p) * 8 }; };
const appear = (t, at) => { const { opacity, y } = rise(t, at); return { opacity, transform: `translateY(${y}px)` }; };

/* What a cell shows at time t, after the week's later events. */
function eff(r, c, t) {
  const base = PEOPLE[r][2][c];
  let k = base === 'gap' ? (t >= T.fill ? 'e' : 'gap') : base, ring = null, flip = 1;
  if (base === 'gap' && t >= T.fill && t < T.press) ring = C.closed;
  if (r === 1 && c === 4 && t >= S.sickMsg) k = 'sick';                      // Arjun, Fri
  if (r === 2 && c === 4 && t >= S.cover) { k = 'd'; if (t < S.cover + 2.5) ring = C.closed; } // Priya covers
  if ((r === 4 || r === 5) && c === 1) {                                       // Grace ⇄ Ali, Tue
    if (t >= S.swapCard && t < S.swapFlip + 2.5) ring = t >= S.swapOk ? C.closed : C.ink;
    const p = prog(t, S.swapFlip, 0.5);
    if (p > 0 && p < 1) flip = Math.max(0.05, Math.abs(1 - 2 * p));
    if (p >= 0.5) k = r === 4 ? 'e' : 'm';
  }
  if (r === 3 && c === 5) { if (t >= S.leaveOk) k = 'lv'; else if (t >= S.leaveCard) ring = C.amber; } // Hassan, Sat
  if (r === 0 && c === 5 && t >= S.leaveAcc) { k = 'e'; if (t < S.leaveAcc + 2.5) ring = C.closed; }  // Joseph covers
  return { base, k, ring, flip };
}

function phase(t) {
  if (t >= S.leave) {
    if (t < S.leaveOk) return ['Leave request · Hassan, Sat', 'info'];
    if (t < S.leaveAcc) return ['Leave approved · asking Joseph', 'warn'];
    return ['Sat covered by Joseph · v4', 'ok'];
  }
  if (t >= S.swap) {
    if (t < S.swapChecks[0]) return ['Swap request · Grace ⇄ Ali, Tue', 'info'];
    if (t < S.swapOk) return ['Checking both schedules', 'warn'];
    return ['Swap approved · v3', 'ok'];
  }
  if (t >= S.sick) {
    if (t < S.cand[0]) return ['Thu 23:10 · Arjun is sick for Fri', 'bad'];
    if (t < S.cover) return ['Finding cover', 'warn'];
    return ['Fri covered by Priya · v2', 'ok'];
  }
  if (t < T.gen) return ['Reading availability & leave', 'info'];
  if (t < T.scan) return ['Generating draft…', 'info'];
  if (t < T.fill) return ['Checking rules', 'warn'];
  if (t < T.press) return ['Ready for review', 'ok'];
  if (t < T.wa) return ['Published · v1', 'ok'];
  return ['Published · sent to staff', 'ok'];
}
const TONE = { info: [C.infoSubtle, C.info], warn: [C.warnSubtle, C.amber], ok: [C.sage, C.approvedText], bad: [C.dangerSubtle, C.brick] };

function Cell({ t, r, c }) {
  const { base, k, ring, flip } = eff(r, c, t);
  const p = ease(prog(t, cellAt(r, c, base === 'gap' ? 'e' : base), 0.35));
  const box = { height: { xs: 28, sm: 32 }, borderRadius: { xs: '6px', sm: '8px' }, display: 'grid', placeItems: 'center', fontSize: { xs: '0.6875rem', sm: '0.75rem' }, fontWeight: 600, letterSpacing: { xs: '-0.01em', sm: 0 },
    fontVariantNumeric: 'tabular-nums', transition: 'background-color .35s, box-shadow .35s, color .35s' };
  if (p === 0) return <Box sx={{ ...box, border: `1px dashed ${C.b2}`, bgcolor: '#fff' }} />;
  const s = SHIFT[k];
  const shadows = [s.bar && `inset 0 -3px 0 ${s.bar}`, ring && `0 0 0 2px ${ring}`].filter(Boolean);
  return (
    <Box sx={{ ...box, bgcolor: s.bg, color: s.fg, opacity: p, transform: `scale(${0.85 + 0.15 * p}) scaleY(${flip})`,
      backgroundImage: s.hatch ? `repeating-linear-gradient(135deg, transparent 0 6px, ${C.b2} 6px 7px)` : 'none',
      boxShadow: shadows.length ? shadows.join(', ') : 'none' }}>
      {/* phones show the start hour only; every shift is 8 h (legend under the grid) */}
      <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>{s.short ?? s.label}</Box>
      <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{s.label}</Box>
    </Box>
  );
}

/* Side panels for the later chapters. */
const Over = ({ children }) => <Typography variant="overline" sx={{ color: C.t3, lineHeight: 1.6 }}>{children}</Typography>;
const Note = ({ t, at, children }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: '0.75rem', color: C.muted, ...appear(t, at) }}>
    <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: C.closed, flex: 'none' }} />{children}
  </Box>
);
function Act({ t, show, press, done, children, doneLabel }) {
  const { opacity, y } = rise(t, show), d = t >= done;
  return (
    <Box sx={{ textAlign: 'center', borderRadius: '14px', py: 1.1, fontWeight: 600, fontSize: '0.875rem', bgcolor: d ? C.closed : C.forest, color: d ? C.ink : '#fff',
      opacity, transform: `translateY(${y}px) scale(${t >= press && !d ? 0.96 : 1})`, transition: 'background-color .2s, color .2s' }}>{d ? doneLabel : children}</Box>
  );
}
function Steps({ t, show, items, column }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: column ? 'column' : 'row', justifyContent: 'space-between', gap: column ? 0.75 : 1, whiteSpace: 'nowrap', ...appear(t, show) }}>
      {items.map(([l, at]) => {
        const d = t >= at;
        return (
          <Box key={l} sx={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.6875rem', fontWeight: 600, color: d ? C.approvedText : C.t3, transition: 'color .3s' }}>
            <Box sx={{ width: 15, height: 15, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: d ? C.closed : C.muted2, transition: 'background-color .3s' }}>
              <CheckRounded sx={{ fontSize: 11, color: C.ink, opacity: d ? 1 : 0 }} />
            </Box>{l}
          </Box>
        );
      })}
    </Box>
  );
}
const Pill = ({ bg, fg, children }) => <Box component="span" sx={{ display: 'inline-block', bgcolor: bg, color: fg, fontWeight: 600, fontSize: '0.75rem', borderRadius: 999, px: 1.25, py: '3px' }}>{children}</Box>;
const Line = ({ t, at, lit, name, why, right }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, bgcolor: '#fff', borderRadius: '10px', p: '7px 10px', boxShadow: `inset 0 0 0 ${lit ? 2 : 1}px ${lit ? C.closed : C.b2}`, transition: 'box-shadow .3s', ...appear(t, at) }}>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Box sx={{ fontSize: '0.8125rem', fontWeight: 600, color: C.heading }}>{name}</Box>
      <Box sx={{ fontSize: '0.6875rem', color: C.t3 }}>{why}</Box>
    </Box>
    {right}
  </Box>
);

const CANDS = [['Priya K.', 94, 'Off Fri · trained on Grill · rested'], ['Grace S.', 41, 'On 07–15 · would work 12 h'], ['Hassan T.', 18, 'On 15–23 · overlaps']];
function SickPane({ t }) {
  return (<>
    <Over>Sick call · Thu 23:10</Over>
    <Box sx={appear(t, S.sickMsg)}><Pill bg={C.dangerSubtle} fg={C.brick}>Arjun P. · sick for Fri 11–19</Pill></Box>
    <Box sx={{ fontSize: '0.8125rem', fontWeight: 600, color: C.heading, ...appear(t, S.cand[0]) }}>Best people to ask</Box>
    {CANDS.map(([n, pct, why], i) => {
      const lit = i === 0 && t >= S.pick;
      return <Line key={n} t={t} at={S.cand[i]} lit={lit} name={n} why={why}
        right={<Box sx={{ fontWeight: 700, fontSize: '0.8125rem', color: lit ? C.approvedText : C.t3, fontVariantNumeric: 'tabular-nums' }}>{Math.round(pct * ease(prog(t, S.cand[i] + 0.2, 0.8)))}%</Box>} />;
    })}
    <Act t={t} show={S.ask} press={S.press} done={S.asked} doneLabel="Asked Priya ✓">Ask Priya</Act>
    <Steps t={t} show={S.asked} items={[['Sent', S.steps[0]], ['Seen', S.steps[1]], ['Accepted', S.steps[2]]]} />
    <Note t={t} at={S.sickDone}>Fri is covered. Your phone goes quiet.</Note>
  </>);
}
function SwapPane({ t }) {
  const who = (n, s) => <Box><Box sx={{ fontWeight: 700, fontSize: '0.8125rem', color: C.heading }}>{n}</Box><Box sx={{ fontSize: '0.75rem', color: C.t3, fontVariantNumeric: 'tabular-nums' }}>{s}</Box></Box>;
  return (<>
    <Over>Shift swap · Tue 9 Feb</Over>
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', textAlign: 'center', bgcolor: '#fff', borderRadius: '12px', p: 1.25, boxShadow: `inset 0 0 0 1px ${C.b2}`, ...appear(t, S.swapCard) }}>
      {who('Grace S.', '07–15')}
      <SwapHorizRounded sx={{ color: C.heading, transform: `rotate(${180 * ease(prog(t, S.swapCard + 0.3, 0.8))}deg)` }} />
      {who('Ali R.', '15–23')}
    </Box>
    <Box sx={{ fontSize: '0.8125rem', color: C.body, ...appear(t, S.swapNote) }}>Grace asked Ali in the app. Ali said yes.</Box>
    <Box sx={{ fontSize: '0.8125rem', fontWeight: 600, color: C.heading, ...appear(t, S.swapChecks[0] - 0.3) }}>Krontab checks both new schedules</Box>
    <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1, ...appear(t, S.swapChecks[0] - 0.3) }}>
      <Check on={t >= S.swapChecks[0]}>Same station · Floor</Check>
      <Check on={t >= S.swapChecks[1]}>Rest between shifts</Check>
      <Check on={t >= S.swapChecks[2]}>Within 48 h a week</Check>
    </Box>
    <Box sx={{ mt: 'auto', display: 'grid', gap: 1.25 }}>
      <Act t={t} show={S.swapBtn} press={S.swapPress} done={S.swapOk} doneLabel="Swap approved ✓">Approve swap</Act>
      <Note t={t} at={S.swapTold}>Grace and Ali are told. No swap chats.</Note>
    </Box>
  </>);
}
function LeavePane({ t }) {
  const short = t >= S.leaveIf;
  return (<>
    <Over>Leave request</Over>
    <Line t={t} at={S.leaveCard} name="Hassan T." why="Asked in the app" right={<Pill bg={C.warnSubtle} fg={C.amber}>Sat 13 Feb</Pill>} />
    <Box sx={{ bgcolor: C.dangerSubtle, borderRadius: '10px', p: '8px 10px', ...appear(t, S.leaveIf) }}>
      <Box sx={{ fontSize: '0.75rem', fontWeight: 600, color: C.brick }}>If approved, Sat is 3 of 4</Box>
      <Box sx={{ mt: '6px', height: 4, borderRadius: 2, bgcolor: '#fff', overflow: 'hidden' }}>
        <Box sx={{ height: '100%', width: short ? '75%' : '100%', bgcolor: C.brick, transition: 'width .5s' }} />
      </Box>
    </Box>
    <Line t={t} at={S.leaveWho} lit={t >= S.leaveWho + 0.5} name="Joseph M. can cover" why="Off Sat · rested · no overtime"
      right={<CheckRounded sx={{ fontSize: 18, color: C.approvedText }} />} />
    <Box sx={{ fontSize: '0.75rem', color: C.muted, ...appear(t, S.leaveNote) }}>You always make the final call.</Box>
    <Box sx={{ mt: 'auto', display: 'grid', gap: 1.25 }}>
      <Act t={t} show={S.leaveBtn} press={S.leavePress} done={S.leaveOk} doneLabel="Leave approved ✓">Approve leave</Act>
      <Steps column t={t} show={S.leaveOk} items={[['Hassan told', S.leaveSteps[0]], ['Joseph asked to cover', S.leaveSteps[1]], ['Joseph accepted', S.leaveSteps[2]]]} />
    </Box>
  </>);
}
const win = (t, a, b) => Math.min(a == null ? 1 : ease(prog(t, a, 0.5)), b == null ? 1 : 1 - ease(prog(t, b - 0.5, 0.5)));
const Pane = ({ v, children }) => (
  <Box aria-hidden sx={{ position: 'absolute', inset: 0, p: { xs: 2, md: 2.5 }, display: 'flex', flexDirection: 'column', gap: 1.5,
    opacity: v, transform: `translateX(${(1 - v) * 24}px)`, visibility: v <= 0 ? 'hidden' : 'visible' }}>{children}</Box>
);

function Check({ on, bad, children }) {
  return (
    <Box component="li" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: '0.8125rem', color: on ? (bad ? C.brick : C.heading) : C.t3,
      opacity: on ? 1 : 0.55, transition: 'color .3s, opacity .3s' }}>
      <Box component="span" sx={{ width: 18, height: 18, borderRadius: '50%', flex: 'none', display: 'grid', placeItems: 'center',
        bgcolor: on ? (bad ? C.brick : C.closed) : C.muted2, color: '#fff', transition: 'background-color .3s' }}>
        {on && (bad ? <PriorityHighRounded sx={{ fontSize: 12 }} /> : <CheckRounded sx={{ fontSize: 12 }} />)}
      </Box>
      {children}
    </Box>
  );
}


/* Final scene: the published week arrives on the staff member's phone.
   Generic chat mock (no WhatsApp branding). WhatsApp delivery is PLANNED, so it is labelled that way. */
const GRACE_WEEK = [['Mon', '07–15'], ['Tue', '07–15'], ['Wed', 'Leave'], ['Thu', 'Leave'], ['Fri', '07–15'], ['Sat', '15–23', true], ['Sun', '15–23']];
function Bubble({ show, out, children, sx }) {
  return (
    <Box sx={{ alignSelf: out ? 'flex-end' : 'flex-start', maxWidth: '88%', bgcolor: out ? C.sage : '#fff', color: C.heading,
      borderRadius: out ? '12px 12px 4px 12px' : '12px 12px 12px 4px', boxShadow: '0 1px 1px rgba(27,31,39,.08)', p: '7px 9px', fontSize: '0.75rem', lineHeight: 1.4,
      opacity: show, transform: `translateY(${(1 - show) * 10}px)`, transition: 'none', ...sx }}>{children}</Box>
  );
}
function ChatPhone({ t }) {
  const m = T.msg.map(a => ease(prog(t, a, 0.4)));
  const rep = ease(prog(t, T.reply, 0.4));
  const read = t >= T.reply - 0.5;
  const seenN = Math.round(6 * ease(prog(t, T.seen, 1.2)));
  const confN = Math.round(5 * ease(prog(t, T.seen + 0.3, 1.2)));
  const ticks = <Box component="span" sx={{ color: read ? C.approvedText : C.t3, fontSize: '0.6875rem', ml: 0.5, transition: 'color .3s' }}>✓✓</Box>;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.25, height: '100%' }}>
      <Box component="span" sx={{ fontSize: '0.6875rem', fontWeight: 600, color: C.amber, bgcolor: C.warnSubtle, border: `1px solid ${C.warnLine}`, borderRadius: 999, px: 1, py: '3px', textAlign: 'center' }}>
        WhatsApp alerts · planned
      </Box>
      <Box sx={{ width: '100%', maxWidth: 250, border: `6px solid ${C.ink}`, borderRadius: '30px', overflow: 'hidden', bgcolor: C.cream, boxShadow: shadow.lg, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.25, py: 1, bgcolor: C.ink, color: C.cream }}>
          <img src="logo/krontab-mark-reversed.svg" alt="" width="32" height="32" style={{ display: 'block', flex: 'none' }} />
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ fontSize: '0.75rem', fontWeight: 700, lineHeight: 1.2 }}>Krontab · Al Barsha</Box>
            <Box sx={{ fontSize: '0.6875rem', opacity: 0.85 }}>Roster updates</Box>
          </Box>
        </Box>
        <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 0.75, p: 1, justifyContent: 'flex-end', '& > *': { flex: 'none' } }}>
          <Bubble show={m[0]}>Hi Grace, your week of 8 Feb is published.</Bubble>
          <Bubble show={m[1]} sx={{ p: '6px', width: '88%' }}>
            {GRACE_WEEK.map(([d, s, isNew]) => (
              <Box key={d} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: '4px', py: '1px', borderRadius: '4px', fontSize: '0.6875rem',
                bgcolor: isNew ? C.sage : 'transparent', fontVariantNumeric: 'tabular-nums' }}>
                <Box component="span" sx={{ color: C.t3 }}>{d}</Box>
                <Box component="span" sx={{ fontWeight: 600, color: s === 'Leave' ? C.amber : C.heading }}>{s}{isNew ? ' · new' : ''}</Box>
              </Box>
            ))}
          </Bubble>
          <Bubble show={m[2]} sx={{ p: 0, overflow: 'hidden', width: '88%' }}>
            <Box sx={{ p: '7px 9px' }}>Please confirm you've seen your week.</Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: `1px solid ${C.b1}`, textAlign: 'center', fontWeight: 600, color: C.approvedText }}>
              <Box sx={{ py: '6px', borderRight: `1px solid ${C.b1}` }}>View week</Box>
              <Box sx={{ py: '6px', bgcolor: t >= T.reply - 0.25 && t < T.reply + 0.2 ? C.sage : 'transparent', transition: 'background-color .2s' }}>Confirm</Box>
            </Box>
          </Bubble>
          <Bubble show={rep} out>Confirm ✓{ticks}</Bubble>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', justifyContent: 'center', opacity: prog(t, T.seen, 0.3) }}>
        <Status kind="seen" label={`Seen ${seenN}/6`} />
        <Status kind="accepted" label={`Confirmed ${confN}/6`} />
      </Box>
    </Box>
  );
}

function Kpi({ value, label, live }) {
  return (
    <Box sx={{ border: `1px solid ${C.b2}`, borderRadius: '12px', p: '10px 12px', bgcolor: '#fff' }}>
      <Box sx={{ fontFamily: display, fontWeight: 700, fontSize: '1.375rem', lineHeight: 1.1, color: live ? C.heading : C.b3, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>{value}</Box>
      <Box sx={{ fontSize: '0.75rem', color: C.t3, mt: 0.25 }}>{label}</Box>
    </Box>
  );
}

export default function Generate() {
  const q = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);
  const frozen = q.get('gt') !== null;
  const reduce = prefersReducedMotion();
  const [t, setT] = useState(() => frozen ? Math.min(+q.get('gt') || 0, S.end) : reduce ? S.end : 0);
  const [playing, setPlaying] = useState(false);
  const started = useRef(false), seen = useRef(false), userPaused = useRef(false), last = useRef(0);
  const box = useRef(null);

  const play = (trigger) => {
    if (!started.current) { started.current = true; track('generate_demo_start', { trigger }); }
    setT(v => (v >= S.end - 0.01 ? 0 : v)); setPlaying(true);
  };

  useEffect(() => {
    if (!playing) return undefined;
    let raf; last.current = performance.now();
    const frame = now => {
      const dt = Math.min((now - last.current) / 1000, 0.1); last.current = now;
      setT(v => { const nv = v + dt; return nv >= S.end ? 0 : nv; }); // loops while on screen
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // Plays when on screen, pauses off screen and in a hidden tab. The pause button always wins.
  useEffect(() => {
    if (reduce || frozen || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([en]) => {
      seen.current = en.isIntersecting;
      if (en.isIntersecting && !userPaused.current && !document.hidden) play('autoplay');
      else if (!en.isIntersecting) setPlaying(false);
    }, { threshold: 0.35 });
    io.observe(box.current);
    return () => io.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ended = !playing && t >= S.end - 0.01;
  const [ph, tone] = phase(t);

  // live coverage per day
  const cov = DAYS.map((_, c) => PEOPLE.reduce((n, _p, r) => {
    const { base, k } = eff(r, c, t);
    return n + (WORK.has(k) && t >= cellAt(r, c, base === 'gap' ? 'e' : base) ? 1 : 0);
  }, 0));
  const covered = cov.reduce((a, b) => a + b, 0), need = NEED.reduce((a, b) => a + b, 0);
  const draftDone = t >= T.gen + 6 * T.col + 6 * T.row + 0.35;
  const k = ease(prog(t, T.kpi, 1));
  const hours = covered * 8;
  const scanX = prog(t, T.scan, T.scanEnd - T.scan);
  const scanning = t >= T.scan && t < T.scanEnd;
  const published = t >= T.published;

  return (
    <Section id="generate" aria-labelledby="gen-h" sx={{ pt: { xs: 4, md: 5 }, backgroundImage: 'radial-gradient(45% 40% at 50% 62%, rgba(221,235,227,.7) 0%, rgba(221,235,227,0) 70%)' }}>
      <Wrap>
        <SectionHead id="gen-h"
          line1="Krontab suggests next week's roster. You check and approve." sx={{ mb: { xs: 3, md: 4 } }} />

        <Box ref={box} sx={{ bgcolor: '#fff', border: `1px solid ${C.b2}`, borderRadius: '22px', boxShadow: shadow.lg, overflow: 'hidden' }}>
          {/* window bar */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap', px: { xs: 2, md: 3 }, py: 1.75, borderBottom: `1px solid ${C.b1}`, bgcolor: C.paper }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box>
                <Box sx={{ fontFamily: display, fontWeight: 700, color: C.heading, fontSize: '1rem' }}>Roster · Al Barsha branch</Box>
                <Box sx={{ fontSize: '0.75rem', color: C.t3 }}>Week of Mon 8 Feb · kitchen &amp; floor · 6 people · Example data</Box>
              </Box>
            </Box>
            <Box role="status" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 1.25, py: '5px', borderRadius: 999, fontSize: '0.8125rem', fontWeight: 600,
              bgcolor: TONE[tone][0], color: TONE[tone][1], transition: 'background-color .3s, color .3s' }}>
              <Box component="span" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'currentColor',
                animation: playing && !published ? 'kpulse 1.2s ease-in-out infinite' : 'none',
                '@keyframes kpulse': { '50%': { opacity: 0.3 } } }} />{ph}
            </Box>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 300px' } }}>
            {/* roster grid */}
            <Box sx={{ overflowX: 'auto', p: { xs: 1.25, sm: 2, md: 3 }, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', '&:focus-visible': { outlineOffset: -3 } }}>
              <Box role="img"
                aria-label="Sample week for six people. Krontab drafts every shift from availability and leave, checks training, rest and weekly hours, finds Saturday 15:00 to 23:00 uncovered, fills it with Grace, and publishes the roster. Each person gets their own week as a message (WhatsApp delivery is planned) and confirms it. Then the week goes on: on Thursday night Arjun calls in sick for Friday, Krontab suggests Priya, who is off, rested and trained on grill, and she accepts. Grace and Ali swap their Tuesday shifts after Krontab checks both schedules and the manager approves. Hassan asks for Saturday off, Krontab shows Joseph can cover, the manager approves and Joseph accepts."
                sx={{ position: 'relative', minWidth: { xs: 0, md: 640 }, '--nc': { xs: '54px', sm: '96px', md: '108px' } }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'var(--nc) repeat(7, minmax(0, 1fr))', gap: { xs: '3px', sm: '6px' }, alignItems: 'center' }}>
                  <span />
                  {DAYS.map(d => <Box key={d} sx={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: C.t3, pb: 0.5 }}>{d}</Box>)}
                  {PEOPLE.map(([name, role, week], r) => (
                    <Box key={name} sx={{ display: 'contents' }}>
                      <Box sx={{ minWidth: 0, pr: 1 }}>
                        <Box sx={{ fontSize: { xs: '0.75rem', sm: '0.8125rem' }, fontWeight: 600, color: C.heading, whiteSpace: 'nowrap' }}>
                          <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>{name.split(' ')[0]}</Box>
                          <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{name}</Box>
                        </Box>
                        <Box sx={{ fontSize: '0.6875rem', color: C.t3 }}>{role}</Box>
                      </Box>
                      {week.map((_k, c) => <Cell key={c} t={t} r={r} c={c} />)}
                    </Box>
                  ))}
                  {/* coverage row */}
                  <Box sx={{ fontSize: '0.6875rem', color: C.t3, pt: 1 }}>Covered</Box>
                  {DAYS.map((d, c) => {
                    const short = draftDone && cov[c] < NEED[c];
                    return (
                      <Box key={d} sx={{ pt: 1, textAlign: 'center' }}>
                        <Box sx={{ fontSize: '0.6875rem', fontWeight: 600, color: short ? C.brick : C.muted, fontVariantNumeric: 'tabular-nums' }}>{cov[c]}/{NEED[c]}</Box>
                        <Box sx={{ mt: '4px', height: 4, borderRadius: 2, bgcolor: C.muted2, overflow: 'hidden' }}>
                          <Box sx={{ height: '100%', width: `${(cov[c] / NEED[c]) * 100}%`, bgcolor: short ? C.brick : C.closed, transition: 'width .3s, background-color .3s' }} />
                        </Box>
                      </Box>
                    );
                  })}
                </Box>

                {/* rule scan sweep */}
                <Box aria-hidden sx={{ position: 'absolute', top: 0, bottom: 0, left: `calc(var(--nc) + (100% - var(--nc)) * ${scanX})`, width: 56, ml: '-56px',
                  background: `linear-gradient(90deg, transparent, ${C.closed}26)`, borderRight: `2px solid ${C.closed}`,
                  opacity: scanning ? 1 : 0, transition: 'opacity .3s', pointerEvents: 'none' }} />
              </Box>
              <Typography sx={{ display: { xs: 'block', sm: 'none' }, mt: 1.25, fontSize: '0.75rem', color: C.t3 }}>Shifts start at 07, 11 or 15 and last 8 hours.</Typography>
            </Box>

            {/* side panels: one per chapter */}
            <Box sx={{ position: 'relative', borderTop: { xs: `1px solid ${C.b1}`, lg: 0 }, borderLeft: { lg: `1px solid ${C.b1}` }, bgcolor: C.paper, minHeight: { xs: 460, lg: 520 }, overflow: 'hidden' }}>
              <Pane v={win(t, null, T.wa + 0.5)}>
                <Box>
                  <Typography variant="overline" sx={{ color: C.t3 }}>Rule checks</Typography>
                  <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 1, display: 'grid', gap: 1 }}>
                    <Check on={t >= T.checks[0]}>Trained for every station</Check>
                    <Check on={t >= T.checks[1]}>Rest between shifts</Check>
                    <Check on={t >= T.checks[2]}>Within 48 h a week</Check>
                    <Check on={t >= T.checks[3]} bad={t < T.fixed}>{t >= T.fixed ? 'Sat gap filled · Grace' : 'Sat 15–23 uncovered'}</Check>
                  </Box>
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                  <Kpi live value={`${Math.round((covered / need) * 100)}%`} label="coverage" />
                  <Kpi live={k > 0} value={k > 0 ? '0 h' : '-'} label="overtime" />
                  <Kpi live={k > 0} value={k > 0 ? Math.round(hours * k) : '-'} label="hours planned" />
                  <Kpi live={t >= T.sent} value={t >= T.sent ? Math.round(6 * ease(prog(t, T.sent, 0.6))) : '-'} label="people notified" />
                </Box>
                <Box sx={{ mt: 'auto', textAlign: 'center', borderRadius: '14px', py: 1.4, fontWeight: 600, fontSize: '0.9375rem',
                  bgcolor: published ? C.closed : C.forest, color: published ? C.ink : '#fff',
                  border: `1px solid ${published ? C.closed : C.forest}`, boxShadow: published ? 'none' : shadow.btn,
                  opacity: t >= T.kpi ? 1 : 0.45, transform: t >= T.press && t < T.published ? 'scale(.96)' : 'none', transition: 'all .2s' }}>
                  {published ? 'Published · v1 ✓' : 'Publish v1'}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: '0.75rem', color: C.muted, mt: -0.5, opacity: prog(t, T.sent, 0.4) }}>
                  <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: C.closed }} />Each person sees only their own week
                </Box>
              </Pane>
              <Pane v={win(t, T.wa, S.sick)}><ChatPhone t={t} /></Pane>
              <Pane v={win(t, S.sick, S.swap)}><SickPane t={t} /></Pane>
              <Pane v={win(t, S.swap, S.leave)}><SwapPane t={t} /></Pane>
              <Pane v={win(t, S.leave, null)}><LeavePane t={t} /></Pane>
            </Box>
          </Box>

          {/* player */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: { xs: 1.5, md: 3 }, pt: 1.5, pb: 2.25, borderTop: `1px solid ${C.b1}` }}>
            <IconButton aria-label={playing ? 'Pause animation' : ended ? 'Replay animation' : 'Play animation'}
              onClick={() => { if (playing) { userPaused.current = true; setPlaying(false); } else { userPaused.current = false; play('user'); } }}
              sx={{ bgcolor: C.forest, color: '#fff', width: 44, height: 44, boxShadow: shadow.btn, '&:hover': { bgcolor: C.forestHover } }}>
              {playing ? <PauseRounded fontSize="small" /> : ended ? <ReplayRounded fontSize="small" /> : <PlayArrowRounded fontSize="small" />}
            </IconButton>
            <Box sx={{ flex: 1, minWidth: 0, px: 1 }}>
              <Slider value={t} min={0} max={S.end} step={0.1} aria-label="Animation position" getAriaValueText={() => ph}
                marks={PHASES.map(([v, l], i) => ({ value: v, label: <Box component="span" sx={{ display: { xs: [0, 3, 5].includes(i) ? 'inline' : 'none', md: 'inline' } }}>{l}</Box> }))}
                onChange={(_, v) => { setPlaying(false); userPaused.current = true; setT(v); if (!started.current) { started.current = true; track('generate_demo_start', { trigger: 'scrub' }); } }}
                sx={{ color: C.forest, height: 4, py: 1.5, '& .MuiSlider-thumb': { width: 16, height: 16, bgcolor: '#fff', boxShadow: `0 0 0 1px ${C.b2}, 0 2px 6px rgba(27,31,39,.2)` },
                  '& .MuiSlider-rail': { bgcolor: C.muted2, opacity: 1 }, '& .MuiSlider-mark': { display: 'none' },
                  '& .MuiSlider-markLabel': { fontSize: '0.6875rem', color: C.t3, top: 28, transform: 'none' } }} />
            </Box>
            <Box sx={{ fontSize: '0.75rem', color: C.t3, minWidth: 34, textAlign: 'end', fontVariantNumeric: 'tabular-nums' }}>{Math.floor(t / 60)}:{String(Math.floor(t % 60)).padStart(2, '0')}</Box>
          </Box>
        </Box>

        <Typography sx={{ mt: 2, fontSize: '0.8125rem', color: C.t3, textAlign: 'center' }}>
          Example data. Shift times and rules are set for each branch.
        </Typography>
      </Wrap>
    </Section>
  );
}
