import { Button } from '../ui/index.js';

/** Barra do modo edição. */
export default function Toolbar({ dirty, saving, notice, onCancel, onSave }) {
  const status = notice?.type === 'error'
    ? notice.text
    : dirty ? 'Alterações não salvas' : 'Clique em uma área destacada do header';

  return (
    <div className="ed-bar ed-toolbar" role="toolbar" aria-label="Modo edição">
      <span className="ed-toolbar__badge">Editando</span>
      <span className={`ed-toolbar__status${notice?.type === 'error' ? ' is-error' : ''}`} role="status">{status}</span>
      <Button variant="ghost" onClick={onCancel} disabled={saving}>Cancelar</Button>
      <Button variant="primary" icon="check" onClick={onSave} disabled={saving || !dirty}>
        {saving ? 'Salvando…' : 'Salvar e publicar'}
      </Button>
    </div>
  );
}
