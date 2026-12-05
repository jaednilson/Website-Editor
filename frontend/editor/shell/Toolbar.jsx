import { Button } from '../ui/index.js';
import { NOT_FITTING_TEXT, useHeaderFits } from '../lib/useHeaderFits.js';
import GearButton from './GearButton.jsx';
import { DeployButton } from './DeployWindow.jsx';

/** Barra do modo edição + engrenagem (Configurações do site) ao lado. */
export default function Toolbar({ dirty, saving, notice, onCancel, onSave, onSettings, settingsOpen, onDeploy, deployOpen }) {
  const fits = useHeaderFits();
  const error = notice?.type === 'error';
  const info = notice?.type === 'info';
  const warning = !error && !info && !fits;
  const status = error || info
    ? notice.text
    : warning
      ? NOT_FITTING_TEXT
      : dirty ? 'Alterações não salvas' : 'Clique em uma área destacada da página';

  return (
    <div className="ed-dock">
    <GearButton onClick={onSettings} active={settingsOpen} />
    {onDeploy && <DeployButton onClick={onDeploy} active={deployOpen} />}
    <div className="ed-bar ed-toolbar" role="toolbar" aria-label="Modo edição">
      <span className="ed-toolbar__badge">Editando</span>
      <span className={`ed-toolbar__status${error ? ' is-error' : ''}${info ? ' is-info' : ''}${warning ? ' is-warning' : ''}`} role="status" title={warning || info ? status : undefined}>
        {warning ? '⚠ Header não cabe em uma linha — usando menu ☰' : status}
      </span>
      <Button variant="ghost" onClick={onCancel} disabled={saving}>Cancelar</Button>
      <Button variant="primary" icon="check" onClick={onSave} disabled={saving || !dirty}>
        {saving ? 'Salvando…' : 'Salvar e publicar'}
      </Button>
    </div>
    </div>
  );
}
