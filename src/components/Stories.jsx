import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckRounded from '@mui/icons-material/CheckRounded';
import SwapHorizRounded from '@mui/icons-material/SwapHorizRounded';
import StarRounded from '@mui/icons-material/StarRounded';
import { Wrap, Tag, Section } from './ui';
import { Scene, on, ramp, show, tr } from './Scene';
import { C, display } from '../theme';

/* Brochure pages 5, 6, 8, 9 and 10 (Ramadan left out on request). Every phone screen is example data. */

const fs = { fontSize: '0.75rem', color: C.ink };
const Float = ({ sx, children }) => (
  <Box sx={{ position: 'absolute', bgcolor: '#fff', borderRadius: '12px', px: 1.5, py: 1, boxShadow: '0 4px 18px rgba(27,31,39,.14)', fontSize: '0.75rem', color: C.ink, zIndex: 2, ...sx }}>{children}</Box>
);
const Btn = ({ children, ghost, pressed, sx }) => (
  <Box sx={{ mt: 1, borderRadius: 999, textAlign: 'center', py: '8px', fontWeight: 600, fontSize: '0.8125rem', bgcolor: ghost ? '#fff' : C.ink, color: ghost ? C.ink : '#fff', ...tr, ...sx, ...(pressed && { transform: 'scale(.94)' }) }}>{children}</Box>
);
const Card = ({ children, sx }) => <Box sx={{ bgcolor: '#fff', borderRadius: '12px', p: 1.25, mb: 1, ...fs, ...sx }}>{children}</Box>;
const Ini = ({ t, dark }) => <Box sx={{ width: 26, height: 26, borderRadius: '50%', bgcolor: dark ? C.ink : C.muted2, color: dark ? '#fff' : C.ink, fontSize: '0.6875rem', fontWeight: 700, display: 'grid', placeItems: 'center', flex: 'none', ...tr }}>{t}</Box>;
const Tick = ({ size = 22 }) => (
  <Box sx={{ width: size, height: size, borderRadius: '50%', bgcolor: C.closed, display: 'grid', placeItems: 'center', flex: 'none' }}><CheckRounded sx={{ fontSize: size * 0.68, color: C.ink }} /></Box>
);
const Step = ({ done, children }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.6875rem', fontWeight: 600, color: done ? C.approvedText : C.muted, ...tr }}>
    <Box sx={{ width: 14, height: 14, borderRadius: '50%', bgcolor: done ? C.closed : C.muted2, display: 'grid', placeItems: 'center', ...tr }}>
      <CheckRounded sx={{ fontSize: 11, color: C.ink, opacity: done ? 1 : 0, ...tr }} />
    </Box>{children}
  </Box>
);

