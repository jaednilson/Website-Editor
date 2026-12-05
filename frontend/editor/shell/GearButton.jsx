import { Icon } from '../ui/Icon.jsx';

/** Engrenagem ao lado da barra do editor: abre as Configurações do site (cores, fontes, layout). */
export default function GearButton({ onClick, active = false }) {
  return (
    <button type="button" className={`ed-bar ed-gear${active ? ' is-active' : ''}`} onClick={onClick}
      aria-label="Configurações do site" title="Configurações do site (cores, fontes, layout)" aria-pressed={active}>
      <Icon name="gear" size={20} />
    </button>
  );
}
