import { Icon } from '../ui/Icon.jsx';

/**
 * Coluna flutuante à esquerda da tela, centralizada na altura (2026-12-07):
 * Editar site, Configurações do site, Subir projeto, Briefing, usuário e Sair.
 * Só os ícones; com o mouse em cima (ou foco pelo teclado), a coluna abre com o nome de cada botão.
 */
export function SideRail({ label, children }) {
  return <nav className="ed-rail" aria-label={label}>{children}</nav>;
}

/** Item da coluna: botão (onClick), link (href) ou envio de formulário (type="submit"). */
export function RailItem({ icon, label, title, onClick, href, type = 'button', active, primary = false, disabled = false, className = '' }) {
  const cls = `ed-rail__item${primary ? ' ed-rail__item--primary' : ''}${active ? ' is-active' : ''} ${className}`.trim();
  const inner = (
    <>
      <Icon name={icon} size={20} />
      <span className="ed-rail__label">{label}</span>
    </>
  );
  if (href) return <a className={cls} href={href} title={title ?? label}>{inner}</a>;
  return (
    <button type={type} className={cls} onClick={onClick} title={title ?? label} disabled={disabled}
      aria-pressed={active === undefined ? undefined : active}>
      {inner}
    </button>
  );
}

/** Linha só de informação (ex.: usuário logado). */
export function RailInfo({ icon, label, className = '' }) {
  return (
    <span className={`ed-rail__item ed-rail__item--info ${className}`.trim()} title={label} role="status">
      <Icon name={icon} size={20} />
      <span className="ed-rail__label">{label}</span>
    </span>
  );
}