function Phone({ title, children, bg = C.sage, floats, out }) {
  const fade = { opacity: out ? 0 : 1, transition: 'opacity .5s ease' };
  return (
    <Box sx={{ position: 'relative', display: 'grid', placeItems: 'center', py: 3 }}>
      <Box aria-hidden sx={{ position: 'absolute', width: { xs: 300, sm: 380 }, height: { xs: 300, sm: 380 }, borderRadius: '50%', bgcolor: bg }} />
      <Box sx={{ position: 'relative', width: 230, border: `8px solid ${C.ink}`, borderRadius: '34px', bgcolor: C.cream, p: '12px 10px 14px', zIndex: 1 }}>
        <Box sx={{ width: 60, height: 14, borderRadius: 999, bgcolor: C.ink, mx: 'auto', mb: 1.25 }} />
        <Box sx={{ fontFamily: display, fontWeight: 700, fontSize: '0.9375rem', mb: 1, color: C.ink }}>{title}</Box>
        <Box sx={fade}>{children}</Box>
      </Box>
      <Box sx={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none', ...fade }}>{floats}</Box>
    </Box>
  );
}

/* Brochure p5: sick call. Krontab ranks who can cover, the manager sends one request, Ravi accepts. */
function Sick({ t, out }) {
  const rows = [['RM', 'Ravi', 96, 'Rested · knows section', true], ['NA', 'Nadia', 68, '1h overtime'], ['OK', 'Omar', 45, 'New on floor']];
  const pick = on(t, 3600), sent = on(t, 4700);
  return (
    <Phone title="Find cover" out={out} floats={<>
      <Float sx={{ top: { xs: 52, sm: 70 }, insetInlineEnd: { xs: 0, sm: 10 }, ...show(on(t, 2900)) }}><Box sx={{ color: C.muted }}>Checked for you</Box><b>Rest · skills · cost</b></Float>
      <Float sx={{ bottom: { xs: 70, sm: 90 }, insetInlineStart: { xs: 0, sm: 10 }, display: 'flex', gap: 1, alignItems: 'center', ...show(on(t, 6900)) }}>
        <Tick /><Box><b>Ravi accepted</b><Box sx={{ color: C.approvedText, fontWeight: 600 }}>Shift confirmed</Box></Box>
      </Float></>}>
      <Card sx={{ textAlign: 'center', ...show(on(t, 300), -6) }}><Box component="span" sx={{ bgcolor: C.dangerSubtle, color: C.brick, fontWeight: 600, borderRadius: 999, px: 1.25, py: '3px' }}>Sara · out Fri 7 pm</Box></Card>
      {rows.map(([i, n, p, d, best], k) => {
        const at = 1000 + k * 400, lit = best && pick;
        return (
          <Card key={n} sx={{ display: 'flex', gap: 1, alignItems: 'center', ...show(on(t, at)), boxShadow: `inset 0 0 0 2px ${lit ? C.closed : 'transparent'}` }}>
            <Ini t={i} dark={lit} /><Box sx={{ flex: 1, minWidth: 0 }}><b>{n}</b><Box sx={{ color: C.muted, fontSize: '0.6875rem' }}>{d}</Box></Box>
            <Box sx={{ fontWeight: 700, color: lit ? C.approvedText : C.muted, fontVariantNumeric: 'tabular-nums', ...tr }}>{Math.round(p * ramp(t, at + 200, 900))}%</Box>
          </Card>
        );
      })}
      <Btn pressed={on(t, 4400) && !sent} sx={{ ...show(on(t, 3900)), ...(sent && { bgcolor: C.forest }) }}>{sent ? 'Sent to Ravi' : 'Send to Ravi'}</Btn>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1.25, px: 0.5, ...show(sent, 4) }}>
        <Step done={on(t, 5000)}>Sent</Step><Step done={on(t, 5700)}>Seen</Step><Step done={on(t, 6400)}>Accepted</Step>
      </Box>
    </Phone>
  );
}

/* Brochure p6: shift swap. Both schedules are checked, the manager OKs with one tap. */
function Swap({ t, out }) {
  const done = on(t, 5900);
  const person = (i, name, when, bg, at) => (
    <Box sx={show(on(t, at))}><Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: bg, color: '#fff', fontWeight: 700, display: 'grid', placeItems: 'center', mx: 'auto' }}>{i}</Box><b>{name}</b><Box sx={{ color: C.muted, fontSize: '0.6875rem' }}>{when}</Box></Box>
  );
  return (
    <Phone title="Swap request" bg={C.muted2} out={out} floats={
      <Float sx={{ top: { xs: 60, sm: 74 }, insetInlineEnd: { xs: 0, sm: 10 }, ...show(on(t, 4400)) }}><Box sx={{ color: C.muted }}>Manager</Box><b>One tap to OK</b></Float>}>
      <Card>
        <Box sx={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', textAlign: 'center' }}>
          {person('NA', 'Nadia', 'Fri evening', C.muted, 300)}
          <SwapHorizRounded sx={{ fontSize: 28, opacity: on(t, 1100) ? 1 : 0.2, transform: on(t, 1100) ? 'rotate(180deg)' : 'none', transition: 'transform .8s cubic-bezier(.2,.7,.2,1), opacity .4s' }} />
          {person('OK', 'Omar', 'Sat morning', C.forest, 700)}
        </Box>
        <Box sx={{ display: 'flex', gap: '4px', mt: 1.25 }}>
          {[['Skills', 1800], ['Hours', 2300], ['Rest', 2800]].map(([l, at]) => {
            const ok = on(t, at);
            return (
              <Box key={l} sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px', borderRadius: 999, py: '3px', fontSize: '0.6875rem', fontWeight: 600, bgcolor: ok ? C.sage : C.muted2, color: ok ? C.approvedText : C.muted, ...tr }}>
                <CheckRounded sx={{ fontSize: 12, opacity: ok ? 1 : 0, ...tr }} />{l}
              </Box>
            );
          })}
        </Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', bgcolor: C.sage, borderRadius: '8px', p: '6px 8px', mt: 1, ...show(on(t, 3400)) }}>
          <Tick size={18} /><b>Both schedules checked</b>
        </Box>
      </Card>
      <Btn pressed={on(t, 5500) && !done} sx={{ ...show(on(t, 3900)), ...(done && { bgcolor: C.forest }) }}>{done ? 'Swap approved' : 'Approve swap'}</Btn>
      <Btn ghost sx={{ ...show(on(t, 3900)), ...(done && { bgcolor: 'transparent', color: C.approvedText }) }}>{done ? 'Nadia and Omar are told' : 'Not now'}</Btn>
    </Phone>
  );
}

