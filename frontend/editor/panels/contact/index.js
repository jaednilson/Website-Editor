/** Janelas de edição do componente "contact" (página /contact), no mesmo padrão da About/Services. */
import { I, blockCss, blockWindow } from '../home/index.js';
import { BlockButtonStylePanel } from '../home/parts.jsx';
import { listTextColorsTab, textColorChild } from '../home/TextColorPanel.jsx';
import { ABOUT_PANELS, colorChild, headLayout } from '../about/index.js';
import { CaptchaPanel } from './CaptchaPanels.jsx';
import { itemsPositionTab } from '../ContainerPanels.jsx';
import { FormModelsPanel } from './FormModelsPanel.jsx';
import { FormInfoPanel, FormLabelsPanel, FormSendPanel, FormServicesPanel, FormSocialPanel, FormSubmitPanel } from './ContactPagePanels.jsx';

const FIELDS = 'M4 5h16v4H4zM4 12h16v7H4zM7 7h.01';

export const CONTACT_PANELS = {
  // Topo da página: igual ao da About (h1, subtítulo, trilha, fundo, SEO)
  hero: ABOUT_PANELS.hero,
  'hero-nav': ABOUT_PANELS['hero-nav'],

  // ---------- Formulário de contato ----------
  form: blockWindow({
    title: 'Formulário de contato',
    block: 'form',
    container: ['title', 'subtitle'], // o botão de envio faz parte do formulário
    elements: [
      // Form (2026-12-29): campos + contatos num elemento só, em Elementos Opcionais (unique); os contatos ligam em Form › Contatos
      { id: 'form-fields', name: 'Form', unique: true, desc: (d) => `Campos do formulário${d.form.infoVisible ? ` + ${d.form.info.length} contato(s) e ${d.form.social.length} rede(s) social(is) ao lado` : ' (contatos desligados)'}.`, fixed: true, icon: FIELDS },
      { id: 'form-button', name: 'Botão de envio', desc: (d) => `"${d.form.labels.submit}"`, fixed: true, icon: I.button },
    ],
    blockChildren: [colorChild('form'), headLayout('form', 'campos', false)],
    // Envio antes de Estilo (Estilo é sempre a última aba)
    extraTabs: [{ id: 'send', label: 'Envio', children: [{ id: 'mail', label: 'Destino e mensagens', Component: FormSendPanel, errorPrefixes: ['form.recipient', 'form.successMessage', 'form.errorMessage'] }] }],
  }),
  // Form (2026-12-29, com o antigo Info): Campos | Contatos | Posição (do conjunto) | Estilo | Modelos | ⚙ (Captcha, Envio)
  'form-fields': {
    title: 'Form',
    keepOrder: true,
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
        id: 'items',
        label: 'Contatos',
        children: [
          { id: 'list', label: 'Lista de contatos', Component: FormInfoPanel, errorPrefixes: ['form.info', 'form.infoTitle'] },
          { id: 'social', label: 'Redes sociais', Component: FormSocialPanel, errorPrefixes: ['form.social'] },
        ],
      },
      itemsPositionTab('form'),
      {
        id: 'style', label: 'Estilo',
        children: [
          textColorChild('form.infoTitle', 'Título dos contatos'),
          ...listTextColorsTab('form.info', { label: 'Contatos' }).children,
          { ...blockCss('form', 'fields', 'nos campos'), label: 'CSS dos campos' },
          { ...blockCss('form', 'info', 'no quadro de contatos'), id: 'css-info', label: 'CSS dos contatos' },
        ],
      },
      { id: 'models', label: 'Modelos', children: [{ id: 'pick', label: 'Escolher modelo', Component: FormModelsPanel, errorPrefixes: ['form.model'] }] },
      {
        id: 'gear', label: 'Configurações do Form', icon: 'gear',
        children: [
          // Captcha de quebra-cabeça (obrigatório para enviar o formulário): Imagem + Estilos prontos
          { id: 'captcha', label: 'Captcha', Component: CaptchaPanel, errorPrefixes: ['form.captcha'] },
          { id: 'send', label: 'Envio', Component: FormSendPanel, errorPrefixes: ['form.recipient', 'form.successMessage', 'form.errorMessage'] },
        ],
      },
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
    return { title: `${block}-title`, subtitle: `${block}-subtitle`, fields: 'form-fields', button: 'form-button', info: 'form-fields' }[sub] ?? block;
  }
  if (field === 'title' || field === 'titleSize') return `${block}-title`;
  if (field === 'subtitle') return `${block}-subtitle`;
  if (block === 'form') {
    if (field === 'buttonStyle' || (field === 'labels' && sub === 'submit')) return 'form-button';
    if (['labels', 'services', 'captcha', 'info', 'infoTitle', 'infoVisible', 'social'].includes(field)) return 'form-fields';
  }
  return block;
}
