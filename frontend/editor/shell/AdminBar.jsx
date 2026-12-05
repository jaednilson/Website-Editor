import { Button } from '../ui/index.js';
import GearButton from './GearButton.jsx';
import { DeployButton } from './DeployWindow.jsx';

/** Barra flutuante do modo visualização (usuário logado, site pronto para uso) + engrenagem ao lado. */
export default function AdminBar({ user, csrf, logoutUrl, notice, onEdit, onSettings, onDeploy, deployOpen }) {
  return (
    <div className="ed-dock ed-dock--right">
    <GearButton onClick={onSettings} />
    {onDeploy && <DeployButton onClick={onDeploy} active={deployOpen} />}
    <div className="ed-bar ed-adminbar" role="region" aria-label="Editor do site">
      {notice && <span className={`ed-notice ed-notice--${notice.type}`} role="status">{notice.text}</span>}
      <span className="ed-adminbar__user"><span className="ed-dot" aria-hidden="true" />{user}</span>
      <Button variant="primary" icon="edit" onClick={onEdit}>Editar site</Button>
      {/* Questionário de briefing → prompt (tela própria) */}
      <a className="ed-btn ed-btn--secondary" href="/briefing">Briefing</a>
      <form method="post" action={logoutUrl}>
        <input type="hidden" name="_csrf" value={csrf} />
        <Button variant="ghost" icon="logout" type="submit">Sair</Button>
      </form>
    </div>
    </div>
  );
}