/* Brochure p8: fair turns at picking days off. */
function Fair({ t, out }) {
  const fill = 65 * ramp(t, 300, 1500);
  const order = [['1', 'Sarah', 'Picked', 3300], ['2', 'Amina', 'Your turn', 4200], ['3', 'George'], ['4', 'Abu Bakr']];
  return (
    <Phone title="My days off" bg={C.muted2} out={out} floats={
      <Float sx={{ top: { xs: 120, sm: 130 }, insetInlineStart: { xs: 0, sm: 10 }, display: 'flex', gap: 1, alignItems: 'center', ...show(on(t, 4700)) }}>
        <Box sx={{ width: 26, height: 26, borderRadius: '6px', bgcolor: C.ink, color: '#fff', fontWeight: 700, display: 'grid', placeItems: 'center' }}>K</Box>
        <Box><b>Krontab</b><Box sx={{ color: C.approvedText, fontWeight: 600 }}>Your turn to pick</Box></Box>
      </Float>}>
      <Card sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{ width: 52, height: 52, borderRadius: '50%', background: `conic-gradient(${C.closed} 0 ${fill}%, ${C.muted2} ${fill}% 100%)`, display: 'grid', placeItems: 'center', flex: 'none' }}>
          <Box sx={{ width: 38, height: 38, borderRadius: '50%', bgcolor: '#fff', display: 'grid', placeItems: 'center', fontFamily: display, fontWeight: 800, fontSize: '1.125rem' }}><Box component="span" sx={show(on(t, 1500), 4)}>2</Box></Box>
        </Box>
        <Box><b>days off left</b><Box sx={{ color: C.muted }}>this month</Box></Box>
      </Card>
      <Box sx={{ ...fs, fontWeight: 700, mb: 0.5 }}>March pick order</Box>
      {order.map(([n, name, s, sAt], k) => {
        const st = s && on(t, sAt) ? s : '', turn = st === 'Your turn';
        return (
          <Box key={n} sx={{ ...fs, display: 'flex', gap: 1, bgcolor: '#fff', borderRadius: '6px', px: 1, py: '4px', mb: '3px', ...show(on(t, 1800 + k * 300), 4), boxShadow: `inset 0 0 0 1.5px ${turn ? C.closed : 'transparent'}` }}>
            <Box sx={{ color: C.muted }}>{n}</Box><Box sx={{ flex: 1, fontWeight: 600 }}>{name}</Box>
            <Box sx={{ color: turn ? C.approvedText : C.muted, fontWeight: 600, fontSize: '0.6875rem' }}>{st}</Box>
          </Box>
        );
      })}
      <Box sx={{ ...fs, color: C.muted, fontSize: '0.6875rem', my: 0.75 }}>The order rotates every round</Box>
      <Box sx={{ ...fs, fontWeight: 700, mb: 0.5 }}>Shift mix this month</Box>
      {['SA', 'AM', 'GE'].map((i, r) => (
        <Box key={i} sx={{ display: 'flex', gap: '4px', alignItems: 'center', mb: '4px' }}>
          <Box sx={{ fontSize: '0.6875rem', color: C.muted, width: 18 }}>{i}</Box>
          {[C.forest, C.muted, C.amber].map((c, k) => (
            <Box key={c} sx={{ flex: 1, height: 9, borderRadius: 4, bgcolor: c, transformOrigin: 'left', transform: `scaleX(${on(t, 5300 + r * 250 + k * 120) ? 1 : 0})`, transition: 'transform .6s cubic-bezier(.2,.7,.2,1)' }} />
          ))}
        </Box>
      ))}
    </Phone>
  );
}

