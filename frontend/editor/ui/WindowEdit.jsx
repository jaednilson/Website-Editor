import { useId, useRef } from 'react';
import { Icon } from './Icon.jsx';
import { WindowTitle } from './WindowTitle.jsx';
import { useDetach } from '../shell/DetachedWindow.jsx';
import { openMobilePreview } from '../shell/MobilePreview.js';
import { WindowTool } from '../shell/WindowTool.jsx';

const DEVICES = [
  { id: 'desktop', label: 'Desktop' },
  { id: 'mobile', label: 'Mobile' },
];
// Seletor All | Desktop | Mobile (onDeviceMode): onde a mudança vale (lib/deviceSync.js)
const MODES = [
  { id: 'all', label: 'All', title: 'All: a mudança vale para Desktop e Mobile' },
  { id: 'desktop', label: 'Desktop', title: 'Desktop: a mudança vale só para o computador' },
  { id: 'mobile', label: 'Mobile', title: 'Mobile: a mudança vale só para o celular' },
];

/**
 * Padrão da janela de edição de qualquer elemento do site.
 *
 *  .window_edit   janela (título, dispositivo e fechar; Restaurar fica na .window_tool, ao lado do Salvar)
 *  .abas_mae      abas principais (ex.: Estilo | Conteúdo), alternam entre si
 *  .abas_filhos   abas filhas da aba mãe ativa (ex.: Estilo dos botões | CSS personalizado)
 *  corpo          conteúdo da aba filha ativa
 *
 * tabs: [{ id, label, hasError?, children: [{ id, label, hasError? }] }]
 * blockActive/onToggleBlock: janelas de bloco têm o botão Ativo/Desativado no cabeçalho.
 * restoreLabel/onRestore: ícone Restaurar na .window_tool (restoreLabel = o que foi alterado nesta janela; null = nada).
 *   Sem onRestore (ex.: Projeto Update) o ícone não aparece.
 * keepOrder: abas mães na ordem recebida (senão, ordem alfabética).
 * plainSingle: aba filha única não aparece (nem como nome); aba mãe única não aparece;
 *              nomes das propriedades em negrito, a 7 px do controle (janelas do Header e do Banner).
 * trail: janelas mães ([{ key, title }], ex.: Banner › Container): navegação clicável; o X volta para a última.
 * onNavigate(key): abre uma janela do caminho.
 */
