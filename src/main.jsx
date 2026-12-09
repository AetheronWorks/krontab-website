import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';

import '@fontsource/manrope/600.css';
import theme from './theme';
import App from './App';
import { track } from './analytics';

// Every Apply link carries data-cta="<placement>"
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('[data-cta]');
  if (a) track('cta_apply_click', { placement: a.dataset.cta });
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </StrictMode>
);