/* Brochure p9: vacation leave. Easy and full weeks, a check, then the manager's call. */
function Leave({ t, out }) {
  const sent = on(t, 4300), ok = on(t, 6400);
  return (
    <Phone title="Plan my vacation" out={out} floats={
      <Float sx={{ bottom: { xs: 40, sm: 56 }, insetInlineEnd: 0, ...show(on(t, 5000)) }}>
        <Box sx={{ color: C.muted }}>Manager</Box><b>Approve leave?</b>
        <Box sx={{ display: 'flex', gap: 0.5, mt: 0.75 }}>
          <Box sx={{ bgcolor: C.closed, color: C.ink, fontWeight: 600, borderRadius: 999, px: 1, py: '2px', ...tr, ...(on(t, 6000) && !ok && { transform: 'scale(.92)' }) }}>{ok ? 'Approved' : 'Approve'}</Box>
          <Box sx={{ bgcolor: C.muted2, fontWeight: 600, borderRadius: 999, px: 1, py: '2px', opacity: ok ? 0.4 : 1, ...tr }}>Other dates</Box>
        </Box>
      </Float>}>
      <Box sx={{ ...fs, color: C.muted, mb: 0.5 }}>August</Box>
      {[[1, 7, 'easy'], [8, 14, 'easy', 2000], [15, 21, 'easy', 2400], [22, 28, 'near'], [29, 31, 'full']].map(([a, b, st, pick], k) => (
        <Box key={a} sx={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', textAlign: 'center', fontSize: '0.6875rem', py: '3px', mb: '2px', borderRadius: '5px',
          bgcolor: st === 'easy' ? C.sage : st === 'near' ? C.warnSubtle : C.muted2, ...show(on(t, 300 + k * 180), 4),
          boxShadow: `inset 0 0 0 1.5px ${pick && on(t, pick) ? C.ink : 'transparent'}` }}>
          {Array.from({ length: b - a + 1 }, (_, i) => <span key={i}>{a + i}</span>)}
        </Box>
      ))}
      <Box sx={{ display: 'flex', gap: 1, fontSize: '0.6875rem', color: C.muted, my: 0.75, ...show(on(t, 1300), 0) }}><span>■ Easy</span><span style={{ color: C.amber }}>■ Nearly full</span><span>■ Full</span></Box>
      <Card sx={{ display: 'flex', gap: 1, alignItems: 'center', ...show(on(t, 3100)) }}>
        <Tick /><Box><b>Dates look good</b><Box sx={{ color: C.muted, fontSize: '0.6875rem' }}>Aug 8 – 21 · 14 days</Box></Box>
      </Card>
      <Btn pressed={on(t, 4000) && !sent} sx={{ ...show(on(t, 3500)), ...(sent && { bgcolor: C.forest }) }}>{sent ? 'Sent to manager' : 'Send to manager'}</Btn>
    </Phone>
  );
}

