import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckRounded from '@mui/icons-material/CheckRounded';
import RoomServiceRounded from '@mui/icons-material/RoomServiceRounded';
import EmojiPeopleRounded from '@mui/icons-material/EmojiPeopleRounded';
import { Wrap, Tag, Section } from './ui';
import { C, display } from '../theme';

/* Brochure pages 2 and 3: the same five moments, without and with Krontab. Static, scroll to read. */

const mini = { bgcolor: '#fff', borderRadius: '12px', boxShadow: '0 1px 2px rgba(27,31,39,.08), 0 6px 16px rgba(27,31,39,.08)', p: 1.25, fontSize: '0.75rem', color: C.ink, width: '100%', maxWidth: 170 };

const TODAY = [
  ['Sun 10:40 PM', "Building next week's roster in a spreadsheet.",
    <Box key="a" sx={{ ...mini, display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '4px' }}>
      {Array.from({ length: 15 }, (_, i) => <Box key={i} sx={{ height: 12, borderRadius: '3px', bgcolor: [1, 4, 7, 11, 13].includes(i) ? C.dangerSubtle : C.muted2, boxShadow: [1, 4, 7, 11, 13].includes(i) ? `inset 0 0 0 1px ${C.dangerLine}` : 'none' }} />)}
    </Box>],
  ['Thu 11:47 PM', "A server texts: can't come tomorrow.",
    <Box key="b" sx={{ ...mini, bgcolor: C.ink, color: C.cream, textAlign: 'center' }}>
      <Box sx={{ fontFamily: display, fontWeight: 700, fontSize: '1.25rem' }}>11:47</Box>
      <Box sx={{ bgcolor: '#fff', color: C.ink, borderRadius: '8px', p: '6px 8px', mt: 1, textAlign: 'start' }}>
        <Box sx={{ fontWeight: 700 }}>Sara</Box><Box sx={{ color: C.muted }}>Can't come tomorrow</Box>
      </Box>
    </Box>],
  ['Same night', 'You ask the team group. Everyone sees it. Nobody replies.',
    <Box key="c" sx={mini}>
      <Box sx={{ fontWeight: 700, mb: 0.75 }}>Team group</Box>
      <Box sx={{ bgcolor: C.muted2, borderRadius: '8px', p: '6px 8px', ml: 2 }}>Who can cover Fri 7 pm?</Box>
      <Box sx={{ textAlign: 'end', color: C.approvedText, fontWeight: 600, mt: 0.5 }}>Seen by 12</Box>
      <Box sx={{ color: C.muted }}>No replies</Box>
    </Box>],
  ['Fri 7:00 PM', 'You cover the floor yourself. Again.',
    <Box key="d" sx={{ ...mini, textAlign: 'center' }}>
      <RoomServiceRounded sx={{ fontSize: 34, color: C.brick }} />
      <Box sx={{ fontWeight: 600 }}>You, on the floor</Box>
    </Box>],
  ['Monday', '“Why did he get Eid off?”',
    <Box key="e" sx={{ ...mini, textAlign: 'center', fontWeight: 700 }}>
      Why did he get <Box component="span" sx={{ color: C.brick }}>Eid off?</Box>
    </Box>],
];

