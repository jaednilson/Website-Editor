import { RailInfo, RailItem, SideRail } from './SideRail.jsx';

/**
 * Modo visualização (usuário logado): coluna flutuante à esquerda, centralizada na altura —
 * Editar site, Configurações do site, Subir projeto, Briefing, usuário e Sair (ver SideRail).
 */
export default function AdminBar({ user, version, setupUrl, csrf, logoutUrl, notice, onEdit, onSettings, onDeploy, deployOpen }) {
  return (
    <>
      <SideRail label="Editor do site">
        <RailItem icon="edit" label="Editar site" onClick={onEdit} primary />
        <RailItem icon="gear" label="Configurações do site" title="Configurações do site (cores, fontes, layout)"
          onClick={onSettings} className="ed-rail__item--gear" />
        {onDeploy && <RailItem icon="cloudUp" label="Subir projeto" title="Subir projeto para o host (cPanel)" onClick={onDeploy} active={deployOpen} />}
        {/* Configuração do projeto (nome, domínio, e-mails, cPanel): só no computador local */}
        {setupUrl && <RailItem icon="tree" label="Configuração do projeto" title="Configuração do projeto (nome, domínio, e-mails, cPanel)" href={setupUrl} />}
        {/* Questionário de briefing → prompt (tela própria) */}
        <RailItem icon="doc" label="Briefing" href="/briefing" />
        <span className="ed-rail__sep" aria-hidden="true" />
        <RailInfo icon="user" label={user} />
        {version && <RailInfo icon="gear" label={`Edweb ${version}`} className="ed-rail__version" />}
        <form method="post" action={logoutUrl} className="ed-rail__form">
          <input type="hidden" name="_csrf" value={csrf} />
          <RailItem icon="logout" label="Sair" type="submit" />
        </form>
      </SideRail>
      {notice && <div className="ed-rail-notice" role="status"><span className={`ed-notice ed-notice--${notice.type}`}>{notice.text}</span></div>}
    </>
  );
}
