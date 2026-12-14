/** Janelas de edição do componente "contact" (página /contact), no mesmo padrão da About/Services. */
import { I, blockCss, blockWindow } from '../home/index.js';
import { BlockButtonStylePanel } from '../home/parts.jsx';
import { listTextColorsTab, textColorChild } from '../home/TextColorPanel.jsx';
import { ABOUT_PANELS, colorChild, headLayout, headTexts } from '../about/index.js';
import { CaptchaImagePanel, CaptchaStylesPanel } from './CaptchaPanels.jsx';
import { FormInfoPanel, FormLabelsPanel, FormSendPanel, FormServicesPanel, FormSocialPanel, FormSubmitPanel } from './ContactPagePanels.jsx';

const FIELDS = 'M4 5h16v4H4zM4 12h16v7H4zM7 7h.01';

export const CONTACT_PANELS = {
  // Topo da página: igual ao da About (h1, subtítulo, trilha, fundo, SEO)
  hero: ABOUT_PANELS.hero,
  'hero-nav': ABOUT_PANELS['hero-nav'],
  'hero-title': ABOUT_PANELS['hero-title'],
  'hero-subtitle': ABOUT_PANELS['hero-subtitle'],

  // ---------- Formulário de contato ----------
  form: blockWindow({
    title: 'Formulário de contato',
    block: 'form',
    container: ['title', 'subtitle'], // o botão de envio faz parte do formulário
    elements: [
      { id: 'form-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: I.title },
      { id: 'form-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'form.subtitleVisible', icon: I.subtitle },
      { id: 'form-fields', name: 'Campos', desc: 'Nome, e-mail, telefone, serviço de interesse e mensagem.', fixed: true, icon: FIELDS },
      { id: 'form-button', name: 'Botão de envio', desc: (d) => `"${d.form.labels.submit}"`, fixed: true, icon: I.button },
      { id: 'form-info', name: 'Informações de contato', desc: (d) => `${d.form.info.length} contato(s) e ${d.form.social.length} rede(s) social(is), ao lado do formulário.`, path: 'form.infoVisible', icon: I.contact },
    ],
    blockChildren: [colorChild('form'), headLayout('form', 'campos', false)],
    // Envio antes de Estilo (Estilo é sempre a última aba)
    extraTabs: [{ id: 'send', label: 'Envio', children: [{ id: 'mail', label: 'Destino e mensagens', Component: FormSendPanel, errorPrefixes: ['form.recipient', 'form.successMessage', 'form.errorMessage'] }] }],
  }),
  ...headTexts('form'),
  'form-fields': {
    title: 'Campos do formulário',
    defaultTab: 'fields',
    tabs: [
      {
        id: 'fields',
        label: 'Campos',
        children: [
          { id: 'labels', label: 'Rótulos', Component: FormLabelsPanel, errorPrefixes: ['form.labels'] },
          { id: 'services', label: 'Serviços', Component: FormServicesPanel, errorPrefixes: ['form.services'] },
        ],
      },
      {
        // Captcha de quebra-cabeça (obrigatório para enviar o formulário)
        id: 'captcha',
        label: 'Captcha',
        children: [
          { id: 'image', label: 'Imagem', Component: CaptchaImagePanel, errorPrefixes: ['form.captcha.image'] },
          { id: 'styles', label: 'Estilos prontos', Component: CaptchaStylesPanel, errorPrefixes: ['form.captcha.style'] },
        ],
      },
      { id: 'send', label: 'Envio', children: [{ id: 'mail', label: 'Destino e mensagens', Component: FormSendPanel, errorPrefixes: ['form.recipient', 'form.successMessage', 'form.errorMessage'] }] },
      { id: 'style', label: 'Estilo', children: [blockCss('form', 'fields', 'nos campos')] },
    ],
  },
  'form-button': {
    title: 'Botão de envio',
    defaultTab: 'content',
    tabs: [
      { id: 'content', label: 'Botão', children: [{ id: 'text', label: 'Texto', Component: FormSubmitPanel, errorPrefixes: ['form.labels.submit'] }] },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          {
            id: 'button', label: 'Estilo do botão', Component: BlockButtonStylePanel,
            props: { path: 'form.buttonStyle', bgPath: 'form.background', previewKey: 'form-button', noun: 'O botão de envio' },
            errorPrefixes: ['form.buttonStyle'],
          },
          blockCss('form', 'button', 'no botão de envio'),
        ],
      },
    ],
  },
  'form-info': {
    title: 'Informações de contato',
    defaultTab: 'items',
    tabs: [
      {
        id: 'items',
        label: 'Contatos',
        children: [
          { id: 'list', label: 'Lista de contatos', Component: FormInfoPanel, errorPrefixes: ['form.info', 'form.infoTitle'] },
          { id: 'social', label: 'Redes sociais', Component: FormSocialPanel, errorPrefixes: ['form.social'] },
        ],
      },
      {
        id: 'colors', label: 'Cores',
        children: [textColorChild('form.infoTitle', 'Título'), ...listTextColorsTab('form.info', { label: 'Contatos' }).children],
      },
      { id: 'style', label: 'Estilo', children: [blockCss('form', 'info', 'no quadro de contatos')] },
    ],
  },
};

/** Em qual elemento da página Contact um campo/erro pertence. */
export function contactRegionOf(key) {
  const [block, field, sub] = key.split('.');
  if (block === 'seo') return 'hero';
  // Topo da página › Navegação (2026-12-14)
  if (block === 'hero' && (/^nav(Size|Weight)(Mobile)?$/.test(field ?? '') || field === 'breadcrumbVisible' || (field === 'css' && sub === 'nav') || (field === 'textColors' && sub === 'nav'))) return 'hero-nav';
  // Componentes Título / Subtítulo / Texto (App\\Content\\BlockText): <campo>Size/Weight/Width[Mobile]
  const el = /^(title|subtitle|text)(Size|Weight|Width)(Mobile)?$/.exec(field ?? '');
  if (el) return `${block}-${el[1]}`;
  if (field === 'css') {
    if (sub === block) return block;
    return { title: `${block}-title`, subtitle: `${block}-subtitle`, fields: 'form-fields', button: 'form-button', info: 'form-info' }[sub] ?? block;
  }
  if (field === 'title' || field === 'titleSize') return `${block}-title`;
  if (field === 'subtitle') return `${block}-subtitle`;
  if (block === 'form') {
    if (field === 'buttonStyle' || (field === 'labels' && sub === 'submit')) return 'form-button';
    if (field === 'labels' || field === 'services' || field === 'captcha') return 'form-fields';
    if (field === 'info' || field === 'infoTitle' || field === 'social') return 'form-info';
  }
  return block;
}
