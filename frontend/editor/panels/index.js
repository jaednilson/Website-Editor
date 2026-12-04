import LogoPanel from './LogoPanel.jsx';
import NavPanel from './NavPanel.jsx';
import NavButtonsPanel from './NavButtonsPanel.jsx';
import PhonePanel from './PhonePanel.jsx';
import CtaPanel from './CtaPanel.jsx';
import BackgroundPanel from './BackgroundPanel.jsx';
import CssPanel from './CssPanel.jsx';

/**
 * Registro de áreas editáveis: data-ed-type (no template PHP) => painel.
 *  - sub:  painéis filhos (abrem dentro do painel pai, com voltar ←)
 *  - css:  chave do CSS personalizado do componente (HeaderStyles::SCOPES no PHP);
 *          gera automaticamente o subpainel "CSS personalizado"
 *  - errorPrefixes de um subpainel: marca o link com um ponto quando há erro lá dentro
 * Para tornar uma nova área editável: marque o HTML e registre aqui.
 */
export const PANELS = {
  background: { title: 'Fundo do header', Component: BackgroundPanel, css: 'header', cssLabel: 'no header inteiro' },
  logo: { title: 'Logotipo', Component: LogoPanel, css: 'logo', cssLabel: 'no logotipo' },
  nav: {
    title: 'Menu de navegação',
    Component: NavPanel,
    css: 'nav',
    cssLabel: 'no menu (container dos botões)',
    sub: [
      { id: 'buttons', title: 'Estilo dos botões', Component: NavButtonsPanel, errorPrefixes: ['navStyle', 'css.navLink'] },
    ],
  },
  phone: { title: 'Telefone', Component: PhonePanel, css: 'phone', cssLabel: 'no telefone' },
  cta: { title: 'Botão de ação', Component: CtaPanel, css: 'cta', cssLabel: 'no botão de ação' },
};

/** Subpainéis de um painel, incluindo o de CSS personalizado. */
export function subPanelsOf(def) {
  const subs = [...(def.sub ?? [])];
  if (def.css) {
    subs.push({
      id: 'css',
      title: 'CSS personalizado',
      Component: CssPanel,
      props: { scope: def.css, scopeLabel: def.cssLabel },
      errorPrefixes: [`css.${def.css}`],
    });
  }
  return subs;
}

/** Em qual área (painel) um erro do servidor deve ser mostrado. */
export function regionOfError(key) {
  const [head, scope] = key.split('.');
  if (head === 'navStyle') return 'nav';
  if (head === 'css') {
    if (scope === 'header') return 'background';
    if (scope === 'navLink') return 'nav';
    return scope;
  }
  return head === 'layout' ? null : head;
}
