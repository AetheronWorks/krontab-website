import Box from '@mui/material/Box';
import NavBar from './components/NavBar';
import Hero from './components/Hero';
import HeroCentered from './components/HeroCentered';

// The centred hero is the default. /?hero=split still shows the old split hero for comparison.
const CENTERED = typeof window === 'undefined' || new URLSearchParams(window.location.search).get('hero') !== 'split';
import Week from './components/Week';
import GetBack from './components/GetBack';
import Stories from './components/Stories';
import TheApp from './components/TheApp';
import Faq from './components/Faq';
import Apply from './components/Apply';
import Footer from './components/Footer';
import { C } from './theme';

export default function App() {
  return (
    <Box sx={{ bgcolor: C.cream, minHeight: '100vh' }}>
      <Box component="a" href="#main" sx={{
        position: 'absolute', insetInlineStart: 16, top: -60, zIndex: 2000, bgcolor: C.ink, color: '#fff',
        px: 2, py: 1, borderRadius: 1, fontWeight: 600, textDecoration: 'none', '&:focus': { top: 12 },
      }}>Skip to content</Box>
      <NavBar />
      {CENTERED ? <HeroCentered /> : <Hero />}
      <Box component="main" id="main">
        <Week />
        <GetBack />
        <Stories />
        <TheApp />
        <Faq />
        <Apply />
      </Box>
      <Footer />
    </Box>
  );
}
