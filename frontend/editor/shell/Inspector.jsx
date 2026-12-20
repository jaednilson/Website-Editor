import { HeaderControls } from '../ui/ControlTitle.jsx';
import { parseSel } from '../lib/headerDom.js';
import { useEffect } from 'react';
import { blockRename, childrenForDevice, elementName, errorDevicesFor, hasErrorIn, panelOf, parentTrail, renameProps, titleOf } from '../panels/index.js';
import { WindowEdit } from '../ui/index.js';
import { childHasDevices } from '../lib/deviceSync.js';
import { hasMobileLayer } from '../lib/mobileLayer.js';
import { isBlockOn, pageOf, setBlockOn } from '../lib/pageBlocks.js';

/**
 * Janela de edição (.window_edit) do elemento selecionado ("componente:tipo").
 * Os painéis recebem o conteúdo só do componente deles (draft/update/errors/limits)
 * e o rascunho de todos os componentes em `site` (ex.: cores do logotipo).
 */
export default function Inspector({
  selected, tab: tabId, child: childId, device, onDevice, deviceMode = null, onDeviceMode = null, onDeviceReset = null, restoreLabel, onRestore, onTab, onChild, onClose, ...panelProps
}) {
  const def = panelOf(selected);
  const preview = Boolean(def);
  useEffect(() => {
    if (!preview) return;
    const { dataset } = document.documentElement;
    // A página do editor fica sempre no formato do computador; o Mobile aparece na janela de celular (MobilePreview)
    dataset.edDevice = 'desktop';
    return () => { delete dataset.edDevice; };
  }, [device, preview]);
  if (!def) return null;

  // Erros de opções ocultas continuam sinalizados no respectivo dispositivo.
  const deviceErrors = new Set();
  const customName = elementName(selected, panelProps.site);
  const tabs = def.tabs.filter((t) => !t.visible || t.visible(panelProps.draft)).map((t) => {
    const children = t.children.map((c) => {
      const errorsByDevice = errorDevicesFor(c, panelProps.errors);
      errorsByDevice.forEach((errorDevice) => deviceErrors.add(errorDevice));
      const hasError = errorsByDevice.includes(device) || hasErrorIn(panelProps.errors, c.errorPrefixes);
      if (hasError && c.device) deviceErrors.add(c.device);
      return { ...c, hasError };
    });
    const visibleChildren = childrenForDevice({ ...t, children }, device)
      .filter((c) => !c.visible || c.visible(panelProps.draft, device));
    // Aba com o nome do elemento (ex.: "Serviços 2") segue o nome dado em Elementos desta página
    const label = customName && t.label === def.title ? customName : t.label;
    return { ...t, label, children: visibleChildren, hasError: visibleChildren.some((c) => c.hasError) };
  });

  const tab = tabs.find((t) => t.id === tabId) ?? tabs[0];
  const child = tab.children.find((c) => c.id === childId) ?? tab.children[0];
  const { Component } = child;

  // Janelas de bloco: botão Ativo/Desativado ao lado de Restaurar (o footer liga/desliga só nesta página).
  const { site, updateIn, pagePath } = panelProps;
  const page = pageOf(site);
  const blockId = def.blockId === 'contact' ? 'footer' : def.blockId;
  const blockOn = blockId && page ? isBlockOn(site, page, blockId, pagePath) : null;

  return (
    <WindowEdit
      title={titleOf(selected, panelProps.site) ?? def.title}
      blockActive={blockOn}
      onToggleBlock={blockOn === null ? null : () => setBlockOn(site, updateIn, page, blockId, !blockOn, pagePath)}
      tabs={tabs}
      tabId={tab.id}
      childId={child.id}
      onTab={onTab}
      onChild={onChild}
      device={device}
      onDevice={onDevice}
      deviceMode={deviceMode}
      onDeviceMode={onDeviceMode}
      onDeviceReset={onDeviceReset}
      // Camada Mobile (2026-12-15): todo ajuste de home/about/services/contact/footer/site tem versão Mobile
      deviceAware={childHasDevices(child) || hasMobileLayer(String(selected ?? '').split(':')[0])}
      deviceErrors={[...deviceErrors]}
      restoreLabel={restoreLabel}
      onRestore={onRestore}
      onClose={onClose}
      keepOrder={def.keepOrder}
      plainSingle={def.plainSingle}
      showSingleTab={def.showSingleTab}
      trail={parentTrail(selected, panelProps.site)}
      onNavigate={(key) => { const [comp, ...rest] = key.split(':'); panelProps.selectIn(comp, rest.join(':')); }}
    >
      {/* Nome do bloco (Config ⚙): textos das propriedades com o nome digitado no lugar do fixo */}
      {/* 'doc' (def.docTree): mesma árvore do Header (.edweb_title) + dicas em .edweb_wrap_info */}
      <HeaderControls.Provider value={parseSel(selected).component === 'header' ? true : def.docTree ? 'doc' : false}>
        <Component key={`${selected}-${tab.id}-${child.id}`} {...panelProps} device={device} deviceMode={deviceMode} {...(renameProps(child.props, blockRename(selected, panelProps.site)) ?? {})} />
      </HeaderControls.Provider>
    </WindowEdit>
  );
}