export function WindowEdit({
  title, tabs, tabId, childId, onTab, onChild, device, onDevice, deviceErrors = [],
  deviceMode = null, onDeviceMode = null, onDeviceReset = null, deviceAware = true,
  restoreLabel, onRestore, onClose, blockActive = null, onToggleBlock = null, children,
  keepOrder = false, plainSingle = false, showSingleTab = false, trail = null, onNavigate = null,
}) {
  const id = useId();
  const parentTitle = trail?.length ? trail[trail.length - 1].title : null;
  const tab = tabs.find((t) => t.id === tabId) ?? tabs[0];
  const child = tab.children.find((c) => c.id === childId) ?? tab.children[0];
  const single = tab.children.length === 1;
  // .abas_filhos só com mais de uma opção (2026-12-14): uma opção só (ex.: Testimonials › Subtítulo › Texto) não vira botão
  const showChildTabs = !single;
  const plainChild = single;
  const panelId = `${id}-panel`;
  const { detached, toggle: toggleDetach } = useDetach();
  const hideMae = plainSingle && tabs.length === 1 && !showSingleTab;
  // Aba filha única (plainSingle): sem nome nenhum, o painel começa direto nos controles.
  const labelId = showChildTabs ? `${id}-filho-${child.id}` : (hideMae ? null : `${id}-mae-${tab.id}`);

  return (
    <aside className={`window_edit${plainSingle ? ' window_edit--std' : ''}`} aria-label={`Editar ${title}`}>
      <div className="window_edit__head">
        {/* Bolinha: copia o caminho completo, com a aba mãe e a filha abertas (2026-12-14); o cabeçalho não muda */}
        <WindowTitle title={title} trail={trail} onNavigate={onNavigate}
          tabs={[...(hideMae ? [] : [tab.label]), ...(plainChild ? [] : [child.label])]} />
        <div className="window_edit__actions">
          {onToggleBlock && (
            <button type="button" className={`window_edit__btn window_edit__btn--active${blockActive ? ' is-on' : ' is-off'}`}
              onClick={onToggleBlock} aria-pressed={blockActive}
              title={blockActive ? 'Ativo: o bloco aparece no site. Clique para desativar.' : 'Desativado: o bloco não aparece no site (Faixa Fina). Clique para ativar.'}
              aria-label={blockActive ? `${title}: ativo (clique para desativar)` : `${title}: desativado (clique para ativar)`}>
              <Icon name={blockActive ? 'eye' : 'eyeOff'} size={16} />
            </button>
          )}
          {onDeviceMode ? (
            <div className="window_edit__devices" role="group" aria-label="Onde a mudança vale">
              {MODES.map(({ id, label, title: tip }) => {
                const hasError = id !== 'all' && deviceErrors.includes(id);
                // Aba sem campo por dispositivo: All fixo (vale para os dois)
                const fixed = !deviceAware;
                const pressed = fixed ? id === 'all' : deviceMode === id;
                return (
                  <button key={id} type="button" className="window_edit__btn window_edit__btn--device"
                    aria-label={label} aria-pressed={pressed} disabled={fixed && id !== 'all'}
                    onClick={() => { if (fixed) return; onDeviceMode(id); if (id === 'mobile') openMobilePreview(); }}
                    title={fixed ? 'Esta aba vale para Desktop e Mobile (All)' : hasError ? `${label} (há erros nas configurações)` : tip}
                    aria-description={hasError ? 'Há erros nas configurações' : undefined}>
                    <Icon name={id} />
                    {hasError && <span className="window_edit__error window_edit__device-error" aria-hidden="true" />}
                  </button>
                );
              })}
              {onDeviceReset && (
                <>
                  <span className="window_edit__devices-sep" aria-hidden="true" />
                  <button type="button" className="window_edit__btn window_edit__btn--device window_edit__btn--reset"
                    aria-label="Reset: Mobile igual ao Desktop" title="Reset: o Mobile deste elemento volta a ficar igual ao Desktop"
                    onClick={() => {
                      if (window.confirm(`O Mobile de "${title}" vai voltar a ficar igual ao Desktop. Continuar?`)) onDeviceReset();
                    }}>
                    <Icon name="reset" />
                  </button>
                </>
              )}
            </div>
          ) : (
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
          )}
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
      <WindowTool restoreLabel={restoreLabel} onRestore={onRestore} />
    </aside>
  );
}

/** Fileira de abas acessível (setas ← → / Home / End). Usada por .abas_mae e .abas_filhos. */
/** lead (opcional): conteúdo dentro do .abas_filhos, antes das abas (ex.: o item do slide em edição). */
export function Abas({ className, label, items, active, onSelect, controls, idBase, lead = null }) {
  const refs = useRef({});

  const onKeyDown = (e) => {
    if (e.target.getAttribute('role') !== 'tab') return; // teclas do lead (ex.: alça ⠿) não trocam de aba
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
      {lead}
      {items.map((t) => (
        <button
          key={t.id}
          ref={(el) => { refs.current[t.id] = el; }}
          type="button"
          role="tab"
          id={`${idBase}-${t.id}`}
          className={`${className.split(" ")[0]}__tab${t.icon ? ` ${className.split(" ")[0]}__tab--icon` : ''}`} /* só a classe principal (sem modificadores) */
          title={t.icon ? t.label : undefined}
          aria-label={t.icon ? t.label : undefined}
          aria-selected={t.id === active}
          aria-controls={controls}
          tabIndex={t.id === active ? 0 : -1}
          onClick={() => onSelect(t.id)}
        >
          {/* icon: aba só com ícone (ex.: ⚙ Config do bloco), quadrada e sempre a primeira da direita */}
          {t.icon ? <Icon name={t.icon} size={18} /> : <span>{t.label}</span>}
          {t.hasError && <span className="window_edit__error" title="Há erros aqui" aria-label="(com erro)" />}
        </button>
      ))}
    </div>
  );
}
