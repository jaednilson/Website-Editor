import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/exo/400.css';
import '@fontsource/exo/600.css';
import '@fontsource/exo/700.css';
import BriefingApp from './BriefingApp.jsx';
import './briefing.css';

// Tela do questionário (só para o master): o PHP injeta #briefing-boot.
const boot = JSON.parse(document.getElementById('briefing-boot').textContent);
createRoot(document.getElementById('briefing-root')).render(
  <StrictMode>
    <BriefingApp boot={boot} />
  </StrictMode>,
);
