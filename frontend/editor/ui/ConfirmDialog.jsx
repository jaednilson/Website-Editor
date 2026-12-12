import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon.jsx';

/**
 * Popup de confirmação no padrão visual do popup do Deploy (.ed-uploading): fundo escurecido e cartão no centro.
 *  title, text      o que vai acontecer
 *  confirmLabel     texto do botão de confirmar (vermelho)
 *  onConfirm / onCancel   Esc e clique fora também cancelam; o foco começa no Cancelar
 */
export function ConfirmDialog({ title, text, confirmLabel, onConfirm, onCancel }) {
  const cancelRef = useRef(null);
  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      onCancel();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onCancel]);
  return createPortal(
    <div className="ed-uploading ed-uploading--confirm" role="alertdialog" aria-modal="true"
      aria-labelledby="ed-confirm-title" aria-describedby="ed-confirm-text"
      onPointerDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="ed-uploading__card">
        <span className="ed-uploading__ok ed-uploading__ok--danger" aria-hidden="true"><Icon name="trash" size={26} /></span>
        <h2 id="ed-confirm-title" className="ed-uploading__title">{title}</h2>
        <p id="ed-confirm-text" className="ed-uploading__text">{text}</p>
        <div className="ed-uploading__actions">
          <button ref={cancelRef} type="button" className="ed-uploading__close ed-uploading__close--ghost" onClick={onCancel}>Cancelar</button>
          <button type="button" className="ed-uploading__close ed-uploading__close--danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
