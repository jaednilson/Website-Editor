import LogoPanel from './LogoPanel.jsx';
import LogoMobilePanel from './LogoMobilePanel.jsx';
import LogoStylePanel from './LogoStylePanel.jsx';
import NavPanel from './NavPanel.jsx';
import NavButtonsPanel from './NavButtonsPanel.jsx';
import PhonePanel from './PhonePanel.jsx';
import CtaPanel from './CtaPanel.jsx';
import BackgroundPanel from './BackgroundPanel.jsx';
import CssPanel from './CssPanel.jsx';
import ElementsPanel from './ElementsPanel.jsx';
import CtaStylePanel from './CtaStylePanel.jsx';
import PhoneModelsPanel from './PhoneModelsPanel.jsx';
import SearchPanel from './SearchPanel.jsx';

/** Aba filha padrão de CSS personalizado de um componente (HeaderStyles::SCOPES no PHP). */
const cssTab = (scope, scopeLabel, extra = {}) => ({
  id: 'css',
  label: 'CSS personalizado',
  Component: CssPanel,
  props: { scope, scopeLabel, ...extra },
  errorPrefixes: [`css.${scope}`],
});

/**
 * Registro das janelas de edição (.window_edit): data-ed-type (no template PHP) => janela.
 * Padrão para todo elemento:
 *  - title:      nome do elemento (topo da janela, com voltar e fechar)
 *  - tabs:       abas mãe (.abas_mae) — primeiro o conteúdo/"Elementos";
 *                "Estilo" é SEMPRE a última aba mãe, em qualquer janela
 *  - children:   abas filhas (.abas_filhos) da aba mãe; cada uma abre um painel
 *                (quando o elemento muda entre telas: "Desktop" | "Mobile")
 *  - errorPrefixes: campos do servidor que pertencem à aba (marca a aba com erro)
 *  - defaultTab: aba mãe aberta ao selecionar o elemento
 * Para tornar uma nova área editável: marque o HTML e registre aqui.
 */
export const PANELS = {
  background: {
    title: 'Fundo do header',
    defaultTab: 'elements',
    tabs: [
      {
        id: 'elements',
        label: 'Elementos',
        children: [
          { id: 'list', label: 'Adicionar ou remover', Component: ElementsPanel, errorPrefixes: ['elements'] },
        ],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          { id: 'fill', label: 'Cor e imagem', Component: BackgroundPanel, errorPrefixes: ['background'] },
          cssTab('header', 'no header inteiro'),
        ],
      },
    ],
  },
  logo: {
    title: 'Logotipo',
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Update logo',
        children: [
          { id: 'desktop', label: 'Desktop', Component: LogoPanel, errorPrefixes: ['logo.image', 'logo.alt', 'logo.text'] },
          { id: 'mobile', label: 'Mobile', Component: LogoMobilePanel, errorPrefixes: ['logo.imageMobile'] },
        ],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          {
            id: 'desktop', label: 'Desktop', Component: LogoStylePanel, props: { device: 'desktop' },
            errorPrefixes: ['logo.displayHeight', 'css.logo'],
          },
          {
            id: 'mobile', label: 'Mobile', Component: LogoStylePanel, props: { device: 'mobile' },
            errorPrefixes: ['logo.displayHeightMobile', 'css.logoMobile'],
          },
        ],
      },
    ],
  },
  nav: {
    title: 'Menu de navegação',
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Menu de navegação',
        children: [
          { id: 'items', label: 'Itens do menu', Component: NavPanel, errorPrefixes: ['nav'] },
        ],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          { id: 'buttons', label: 'Estilo dos botões', Component: NavButtonsPanel, errorPrefixes: ['navStyle', 'navCurrent'] },
          cssTab('nav', 'no menu', {
            tip: 'Para estilizar os botões, escreva as regras dentro de & a { … } (e & a:hover { … } para o hover).',
            placeholder: 'gap: 8px;\n\n& a {\n  letter-spacing: .03em;\n}\n\n& a:hover {\n  opacity: .85;\n}',
          }),
        ],
      },
    ],
  },
  search: {
    title: 'Busca',
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Busca',
        children: [{ id: 'text', label: 'Texto e destino', Component: SearchPanel, errorPrefixes: ['search'] }],
      },
      { id: 'style', label: 'Estilo', children: [cssTab('search', 'no campo de busca')] },
    ],
  },
  phone: {
    title: 'Telefone',
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Telefone',
        children: [{ id: 'number', label: 'Número e texto', Component: PhonePanel, errorPrefixes: ['phone.label', 'phone.number'] }],
      },
      {
        id: 'models',
        label: 'Modelos',
        children: [{ id: 'pick', label: 'Escolher modelo', Component: PhoneModelsPanel, errorPrefixes: ['phone.model', 'phone.caption'] }],
      },
      { id: 'style', label: 'Estilo', children: [cssTab('phone', 'no telefone')] },
    ],
  },
  cta: {
    title: 'Botão de ação',
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Botão de ação',
        children: [{ id: 'link', label: 'Texto e link', Component: CtaPanel, errorPrefixes: ['cta'] }],
      },
      {
        id: 'style',
        label: 'Estilo',
        // Mesmos parâmetros dos botões do menu (componente ButtonStylePanel).
        children: [
          { id: 'button', label: 'Estilo do botão', Component: CtaStylePanel, errorPrefixes: ['ctaStyle'] },
          cssTab('cta', 'no botão de ação'),
        ],
      },
    ],
  },
};

export const hasErrorIn = (errors, prefixes = []) =>
  Object.keys(errors).some((k) => prefixes.some((p) => k === p || k.startsWith(p + '.')));

/**
 * Onde a janela abre ao selecionar um elemento: na primeira aba com erro;
 * senão na aba padrão do elemento. Retorna { selected, tab, child }.
 */
export function initialView(selected, errors) {
  const def = PANELS[selected];
  if (!def) return { selected, tab: null, child: null };
  for (const tab of def.tabs) {
    const child = tab.children.find((c) => hasErrorIn(errors, c.errorPrefixes));
    if (child) return { selected, tab: tab.id, child: child.id };
  }
  const tab = def.tabs.find((t) => t.id === def.defaultTab) ?? def.tabs[0];
  return { selected, tab: tab.id, child: tab.children[0].id };
}

/** Em qual elemento (janela) um erro do servidor deve ser mostrado. */
export function regionOfError(key) {
  const [head, scope] = key.split('.');
  if (head === 'navStyle') return 'nav';
  if (head === 'ctaStyle') return 'cta';
  if (head === 'navCurrent') return 'nav';
  if (head === 'elements') return 'background';
  if (head === 'css') {
    if (scope === 'header') return 'background';
    if (scope.startsWith('logo')) return 'logo';
    return scope;
  }
  return head === 'layout' ? null : head;
}
