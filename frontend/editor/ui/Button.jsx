import { Icon } from './Icon.jsx';

/** Botão padrão do editor. variant: primary | secondary | ghost | danger */
export function Button({ variant = 'secondary', icon, children, className = '', type = 'button', ...rest }) {
  return (
    <button type={type} className={`ed-btn ed-btn--${variant} ${className}`} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

/** Botão só com ícone: o rótulo vira aria-label e tooltip. */
export function IconButton({ icon, label, variant = 'ghost', className = '', ...rest }) {
  return (
    <button type="button" className={`ed-btn ed-btn--${variant} ed-btn--icon ${className}`} aria-label={label} title={label} {...rest}>
      <Icon name={icon} />
    </button>
  );
}
