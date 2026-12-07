import { useId, useRef } from 'react';
import { Icon } from './Icon.jsx';
import { useDetach } from '../shell/DetachedWindow.jsx';

const DEVICES = [
  { id: 'desktop', label: 'Desktop' },
  { id: 'mobile', label: 'Mobile' },
];

/**
 * Padrão da janela de edição de qualquer elemento do site.
 *
 *  .window_edit   janela (título, restaurar, dispositivo e fechar)
 *  .abas_mae      abas principais (ex.: Estilo | Conteúdo), alternam entre si
 *  .abas_filhos   abas filhas da aba mãe ativa (ex.: Estilo dos botões | CSS personalizado)
 *  corpo          conteúdo da aba filha ativa
 *
 * tabs: [{ id, label, hasError?, children: [{ id, label, hasError? }] }]
 * blockActive/onToggleBlock: janelas de bloco têm o botão Ativo/Desativado ao lado de Restaurar.
 * restoreLabel: o que foi alterado nesta janela (null = nada para restaurar).
 */
export function WindowEdit({
  title, tabs, tabId, childId, onTab, onChild, device, onDevice, deviceErrors = [],
  restoreLabel, onRestore, onClose, blockActive = null, onToggleBlock = null, children,
}) {
  const id = useId();
  const tab = tabs.find((t) => t.id === tabId) ?? tabs[0];
  const child = tab.children.find((c) => c.id === childId) ?? tab.children[0];
  const showChildTabs = tab.children.length > 1 || !child.device;
  const panelId = `${id}-panel`;
  const { detached, toggle: toggleDetach } = useDetach();
  const labelId = showChildTabs ? `${id}-filho-${child.id}` : `${id}-mae-${tab.id}`;

  return (
    <aside className="window_edit" aria-label={`Editar ${title}`}>
      <div className="window_edit__head">
        <h2 className="window_edit__title">{title}</h2>
        <div className="window_edit__actions">
          <button type="button" className="window_edit__btn window_edit__btn--undo" onClick={onRestore} disabled={!restoreLabel}
            title={restoreLabel ? `Restaurar como estava ao abrir a janela: ${restoreLabel}` : 'Nada alterado nesta janela'}
            aria-label={restoreLabel ? `Restaurar: ${restoreLabel}` : 'Restaurar (nada alterado nesta janela)'}>
            <Icon name="undo" size={16} />
            <span>Restaurar</span>
          </button>
          {onToggleBlock && (
            <button type="button" className={`window_edit__btn window_edit__btn--active${blockActive ? ' is-on' : ' is-off'}`}
              onClick={onToggleBlock} aria-pressed={blockActive}
              title={blockActive ? 'Ativo: o bloco aparece no site. Clique para desativar.' : 'Desativado: o bloco não aparece no site (Faixa Fina). Clique para ativar.'}
              aria-label={blockActive ? `${title}: ativo (clique para desativar)` : `${title}: desativado (clique para ativar)`}>
              <Icon name={blockActive ? 'eye' : 'eyeOff'} size={16} />
            </button>
          )}
          <div className="window_edit__devices" role="group" aria-label="Configurações por dispositivo">
            {DEVICES.map(({ id, label }) => {
              const hasError = deviceErrors.includes(id);
              return (
                <button key={id} type="button" className="window_edit__btn window_edit__btn--device"
                  aria-label={label} aria-pressed={device === id} onClick={() => onDevice(id)}
                  title={hasError ? `${label} (há erros nas configurações)` : label}
                  aria-description={hasError ? 'Há erros nas configurações' : undefined}>
                  <Icon name={id} />
                  {hasError && <span className="window_edit__error window_edit__device-error" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          {toggleDetach && (
            <button type="button" className="window_edit__btn window_edit__btn--detach" onClick={toggleDetach} aria-pressed={detached}
              title={detached ? 'Encaixar no site (a janela volta para dentro do site)' : 'Destacar janela (abre numa janela própria para levar a outro monitor)'}
              aria-label={detached ? 'Encaixar janela no site' : 'Destacar janela'}>
              <Icon name="dock" size={16} />
            </button>
          )}
          <button type="button" className="window_edit__btn window_edit__btn--close" onClick={onClose}
            title="Fechar janela (Esc)" aria-label="Fechar janela">
            <Icon name="close" size={16} />
          </button>
        </div>
      </div>

      {/* Por enquanto: abas mães sempre em ordem alfabética (pedido do usuário, 2026-12-05) */}
      <Abas className="abas_mae" label={`Seções de ${title}`} items={[...tabs].sort((a, b) => a.label.localeCompare(b.label, 'pt'))} active={tab.id}
        onSelect={onTab} controls={panelId} idBase={`${id}-mae`} />

      {showChildTabs && (
        <Abas className="abas_filhos" label={`Opções de ${tab.label}`} items={tab.children} active={child.id}
          onSelect={onChild} controls={panelId} idBase={`${id}-filho`} />
      )}

      <div className="window_edit__body" role="tabpanel" id={panelId} aria-labelledby={labelId}>
        {children}
      </div>
    </aside>
  );
}

/** Fileira de abas acessível (setas ← → / Home / End). Usada por .abas_mae e .abas_filhos. */
function Abas({ className, label, items, active, onSelect, controls, idBase }) {
  const refs = useRef({});

  const onKeyDown = (e) => {
    const i = items.findIndex((t) => t.id === active);
    const next = {
      ArrowRight: (i + 1) % items.length,
      ArrowLeft: (i - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    onSelect(items[next].id);
    refs.current[items[next].id]?.focus();
  };

  return (
    <div className={className} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {items.map((t) => (
        <button
          key={t.id}
          ref={(el) => { refs.current[t.id] = el; }}
          type="button"
          role="tab"
          id={`${idBase}-${t.id}`}
          className={`${className}__tab`}
          aria-selected={t.id === active}
          aria-controls={controls}
          tabIndex={t.id === active ? 0 : -1}
          onClick={() => onSelect(t.id)}
        >
          <span>{t.label}</span>
          {t.hasError && <span className="window_edit__error" title="Há erros aqui" aria-label="(com erro)" />}
        </button>
      ))}
    </div>
  );
}
