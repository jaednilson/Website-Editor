import { createContext, useContext } from 'react';

export const HeaderControls = createContext(false);

export function ControlTitle({ children, fallbackClass }) {
  const inHeader = useContext(HeaderControls);
  if (!inHeader && !fallbackClass) return children;
  return <div className={inHeader ? 'edweb_title' : fallbackClass}>{children}</div>;
}

/**
 * Janela com a árvore do doc_biblioteca_estilos.md (HeaderControls = 'doc', 2026-12-20) e Header (HeaderControls = true, 2026-12-20):
 * as dicas/avisos ficam em .edweb_wrap_info (## Texto ajuda / ## Texto warning). Fora deles, nada muda.
 */
export function InfoWrap({ children }) {
  const mode = useContext(HeaderControls);
  if (!mode || !children) return children ?? null;
  return <div className="edweb_wrap_info">{children}</div>;
}

export function HeaderToggleWrap({ children }) {
  const inHeader = useContext(HeaderControls);
  return inHeader ? <div className="edweb_wrap_toggle">{children}</div> : children;
}
