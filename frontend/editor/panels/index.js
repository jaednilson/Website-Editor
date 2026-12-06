import { HEADER_PANELS, headerRegionOf } from './header.js';
import { HOME_PANELS, homeRegionOf } from './home/index.js';
import { ABOUT_PANELS, aboutRegionOf } from './about/index.js';
import { FOOTER_PANELS, footerRegionOf } from './footer.js';
import { SERVICES_PANELS, servicesRegionOf } from './services/index.js';
import { CONTACT_PANELS, contactRegionOf } from './contact/index.js';
import { SITE_PANELS, siteRegionOf } from './site.js';
import { parseSel } from '../lib/headerDom.js';

/**
 * Registro das janelas de edição (.window_edit), por componente da página:
 *   PANELS[componente][data-ed-type] => janela
 * Padrão para todo elemento:
 *  - title:      nome do elemento (topo da janela, com Restaurar e Fechar)
 *  - tabs:       abas mãe (.abas_mae) — primeiro o conteúdo/"Elementos";
 *                "Estilo" é SEMPRE a última aba mãe, em qualquer janela
 *  - children:   abas filhas (.abas_filhos) da aba mãe; cada uma abre um painel
 *                (quando o elemento muda entre telas: "Desktop" | "Mobile")
 *  - errorPrefixes: campos do servidor que pertencem à aba (marca a aba com erro)
 *  - defaultTab: aba mãe aberta ao selecionar o elemento
 * Para tornar uma nova área editável: marque o HTML (data-ed-type) e registre aqui.
 */
export const PANELS = {
  header: HEADER_PANELS,
  home: HOME_PANELS,
  about: ABOUT_PANELS,
  services: SERVICES_PANELS,
  contact: CONTACT_PANELS,
  site: SITE_PANELS,
  footer: FOOTER_PANELS,
};

const REGION_OF = {
  header: headerRegionOf,
  home: homeRegionOf,
  about: aboutRegionOf,
  services: servicesRegionOf,
  contact: contactRegionOf,
  site: siteRegionOf,
  footer: footerRegionOf,
};

export const hasErrorIn = (errors, prefixes = []) =>
  Object.keys(errors).some((k) => prefixes.some((p) => k === p || k.startsWith(p + '.')));

/** Janela de uma seleção ("componente:tipo"). */
export function panelOf(key) {
  const { component, type } = parseSel(key);
  return PANELS[component]?.[type] ?? null;
}

/**
 * Onde a janela abre ao selecionar um elemento: na primeira aba com erro;
 * senão na aba padrão do elemento. Retorna { selected, tab, child }.
 */
export function initialView(selected, allErrors) {
  const def = panelOf(selected);
  if (!def) return { selected, tab: null, child: null };
  const errors = allErrors[parseSel(selected).component] ?? {};
  for (const tab of def.tabs) {
    const child = tab.children.find((c) => hasErrorIn(errors, c.errorPrefixes));
    if (child) return { selected, tab: tab.id, child: child.id };
  }
  const tab = def.tabs.find((t) => t.id === def.defaultTab) ?? def.tabs[0];
  return { selected, tab: tab.id, child: tab.children[0].id };
}

/** Em qual elemento (data-ed-type) de um componente um campo/erro pertence. */
export function regionOfError(component, key) {
  return REGION_OF[component]?.(key) ?? null;
}
