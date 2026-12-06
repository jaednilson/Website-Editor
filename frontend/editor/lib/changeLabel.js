/** Nome amigável de uma alteração (componente + caminho no rascunho), para o botão Restaurar e o Ctrl+Z. */
const HOME_LABELS = [
  ['seo.title', 'Título da página (SEO)'],
  ['seo.description', 'Descrição da página (SEO)'],
  ['banner.background.image', 'Imagem do banner'],
  ['banner.background.focus', 'Foco da imagem do banner'],
  ['banner.background.overlay', 'Película do banner'],
  ['banner.background', 'Fundo do banner'],
  ['banner.titleSize', 'Tamanho do título'],
  ['banner.title', 'Título do banner'],
  ['banner.subtitleSize', 'Tamanho do subtítulo'],
  ['banner.subtitleVisible', 'Subtítulo no banner'],
  ['banner.subtitle', 'Subtítulo do banner'],
  ['banner.buttonStyle', 'Estilo do botão do banner'],
  ['banner.button.visible', 'Botão no banner'],
  ['banner.button', 'Botão do banner'],
  ['banner.align', 'Alinhamento do banner'],
  ['banner.valign', 'Alinhamento do banner'],
  ['banner.contentWidth', 'Largura do texto do banner'],
  ['banner.css', 'CSS personalizado do banner'],
  ['blocks.hidden', 'Blocos ativos/desativados'],
  ['blocks.box', 'Altura e margem do bloco'],
  ['blocks.order', 'Ordem dos blocos'],
  ['banner', 'Banner'],
  ['services.items', 'Cards de serviço'],
  ['services.card', 'Aparência dos cards'],
  ['services.linkLabel', 'Texto do link dos cards'],
  ['services.titleSize', 'Tamanho do título de serviços'],
  ['services.title', 'Título de serviços'],
  ['services.subtitleVisible', 'Subtítulo de serviços'],
  ['services.subtitle', 'Subtítulo de serviços'],
  ['services.background', 'Fundo de serviços'],
  ['services.columns', 'Colunas de serviços'],
  ['services.headAlign', 'Alinhamento do título de serviços'],
  ['services.css', 'CSS personalizado de serviços'],
  ['services', 'Serviços'],
  ['about.titleSize', 'Tamanho do título (Sobre)'],
  ['about.title', 'Título (Sobre)'],
  ['about.text', 'Texto (Sobre)'],
  ['about.statsVisible', 'Números no bloco Sobre'],
  ['about.stats', 'Números (Sobre)'],
  ['about.buttonStyle', 'Estilo do botão (Sobre)'],
  ['about.button.visible', 'Botão no bloco Sobre'],
  ['about.button', 'Botão (Sobre)'],
  ['about.imageVisible', 'Imagem no bloco Sobre'],
  ['about.imageAlt', 'Texto alternativo da imagem (Sobre)'],
  ['about.imageRadius', 'Cantos da imagem (Sobre)'],
  ['about.imageSide', 'Lado da imagem (Sobre)'],
  ['about.image', 'Imagem (Sobre)'],
  ['about.background', 'Fundo (Sobre)'],
  ['about.css', 'CSS personalizado (Sobre)'],
  ['about', 'Sobre'],
  ['projects.items', 'Lista de projetos'],
  ['projects.radius', 'Cantos dos projetos'],
  ['projects.titleSize', 'Tamanho do título (Projetos)'],
  ['projects.title', 'Título (Projetos)'],
  ['projects.subtitleVisible', 'Subtítulo no bloco Projetos'],
  ['projects.subtitle', 'Subtítulo (Projetos)'],
  ['projects.buttonStyle', 'Estilo do botão (Projetos)'],
  ['projects.button.visible', 'Botão no bloco Projetos'],
  ['projects.button', 'Botão (Projetos)'],
  ['projects.background', 'Fundo (Projetos)'],
  ['projects.columns', 'Colunas (Projetos)'],
  ['projects.headAlign', 'Alinhamento do título (Projetos)'],
  ['projects.css', 'CSS personalizado (Projetos)'],
  ['projects', 'Projetos'],
  ['testimonials.items', 'Lista de depoimentos'],
  ['testimonials.ratingsVisible', 'Estrelas dos depoimentos'],
  ['testimonials.radius', 'Cantos dos depoimentos'],
  ['testimonials.titleSize', 'Tamanho do título (Depoimentos)'],
  ['testimonials.title', 'Título (Depoimentos)'],
  ['testimonials.subtitleVisible', 'Subtítulo no bloco Depoimentos'],
  ['testimonials.subtitle', 'Subtítulo (Depoimentos)'],
  ['testimonials.background', 'Fundo (Depoimentos)'],
  ['testimonials.columns', 'Colunas (Depoimentos)'],
  ['testimonials.headAlign', 'Alinhamento do título (Depoimentos)'],
  ['testimonials.css', 'CSS personalizado (Depoimentos)'],
  ['testimonials', 'Depoimentos'],
];

