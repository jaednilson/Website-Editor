/** Move a janela pela barra e mantém pelo menos 40 px do topo ao alcance. */
export function startPopupDrag(event) {
  if (event.button !== 0 || !event.isPrimary || event.target.closest('button')) return;
  const handle = event.currentTarget;
  const popup = handle.closest('[role="dialog"]');
  const { left, top, width } = popup.getBoundingClientRect();
  const dx = event.clientX - left;
  const dy = event.clientY - top;
  const { pointerId } = event;
  event.preventDefault();
  handle.setPointerCapture(pointerId);
  popup.classList.add('is-dragging');

  const move = (e) => {
    if (e.pointerId !== pointerId) return;
    const x = Math.max(0, Math.min(innerWidth - width, e.clientX - dx));
    const y = Math.max(0, Math.min(innerHeight - 40, e.clientY - dy));
    Object.assign(popup.style, { left: `${x}px`, top: `${y}px`, right: 'auto', bottom: 'auto' });
  };
  // O navegador libera a captura tanto ao soltar quanto ao cancelar o gesto.
  const finish = (e) => {
    if (e.pointerId !== pointerId) return;
    handle.removeEventListener('pointermove', move);
    handle.removeEventListener('lostpointercapture', finish);
    popup.classList.remove('is-dragging');
    savePopupPosition(popup);
  };
  handle.addEventListener('pointermove', move);
  handle.addEventListener('lostpointercapture', finish);
}

/*
 * Posição lembrada: janela com data-drag-key="<nome>" guarda onde foi solta (localStorage)
 * e abre ali na próxima vez (inclusive depois de recarregar a página ou em outro dia).
 */
const storageKey = (popup) => (popup.dataset.dragKey ? `ed-popup-pos:${popup.dataset.dragKey}` : null);

function savePopupPosition(popup) {
  const key = storageKey(popup);
  if (!key) return;
  const { left, top } = popup.getBoundingClientRect();
  try { localStorage.setItem(key, JSON.stringify({ left: Math.round(left), top: Math.round(top) })); } catch { /* sem armazenamento */ }
}

/** Põe a janela onde ela foi deixada da última vez (sempre dentro da tela). */
export function restorePopupPosition(popup) {
  const key = popup && storageKey(popup);
  if (!key) return;
  let pos = null;
  try { pos = JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { pos = null; }
  if (!pos || !Number.isFinite(pos.left) || !Number.isFinite(pos.top)) return;
  const { width } = popup.getBoundingClientRect();
  const x = Math.max(0, Math.min(innerWidth - width, pos.left));
  const y = Math.max(0, Math.min(innerHeight - 40, pos.top));
  Object.assign(popup.style, { left: `${x}px`, top: `${y}px`, right: 'auto', bottom: 'auto' });
}
