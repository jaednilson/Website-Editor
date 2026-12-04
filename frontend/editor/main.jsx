import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import EditorApp from './EditorApp.jsx';
import './editor.css';

// Só existe para o usuário master: o PHP injeta #ed-boot com os dados iniciais.
const bootEl = document.getElementById('ed-boot');
if (bootEl) {
  const boot = JSON.parse(bootEl.textContent);
  const host = document.createElement('div');
  host.id = 'ed-root';
  document.body.appendChild(host);
  createRoot(host).render(
    <StrictMode>
      <EditorApp boot={boot} />
    </StrictMode>,
  );
}