const HEADER_LABELS = [
  ['logo.displayHeightMobile', 'Altura do logotipo (mobile)'],
  ['logo.displayHeight', 'Altura do logotipo (desktop)'],
  ['logo.imageMobile', 'Logotipo do celular'],
  ['logo.alt', 'Texto alternativo do logotipo'],
  ['logo.text', 'Texto do logotipo'],
  ['logo', 'Logotipo'],
  ['elements.logo', 'Logotipo no header'],
  ['elements.nav', 'Menu no header'],
  ['elements.search', 'Busca no header'],
  ['elements.phone', 'Telefone no header'],
  ['elements.cta', 'Botão no header'],
  ['search', 'Busca'],
  ['navStyle.fontSize', 'Tamanho da fonte do menu'],
  ['navStyle.width', 'Largura dos botões do menu'],
  ['navStyle.transform', 'Maiúsculas/minúsculas do menu'],
  ['navCurrent', 'Destaque da página atual'],
  ['navStyle', 'Estilo dos botões do menu'],
  ['ctaStyle.fontSize', 'Tamanho da fonte do botão'],
  ['ctaStyle.width', 'Largura do botão'],
  ['ctaStyle.transform', 'Maiúsculas/minúsculas do botão'],
  ['ctaStyle', 'Estilo do botão de ação'],
  ['nav', 'Itens do menu'],
  ['phone.model', 'Modelo do telefone'],
  ['phone.caption', 'Chamada do telefone'],
  ['phone', 'Telefone'],
  ['cta', 'Botão de ação'],
  ['model', 'Modelo do header'],
  ['favicon', 'Favicon'],
  ['background', 'Fundo do header'],
  ['layout', 'Posição dos elementos'],
  ['css', 'CSS personalizado'],
];

