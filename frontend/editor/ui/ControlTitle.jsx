import { createContext, useContext } from 'react';

export const HeaderControls = createContext(false);

export function ControlTitle({ children, fallbackClass }) {
  const inHeader = useContext(HeaderControls);
  if (!inHeader && !fallbackClass) return children;
  return <div className={inHeader ? 'edweb_title' : fallbackClass}>{children}</div>;
}

export function HeaderToggleWrap({ children }) {
  const inHeader = useContext(HeaderControls);
  return inHeader ? <div className="edweb_wrap_toggle">{children}</div> : children;
}
