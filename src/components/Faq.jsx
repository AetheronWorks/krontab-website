import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import { Wrap, Section } from './ui';
import { C } from '../theme';
import { track } from '../analytics';

/* Also published as FAQPage structured data (src/entry-server.jsx), so answers here are what
   search and AI answer engines quote. Keep them factual and self-contained. */
export const FAQ = [
  ['What is Krontab?', ['Krontab is a roster app for restaurants in the GCC. It handles rosters, sick calls, shift swaps and leave in one easy app, for kitchen and front-of-house teams. Krontab is in development and is inviting founding restaurants to join the waitlist.']],
  ['How does Krontab handle a sick call at night?', ['Krontab suggests the best person: rested, right skills, no overtime. You send the request in one tap, and they accept in the app. Every step is tracked until the shift is confirmed.']],
  ['Does Krontab decide who works?', ['No. Krontab suggests; a manager makes the call. Whether someone can work a shift is checked against fixed rules: skills, availability, rest and hours.']],
  ['Can a manager say no to a suggestion?', ['Yes. You can send the shift to someone else, change the roster yourself, or leave the shift open. Nothing changes until you approve it.']],
  ['How are working-hour rules handled?', ['GCC countries set their own working-hour rules. You confirm the rules for your country, and Krontab checks working hours against the rules you confirm.', 'Krontab checks rules; it isn\'t legal advice. Confirm what applies to your business with qualified local advice.']],
  ['Can my team use their own language?', ['Yes. Clear words and icons for teams that speak many languages, starting with Arabic and English.']],
  ['Does Krontab work with WhatsApp?', ['Your team can keep chatting on WhatsApp. Alerts come in the app. WhatsApp alerts are coming later; one tap will open the right screen in the app.']],
  ['How do shift swaps work?', ['Staff ask a colleague right in the app. Krontab checks both new schedules: skills, hours and rest. The manager approves with one tap, and everyone is told.']],
  ['What information does Krontab store?', ['What rostering needs: names, roles, skills, availability, leave, shifts, approvals and change history. Where data is hosted, who can access it and how long it\'s kept will be set out in writing before you start.']],
  ['What do founding restaurants get?', ['A direct line to the founder, so questions go straight to the person building Krontab. And your requests shape the product: founding restaurants help decide what we build next. Spots are limited.']],
  ['How much does Krontab cost?', ['Pricing isn\'t published yet. We\'ll explain it before you commit to anything.']],
];

export default function Faq() {
  return (
    <Section id="faq" aria-labelledby="faq-h">
      <Wrap sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '.8fr 1.2fr' }, gap: { xs: 4, md: 6 }, alignItems: 'start' }}>
        <Box sx={{ position: { md: 'sticky' }, top: 96 }}>
          <Typography variant="h2" id="faq-h">Questions</Typography>
          <Typography sx={{ color: C.body, mt: 2, fontSize: '1.0625rem' }}>Something not covered here? Join the waitlist and ask us directly.</Typography>
        </Box>
        <Box>
          {FAQ.map(([q, a], k) => (
            <Accordion key={q} onChange={(_, open) => { if (open) track('faq_open', { question: k + 1 }); }}>
              <AccordionSummary expandIcon={<ExpandMoreRounded sx={{ color: C.forest }} />} id={`faq-${k}-h`} aria-controls={`faq-${k}-c`}>{q}</AccordionSummary>
              <AccordionDetails id={`faq-${k}-c`}>
                {a.map(p => <Typography key={p.slice(0, 20)} sx={{ mb: 1.5 }}>{p}</Typography>)}
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      </Wrap>
    </Section>
  );
}
