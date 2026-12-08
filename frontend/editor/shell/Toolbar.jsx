import { NOT_FITTING_TEXT, useHeaderFits } from '../lib/useHeaderFits.js';
import { RailInfo, RailItem, SideRail } from './SideRail.jsx';

/**
 * Modo edição: tudo na coluna flutuante à esquerda (SideRail), para não atrapalhar a edição —
 * Salvar e publicar, Cancelar, Configurações do site, Subir projeto e o estado ("Editando").
 * Erros e avisos aparecem também num balão ao lado da coluna, sem precisar passar o mouse.
 */
export default function Toolbar({ dirty, saving, notice, onCancel, onSave, onSettings, settingsOpen, onDeploy, deployOpen }) {
  const fits = useHeaderFits();
  const error = notice?.type === 'error';
  const info = notice?.type === 'info';
  const warning = !error && !info && !fits;
  const status = error || info
    ? notice.text
    : warning
      ? NOT_FITTING_TEXT
      : dirty ? 'Alterações não salvas' : 'Editando: clique em uma área destacada da página';
  const tone = error ? 'error' : warning ? 'warning' : info ? 'info' : dirty ? 'dirty' : 'idle';

  return (
    <>
      <SideRail label="Modo edição">
        <RailInfo icon="edit" label={status} className={`ed-rail__status ed-rail__status--${tone}`} />
        <span className="ed-rail__sep" aria-hidden="true" />
        <RailItem icon="check" label={saving ? 'Salvando…' : 'Salvar e publicar'} onClick={onSave}
          disabled={saving || !dirty} primary />
        <RailItem icon="close" label="Cancelar" title="Cancelar (sair da edição sem salvar)" onClick={onCancel} disabled={saving} />
        <span className="ed-rail__sep" aria-hidden="true" />
        <RailItem icon="gear" label="Configurações do site" title="Configurações do site (cores, fontes, layout)"
          onClick={onSettings} active={settingsOpen} className="ed-rail__item--gear" />
        {onDeploy && <RailItem icon="cloudUp" label="Subir projeto" title="Subir projeto para o host (cPanel)" onClick={onDeploy} active={deployOpen} />}
      </SideRail>
      {(error || warning || info) && (
        <div className="ed-rail-notice" role="status">
          <span className={`ed-notice ed-notice--${error ? 'error' : 'warning'}`}>
            {warning ? '⚠ Header não cabe em uma linha — usando menu ☰' : status}
          </span>
        </div>
      )}
    </>
  );
}