/** Página About: nome do bloco + campo. */
const ABOUT_BLOCKS = { seo: 'SEO', hero: 'Topo', story: 'Nossa história', values: 'Valores', process: 'Como trabalhamos', team: 'Equipe' };
const ABOUT_FIELDS = [
  ['background.image', 'Imagem de fundo'], ['background.overlay', 'Película'], ['background.focus', 'Foco da imagem'], ['background', 'Fundo'],
  ['titleSize', 'Tamanho do título'], ['title', 'Título'], ['subtitleVisible', 'Subtítulo (liga/desliga)'], ['subtitle', 'Subtítulo'],
  ['description', 'Descrição'], ['breadcrumbVisible', 'Trilha'], ['eyebrow', 'Chamada'], ['textVisible', 'Texto (liga/desliga)'], ['text', 'Texto'],
  ['statsVisible', 'Números (liga/desliga)'], ['stats', 'Números'], ['imageVisible', 'Imagem (liga/desliga)'], ['imageAlt', 'Texto alternativo'],
  ['imageRadius', 'Cantos da imagem'], ['imageSide', 'Lado da imagem'], ['image', 'Imagem'], ['items', 'Itens'], ['steps', 'Etapas'], ['members', 'Pessoas'],
  ['radius', 'Cantos'], ['columns', 'Colunas'], ['headAlign', 'Alinhamento do título'], ['align', 'Alinhamento'],
  ['buttonStyle', 'Estilo do botão'], ['button.visible', 'Botão (liga/desliga)'], ['button', 'Botão'], ['css', 'CSS personalizado'],
];
/** Rótulos de uma página interna a partir dos nomes dos blocos. */
const pageLabels = (blocks) => [['blocks.hidden', 'Blocos ativos/desativados'], ['blocks.order', 'Ordem dos blocos'], ['blocks.box', 'Altura e margem do bloco']].concat(Object.entries(blocks).flatMap(([b, name]) => [
  ...ABOUT_FIELDS.map(([f, label]) => [`${b}.${f}`, `${label} (${name})`]),
  [b, name],
]));
const ABOUT_LABELS = pageLabels(ABOUT_BLOCKS);
const CONTACT_LABELS = [
  ['form.recipient', 'E-mail que recebe as mensagens'], ['form.labels.submit', 'Texto do botão de envio'], ['form.labels', 'Rótulos dos campos'],
  ['form.services', 'Serviços do formulário'], ['form.successMessage', 'Mensagem de sucesso'], ['form.errorMessage', 'Mensagem de erro'],
  ['form.infoVisible', 'Informações de contato (liga/desliga)'], ['form.infoTitle', 'Título das informações de contato'],
  ['form.info', 'Informações de contato'], ['form.social', 'Redes sociais'],
].concat(pageLabels({ seo: 'SEO', hero: 'Topo', form: 'Formulário' }));
const SERVICES_LABELS = pageLabels({ seo: 'SEO', hero: 'Topo', list: 'Serviços', why: 'Por que nos escolher', areas: 'Áreas atendidas', faq: 'Perguntas frequentes' });

/** Footer (global): chamada final + contatos. */
const FOOTER_LABELS = [
  ['hiddenOn', 'Footer nesta página (ativo/desativado)'],
  ['contact.titleSize', 'Tamanho do título (Footer)'],
  ['contact.textSize', 'Tamanho do texto (Footer)'],
  ['contact.box', 'Altura e margem (Footer)'],
  ['contact.titleColor', 'Cor do título (Footer)'],
  ['contact.textColor', 'Cor do texto (Footer)'],
  ['contact.title', 'Título (Footer)'],
  ['contact.textVisible', 'Texto no footer'],
  ['contact.text', 'Texto (Footer)'],
  ['contact.buttonStyle', 'Estilo do botão (Footer)'],
  ['contact.button.visible', 'Botão no footer'],
  ['contact.button', 'Botão (Footer)'],
  ['contact.infoVisible', 'Contatos no footer'],
  ['contact.info', 'Lista de contatos'],
  ['contact.background', 'Fundo (Footer)'],
  ['contact.model', 'Modelo do footer'],
  ['contact.align','Alinhamento (Footer)'],
  ['contact.css', 'CSS personalizado (Footer)'],
  ['contact', 'Contato'],
];

/** Configurações do site (engrenagem). */
const SITE_LABELS = [
  ['colors.accent', 'Cor de destaque'], ['colors.primary', 'Cor principal'], ['colors.text', 'Cor do texto'],
  ['colors.bg', 'Fundo das páginas'], ['colors.surface', 'Fundo alternativo'],
  ['fonts.headingFamily', 'Fonte dos títulos (Google)'], ['fonts.bodyFamily', 'Fonte do texto (Google)'],
  ['fonts.heading', 'Fonte dos títulos'], ['fonts.body', 'Fonte do texto'], ['fonts.baseSize', 'Tamanho base do texto'],
  ['layout.container', 'Largura do conteúdo'], ['css', 'CSS global'],
];

const BY_COMPONENT = { header: HEADER_LABELS, home: HOME_LABELS, about: ABOUT_LABELS, services: SERVICES_LABELS, contact: CONTACT_LABELS, footer: FOOTER_LABELS, site: SITE_LABELS };

export function changeLabel(component, path) {
  const labels = BY_COMPONENT[component];
  if (!labels || !path) return 'Última alteração';
  const hit = labels.find(([prefix]) => path === prefix || path.startsWith(prefix + '.'));
  return hit ? hit[1] : 'Última alteração';
}
