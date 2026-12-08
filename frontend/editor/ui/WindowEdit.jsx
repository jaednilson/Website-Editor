import { useId, useRef } from 'react';
import { Icon } from './Icon.jsx';
import { useDetach } from '../shell/DetachedWindow.jsx';
import { openMobilePreview } from '../shell/MobilePreview.js';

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
 * keepOrder: abas mães na ordem recebida (senão, ordem alfabética).
 * plainSingle: aba filha única não aparece (nem como nome); aba mãe única não aparece;
 *              nomes das propriedades em negrito, a 7 px do controle (janelas do Header e do Banner).
 * trail: janelas mães ([{ key, title }], ex.: Banner › Container): navegação clicável; o X volta para a última.
 * onNavigate(key): abre uma janela do caminho.
 */
export function WindowEdit({
  title, tabs, tabId, childId, onTab, onChild, device, onDevice, deviceErrors = [],
  restoreLabel, onRestore, onClose, blockActive = null, onToggleBlock = null, children,
  keepOrder = false, plainSingle = false, trail = null, onNavigate = null,
}) {
  const id = useId();
  const parentTitle = trail?.length ? trail[trail.length - 1].title : null;
  const tab = tabs.find((t) => t.id === tabId) ?? tabs[0];
  const child = tab.children.find((c) => c.id === childId) ?? tab.children[0];
  const single = tab.children.length === 1;
  const showChildTabs = !single || !child.device;
  const plainChild = plainSingle && single && !child.device;
  const panelId = `${id}-panel`;
  const { detached, toggle: toggleDetach } = useDetach();
  const hideMae = plainSingle && tabs.length === 1;
  // Aba filha única (plainSingle): sem nome nenhum, o painel começa direto nos controles.
  const labelId = plainChild ? (hideMae ? null : `${id}-mae-${tab.id}`) : showChildTabs ? `${id}-filho-${child.id}` : `${id}-mae-${tab.id}`;

  return (
    <aside className={`window_edit${plainSingle ? ' window_edit--std' : ''}`} aria-label={`Editar ${title}`}>
      <div className="window_edit__head">
        <h2 className="window_edit__title">
          {trail?.length > 0 && (
            <nav className="window_edit__trail" aria-label="Caminho">
              {trail.map((t) => (
                <span key={t.key} className="window_edit__parent">
                  <button type="button" className="window_edit__crumb" onClick={() => onNavigate?.(t.key)}
                    title={`Ir para ${t.title}`}>{t.title}</button>
                  <span aria-hidden="true">›</span>
                </span>
              ))}
            </nav>
          )}
          <span aria-current="page">{title}</span>
        </h2>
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
                  aria-label={label} aria-pressed={device === id}
                  // Mobile: abre também a janela de celular (390 × 844); a página aberta continua no formato do computador
                  onClick={() => { onDevice(id); if (id === 'mobile') openMobilePreview(); }}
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
            title={parentTitle ? `Voltar para ${parentTitle} (Esc)` : 'Fechar janela (Esc)'}
            aria-label={parentTitle ? `Voltar para ${parentTitle}` : 'Fechar janela'}>
            <Icon name="close" size={16} />
          </button>
        </div>
      </div>

      {/* Abas mães em ordem alfabética (pedido do usuário, 2026-12-05), exceto nas janelas com
          ordem própria (keepOrder: Header, pedido de 2026-12-07) */}
      {!hideMae && (
        <Abas className="abas_mae" label={`Seções de ${title}`} items={keepOrder ? tabs : [...tabs].sort((a, b) => a.label.localeCompare(b.label, 'pt'))} active={tab.id}
          onSelect={onTab} controls={panelId} idBase={`${id}-mae`} />
      )}

      {showChildTabs && !plainChild && (
        <Abas className="abas_filhos" label={`Opções de ${tab.label}`} items={tab.children} active={child.id}
          onSelect={onChild} controls={panelId} idBase={`${id}-filho`} />
      )}

      <div className="window_edit__body" role={labelId && !hideMae ? 'tabpanel' : 'region'} id={panelId}
        aria-labelledby={labelId ?? undefined} aria-label={labelId ? undefined : title}>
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