/* Brochure p10: karma points for covering. */
function Karma({ t, out }) {
  const pts = Math.round(10 * ramp(t, 900, 1100));
  const star = (at, sx) => (
    <StarRounded aria-hidden sx={{ position: 'absolute', color: C.amber, zIndex: 1, opacity: on(t, at) && !out ? 1 : 0, transform: on(t, at) ? 'scale(1) rotate(0deg)' : 'scale(.2) rotate(-90deg)', transition: 'opacity .4s, transform .7s cubic-bezier(.3,1.5,.5,1)', ...sx }} />
  );
  return (
    <Box sx={{ position: 'relative', display: 'grid', placeItems: 'center', py: 3, minHeight: { xs: 340, sm: 420 } }}>
      <Box aria-hidden sx={{ position: 'absolute', width: { xs: 300, sm: 380 }, height: { xs: 300, sm: 380 }, borderRadius: '50%', bgcolor: C.warnSubtle }} />
      {star(2700, { top: { xs: 30, sm: 40 }, insetInlineEnd: { xs: 20, sm: 60 }, fontSize: 44 })}
      {star(3000, { bottom: { xs: 30, sm: 50 }, insetInlineStart: { xs: 20, sm: 60 }, fontSize: 30 })}
      <Box sx={{ position: 'relative', display: 'flex', bgcolor: '#fff', borderRadius: '20px', p: 3, gap: 2.5, boxShadow: '0 6px 0 #EADFC9', width: { xs: 280, sm: 330 }, ...show(on(t, 300) && !out, 24) }}>
        <Box sx={{ flex: 1 }}>
          <Box sx={{ color: C.amber, fontWeight: 700, letterSpacing: '.18em', fontSize: '0.75rem' }}>KARMA</Box>
          <Box sx={{ fontFamily: display, fontWeight: 800, fontSize: '2.75rem', color: C.forest, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>+{pts}</Box>
          <Box sx={{ color: C.muted, fontSize: '0.8125rem', fontWeight: 500 }}>for covering Sara's shift</Box>
        </Box>
        <Box sx={{ borderInlineStart: `2px dashed ${C.b2}`, pl: 2, display: 'grid', placeContent: 'center', textAlign: 'center', ...show(on(t, 2300), 6) }}>
          <Box sx={{ color: C.muted, fontSize: '0.75rem' }}>Swap for</Box>
          <Box sx={{ fontWeight: 700, fontSize: '1rem' }}>Half day off</Box>
        </Box>
      </Box>
    </Box>
  );
}

const STORIES = [
  { id: 'sick-calls', tag: '1 · Sick calls', who: 'For managers', title: 'A sick call at night? Sorted in a few taps', as: 'As a restaurant manager',
    quote: 'When someone calls in sick at night, I want cover sorted fast, so I can sleep.',
    helps: ['Krontab suggests the best person: rested, right skills, no overtime.', 'Send the request in one tap. They accept in the app.', 'Every step is tracked until the shift is confirmed.'],
    result: 'your phone goes quiet, and you sleep.', Art: Sick, loop: 11000,
    label: 'Example screen, animated: Sara is out on Friday at 7 pm. Krontab ranks who can cover, Ravi first: rested and knows the section. The request is sent to Ravi, who accepts, and the shift is confirmed.' },
  { id: 'swaps', tag: '2 · Shift swaps', who: 'For your team', title: 'Swapping shifts without the back-and-forth', as: 'As a team member',
    quote: "When I need a different shift, I want to swap with a colleague easily, so I'm not left guessing.",
    helps: ['Staff ask a colleague right in the app.', 'Krontab checks both new schedules: skills, hours and rest.', 'The manager approves with one tap, and everyone is told.'],
    result: 'no more swap chats, and no surprises later.', Art: Swap, loop: 10000,
    label: 'Example screen, animated: Nadia asks to swap her Friday evening for Omar’s Saturday morning. Skills, hours and rest are checked for both, and the manager approves the swap with one tap.' },
  { id: 'fairness', tag: '3 · Fairness', who: 'For your team', title: 'Everyone gets their turn to pick', as: 'As a team member',
    quote: 'When I plan my month, I want a fair turn at choosing my days off, so I feel in control.',
    helps: ['Staff see which days are free to take off, within limits you set.', 'Staff pick in turn. The order rotates, so everyone gets to pick first.', 'Mornings, evenings, weekends and busy shifts are shared evenly.'],
    result: 'staff choose, managers just set the limits.', Art: Fair, loop: 9500,
    label: 'Example screen, animated: Amina has 2 days off left this month. Sarah has picked, and it is now Amina’s turn in the March pick order. Shift mix bars show mornings, evenings and busy shifts shared evenly.' },
  { id: 'leave', tag: '4 · Vacation leave', who: 'For your team', title: 'Plan your vacation leave with confidence', as: 'As a team member',
    quote: 'When I plan my vacation leave, I want to know early if my dates work, so I can book my flights home.',
    helps: ['Pick your vacation dates months ahead. Krontab shows which weeks are easy to get, and which are nearly full or full.', "If your dates clash, you'll know early and see other dates that work.", 'Your manager sees who would cover your shifts and always makes the final call.'],
    result: 'book your flights home early, without the guesswork.', Art: Leave, loop: 10000,
    label: 'Example screen, animated: an August calendar shows easy, nearly full and full weeks. August 8 to 21 is selected, the dates look good, the request goes to the manager, who approves it.' },
  { id: 'thanks', tag: '5 · Thanks for covering', who: 'For your team', later: true, title: 'The roster app that thanks your team', as: 'As a team member',
    quote: 'When I cover for a sick colleague, I want it to count, so I feel valued.',
    helps: ['Covering a shift or working a double earns karma points.', 'Points can be used for a half day off, a full day off or other rewards.', 'Karma never decides who is offered shifts first. Fairness does.'],
    result: 'the same few people stop carrying the team without thanks.', Art: Karma, loop: 8000,
    label: 'Example, animated: a karma ticket shows plus 10 points for covering Sara’s shift, which can be swapped for a half day off.' },
];

function Story({ s, flip }) {
  return (
    <Box component="article" id={s.id} aria-labelledby={`${s.id}-h`} sx={{ scrollMarginTop: 96 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap' }}>
        <Tag>{s.tag}</Tag>
        <Box component="span" sx={{ bgcolor: C.sage, color: C.ink, fontWeight: 600, fontSize: '0.8125rem', borderRadius: 999, px: 1.5, py: '4px' }}>{s.who}</Box>
        {s.later && <Box component="span" sx={{ bgcolor: C.warnSubtle, color: C.amber, fontWeight: 600, fontSize: '0.8125rem', borderRadius: 999, px: 1.5, py: '4px' }}>Coming later</Box>}
      </Box>
      <Typography variant="h2" id={`${s.id}-h`} sx={{ mt: 2, mb: { xs: 3, md: 4 } }}>{s.title}</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.15fr 1fr' }, gap: { xs: 3, md: 6 }, alignItems: 'center' }}>
        <Box sx={{ order: { md: flip ? 2 : 1 } }}>
          <Box component="figure" sx={{ m: 0, bgcolor: '#fff', borderRadius: '18px', p: { xs: 2.25, md: 3 } }}>
            <Box component="figcaption" sx={{ color: C.muted, fontWeight: 700, fontSize: '0.75rem', letterSpacing: '.18em', textTransform: 'uppercase' }}>{s.as}</Box>
            <Box component="blockquote" sx={{ m: 0, mt: 1, fontStyle: 'italic', fontSize: { xs: '1.0625rem', md: '1.25rem' }, color: C.ink, lineHeight: 1.45 }}>“{s.quote}”</Box>
          </Box>
          <Typography component="h3" sx={{ fontWeight: 700, fontSize: '1.125rem', mt: 3.5, mb: 1.75 }}>How Krontab helps</Typography>
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.75 }}>
            {s.helps.map(h => (
              <Box component="li" key={h} sx={{ display: 'flex', gap: 1.5, color: C.body, fontSize: '1.0625rem' }}>
                <Box component="span" sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: C.sage, display: 'grid', placeItems: 'center', flex: 'none' }}><CheckRounded sx={{ fontSize: 17, color: C.approvedText }} /></Box>{h}
              </Box>
            ))}
          </Box>
          <Box sx={{ mt: 3.5, bgcolor: C.sage, borderRadius: '14px', px: { xs: 2.25, md: 3 }, py: 2.25, fontWeight: 700, fontSize: { xs: '1.0625rem', md: '1.25rem' }, color: C.ink }}>
            <Box component="span" sx={{ color: C.approvedText }}>The result:</Box> {s.result}
          </Box>
        </Box>
        <Box sx={{ order: { md: flip ? 1 : 2 } }}>
          <Scene loop={s.loop} label={s.label}>{(t, out) => <s.Art t={t} out={out} />}</Scene>
        </Box>
      </Box>
    </Box>
  );
}

export default function Stories() {
  return (
    <Section id="features" aria-label="How Krontab helps" sx={{ pt: { xs: 4, md: 6 } }}>
      <Wrap sx={{ display: 'grid', gap: { xs: 10, md: 14 } }}>
        {STORIES.map((s, k) => <Story key={s.id} s={s} flip={k % 2 === 1} />)}
      </Wrap>
    </Section>
  );
}
