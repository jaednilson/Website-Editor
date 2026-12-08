import { createContext, useContext } from 'react';
import { Icon } from '../ui/Icon.jsx';

/**
 * .window_tool (2026-12-08): faixa horizontal fixa no rodapé da .window_edit, para botões do editor:
 * Configurações do site (engrenagem), Deploy (subir o projeto; só no computador local), Restaurar (ícone; desfaz o que
 * esta janela alterou desde que foi aberta) e Salvar (salva e publica).
 * Os mesmos botões continuam na coluna da esquerda, por enquanto.
 * As ações vêm do EditorApp por contexto (funciona também na janela destacada, que é um portal).
 */
export const WindowToolCtx = createContext(null);

export function WindowTool({ restoreLabel = null, onRestore = null }) {
  const t = useContext(WindowToolCtx);
  if (!t) return null;
  return (
    <div className="window_tool" role="toolbar" aria-label="Ferramentas do editor">
      <button type="button" className={`window_tool__btn${t.settingsOpen ? ' is-active' : ''}`} onClick={t.onSettings}
        aria-pressed={t.settingsOpen} title="Configurações do site (cores, fontes, layout)" aria-label="Configurações do site">
        <Icon name="gear" size={18} />
      </button>
      {t.onDeploy && (
        <button type="button" className={`window_tool__btn${t.deployOpen ? ' is-active' : ''}`} onClick={t.onDeploy}
          aria-pressed={t.deployOpen} title="Deploy: subir o projeto para o host (cPanel)" aria-label="Deploy">
          <Icon name="cloudUp" size={18} />
          <span>Deploy</span>
        </button>
      )}
      {onRestore && (
        <button type="button" className="window_tool__btn window_tool__btn--restore" onClick={onRestore} disabled={!restoreLabel}
          title={restoreLabel ? `Restaurar como estava ao abrir a janela: ${restoreLabel}` : 'Restaurar: nada alterado nesta janela'}
          aria-label={restoreLabel ? `Restaurar: ${restoreLabel}` : 'Restaurar (nada alterado nesta janela)'}>
          <Icon name="undo" size={18} />
        </button>
      )}
      <button type="button" className="window_tool__btn window_tool__btn--save" onClick={t.onSave} disabled={t.saving || !t.dirty}
        title={t.dirty ? 'Salvar e publicar as alterações' : 'Nada para salvar'}>
        <Icon name="check" size={18} />
        <span>{t.saving ? 'Salvando…' : 'Salvar'}</span>
      </button>
    </div>
  );
}