const WITH = [
  ['Sun evening', "Krontab suggests next week's roster. You check and approve.",
    <Box key="a" sx={mini}>
      <Box sx={{ fontWeight: 700 }}>Next week</Box>
      <Box component="span" sx={{ display: 'inline-block', bgcolor: C.warnSubtle, color: C.amber, fontWeight: 600, fontSize: '0.6875rem', px: 0.75, borderRadius: '4px', my: 0.5 }}>Suggested</Box>
      {[[0, 40], [20, 45], [40, 45], [10, 40]].map(([l, w], i) => <Box key={i} sx={{ height: 7, borderRadius: 4, bgcolor: C.closed, ml: `${l}%`, width: `${w}%`, mb: '4px' }} />)}
      <Box sx={{ bgcolor: C.ink, color: C.cream, borderRadius: 999, textAlign: 'center', fontWeight: 600, py: '4px', mt: 0.75 }}>Approve</Box>
    </Box>],
  ['Thu 11:47 PM', 'Sara is out. Krontab finds who can cover.',
    <Box key="b" sx={mini}>
      <Box sx={{ bgcolor: C.dangerSubtle, color: C.brick, fontWeight: 600, borderRadius: 999, textAlign: 'center', py: '3px', mb: 0.75 }}>Sara · out Fri 7 pm</Box>
      {[['RM', true], ['NA'], ['OK']].map(([i, best]) => (
        <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.75, p: '4px', borderRadius: '8px', bgcolor: best ? C.sage : 'transparent', mb: '3px' }}>
          <Box sx={{ width: 20, height: 20, borderRadius: '50%', bgcolor: best ? C.ink : C.muted2, color: best ? '#fff' : C.ink, fontSize: '0.6875rem', fontWeight: 700, display: 'grid', placeItems: 'center' }}>{i}</Box>
          <Box sx={{ flex: 1, height: 6, borderRadius: 3, bgcolor: best ? C.closed : C.b3, maxWidth: best ? '80%' : '50%' }} />
        </Box>
      ))}
    </Box>],
  ['Same night', 'Ravi accepts. The shift is confirmed and everyone is told.',
    <Box key="c" sx={{ ...mini, textAlign: 'center' }}>
      <Box sx={{ width: 34, height: 34, borderRadius: '50%', bgcolor: C.closed, color: C.ink, display: 'grid', placeItems: 'center', mx: 'auto' }}><CheckRounded /></Box>
      <Box sx={{ fontWeight: 700, mt: 0.75 }}>Ravi accepted</Box>
      <Box sx={{ color: C.approvedText, fontWeight: 600 }}>Shift confirmed</Box>
      <Box sx={{ color: C.muted }}>Everyone is told</Box>
    </Box>],
  ['Fri 7:00 PM', 'You run the floor, not the roster.',
    <Box key="d" sx={{ ...mini, textAlign: 'center' }}>
      <EmojiPeopleRounded sx={{ fontSize: 34, color: C.forest }} />
      <Box sx={{ fontWeight: 600 }}>Running the floor</Box>
    </Box>],
  ['Monday', 'Days off and leave rules are clear to everyone.',
    <Box key="e" sx={mini}>
      <Box sx={{ bgcolor: C.forest, color: '#fff', fontWeight: 700, fontSize: '0.6875rem', textAlign: 'center', borderRadius: '6px', py: '3px', mb: 0.75, letterSpacing: '.06em' }}>DAYS OFF</Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '5px', justifyItems: 'center' }}>
        {[0, 0, 1, 0, 0, 0, 1, 0, 0, 1].map((on, i) => <Box key={i} sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: on ? C.closed : C.muted2 }} />)}
      </Box>
    </Box>],
];

function Timeline({ items, bad }) {
  const line = bad ? C.brick : C.forest;
  return (
    <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', md: 'repeat(5,1fr)' }, gap: { xs: 3, md: 2 } }}>
      {items.map(([when, text, art], k) => (
        <Box component="li" key={when + k} sx={{ display: 'flex', flexDirection: 'column' }}>
          <Box aria-hidden sx={{ height: 150, borderRadius: '16px', bgcolor: bad ? C.dangerSubtle : C.sage, display: 'grid', placeItems: 'center', p: 2 }}>{art}</Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2.25, position: 'relative' }}>
            <Box sx={{ width: 14, height: 14, borderRadius: '50%', bgcolor: line, flex: 'none' }} />
            <Box sx={{ color: line, fontWeight: 700, fontSize: '0.8125rem', letterSpacing: '.08em', textTransform: 'uppercase' }}>{when}</Box>
            {k < items.length - 1 && <Box aria-hidden sx={{ display: { xs: 'none', md: 'block' }, flex: 1, borderTop: `2px dashed ${line}`, opacity: 0.6, minWidth: 12 }} />}
          </Box>
          <Typography sx={{ mt: 1, color: C.body, fontSize: '1rem' }}>{text}</Typography>
        </Box>
      ))}
    </Box>
  );
}

function Block({ tag, title, items, bad, close }) {
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
        <Tag>{tag}</Tag>
        <Box component="span" sx={{ bgcolor: C.sage, color: C.ink, fontWeight: 600, fontSize: '0.8125rem', borderRadius: 999, px: 1.5, py: '4px' }}>For managers</Box>
      </Box>
      <Typography variant="h2" sx={{ mt: 2, mb: { xs: 3.5, md: 5 } }}>{title}</Typography>
      <Timeline items={items} bad={bad} />
      <Typography sx={{ mt: { xs: 4, md: 5 }, fontFamily: display, fontWeight: 700, fontStyle: 'italic', fontSize: { xs: '1.25rem', md: '1.5rem' }, color: bad ? C.brick : C.forest }}>{close}</Typography>
    </Box>
  );
}

export default function Week() {
  return (
    <Section id="week" aria-label="Your week, before and with Krontab">
      <Wrap sx={{ display: 'grid', gap: { xs: 10, md: 14 } }}>
        <Block tag="The problem" title="Your week today" items={TODAY} bad close="Every week, the roster runs you." />
        <Block tag="With Krontab" title="The same week with Krontab" items={WITH} close="Same restaurant. Same team. Your evenings back." />
      </Wrap>
    </Section>
  );
}
