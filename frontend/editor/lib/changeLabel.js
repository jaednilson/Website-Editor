/** Nome amigável de uma alteração (componente + caminho no rascunho), para o botão Restaurar e o Ctrl+Z. */
const HOME_LABELS = [
  ['seo.title', 'Título da página (SEO)'],
  ['seo.description', 'Descrição da página (SEO)'],
  ['banner.background.imageMobile', 'Imagem de fundo do banner (Mobile)'],
  ['banner.background.image', 'Imagem do banner'],
  ['banner.background.focusMobile', 'Foco da imagem do banner (Mobile)'],
  ['banner.background.focus', 'Foco da imagem do banner'],
  ['banner.background.overlay', 'Película do banner'],
  ['banner.imageMobile', 'Imagem do banner no celular'],
  ['banner.imageScale', 'Tamanho da imagem do banner'],
  ['banner.imageAspect', 'Aspecto da imagem do banner'],
  ['banner.imageAspectMobile', 'Aspecto da imagem do banner (Mobile)'],
  ['banner.imageScaleMobile', 'Tamanho da imagem do banner (Mobile)'],
  ['banner.imagePositionMobile', 'Posição da imagem do banner (Mobile)'],
  ['banner.background', 'Fundo do banner'],
  ['banner.titleSize', 'Tamanho do título'],
  ['banner.titleWeight', 'Espessura da letra do título'],
  ['banner.titleWidth', 'Largura da área do título'],
  ['banner.title', 'Título do banner'],
  ['banner.subtitleSize', 'Tamanho do subtítulo'],
  ['banner.subtitleWeight', 'Espessura da letra do subtítulo'],
  ['banner.subtitleWidth', 'Largura da área do subtítulo'],
  ['banner.subtitleVisible', 'Subtítulo no banner'],
  ['banner.subtitle', 'Subtítulo do banner'],
  ['banner.buttonStyle', 'Estilo do botão do banner'],
  ['banner.button.visible', 'Botão no banner'],
  ['banner.button', 'Botão do banner'],
  ['banner.down.href', 'Destino do Down'],
  ['banner.down.model', 'Modelo do Down'],
  ['banner.down.hoverModel', 'Modelo do Down no hover'],
  ['banner.down.style.normal.bg', 'Fundo normal do Down'],
  ['banner.down.style.normal.color', 'Cor normal do ícone Down'],
  ['banner.down.style.hover.bg', 'Fundo do Down no hover'],
  ['banner.down.style.hover.color', 'Cor do ícone Down no hover'],
  ['banner.down.size', 'Tamanho do Down'],
  ['banner.down.shadow.visible', 'Sombra da borda do Down'],
  ['banner.down.shadow.intensity', 'Intensidade da sombra do Down'],
  ['banner.down.normal', 'Animação normal do Down'],
  ['banner.down.hover', 'Animação hover do Down'],
  ['banner.down.visible', 'Visibilidade do Down'],
  ['banner.down', 'Down do banner'],
  ['banner.align', 'Alinhamento do banner'],
  ['banner.valign', 'Alinhamento do banner'],
  ['banner.contentWidth', 'Largura do texto do banner'],
  ['banner.css', 'CSS personalizado do banner'],
  ['blocks.hidden', 'Blocos ativos/desativados'],
  ['blocks.box', 'Altura e margem do bloco'],
  ['blocks.container', 'Container do bloco'],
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
  ['about.titleWeight', 'Espessura do título (Sobre)'],
  ['about.titleWidth', 'Largura do título (Sobre)'],
  ['about.textSize', 'Tamanho do texto (Sobre)'],
  ['about.textWeight', 'Espessura do texto (Sobre)'],
  ['about.textWidth', 'Largura do texto (Sobre)'],
  ['about.imageScale', 'Tamanho da imagem (Sobre)'],
  ['about.imageAspect', 'Aspecto da imagem (Sobre)'],
  ['about.imageAspectMobile', 'Aspecto da imagem (Sobre, Mobile)'],
  ['about.imageScaleMobile', 'Tamanho da imagem (Sobre, Mobile)'],
  ['about.imagePositionMobile', 'Posição da imagem (Sobre, Mobile)'],
  ['about.imagePosition', 'Posição da imagem (Sobre)'],
  ['about.imageMobile', 'Imagem do Sobre no celular'],
  ['about.bg.overlay', 'Película (Sobre)'],
  ['about.bg', 'Imagem de fundo (Sobre)'],
  ['about.title', 'Título (Sobre)'],
  ['about.textVisible', 'Texto no bloco Sobre'],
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
  ['mobileModel', 'Modelo do header (Mobile)'],
  ['model', 'Modelo do header'],
  ['favicon', 'Favicon'],
  ['themeColor', 'Cor do tema'],
  ['background.imageMobile', 'Imagem de fundo do header (Mobile)'],
  ['background.colorMobile', 'Cor de fundo do header (Mobile)'],
  ['background.posYMobile', 'Posição da imagem de fundo (Mobile)'],
  ['background.posY', 'Posição da imagem de fundo'],
  ['background.color', 'Cor de fundo do header'],
  ['background', 'Fundo do header'],
  ['layout', 'Posição dos elementos'],
  ['css', 'CSS personalizado'],
];

/** Página About: nome do bloco + campo. */
const ABOUT_BLOCKS = { seo: 'SEO', hero: 'Topo', story: 'Nossa história', values: 'Valores', process: 'Como trabalhamos', team: 'Equipe' };
const ABOUT_FIELDS = [
  ['background.imageMobile', 'Imagem de fundo (Mobile)'], ['background.image', 'Imagem de fundo'],
  ['background.overlay', 'Película'], ['background.focusMobile', 'Foco da imagem (Mobile)'], ['background.focus', 'Foco da imagem'], ['background', 'Fundo'],
  ['titleSize', 'Tamanho do título'], ['title', 'Título'], ['subtitleVisible', 'Subtítulo (liga/desliga)'], ['subtitle', 'Subtítulo'],
  ['description', 'Descrição'], ['breadcrumbVisible', 'Trilha'], ['eyebrow', 'Chamada'], ['textVisible', 'Texto (liga/desliga)'], ['text', 'Texto'],
  ['statsVisible', 'Números (liga/desliga)'], ['stats', 'Números'], ['imageVisible', 'Imagem (liga/desliga)'], ['imageAlt', 'Texto alternativo'],
  ['imageRadius', 'Cantos da imagem'], ['imageSide', 'Lado da imagem'], ['image', 'Imagem'], ['items', 'Itens'], ['steps', 'Etapas'], ['members', 'Pessoas'],
  ['radius', 'Cantos'], ['columns', 'Colunas'], ['headAlign', 'Alinhamento do título'], ['align', 'Alinhamento'],
  ['buttonStyle', 'Estilo do botão'], ['button.visible', 'Botão (liga/desliga)'], ['button', 'Botão'], ['css', 'CSS personalizado'],
];
/** Rótulos de uma página interna a partir dos nomes dos blocos. */
const pageLabels = (blocks) => [['blocks.hidden', 'Blocos ativos/desativados'], ['blocks.order', 'Ordem dos blocos'], ['blocks.box', 'Altura e margem do bloco'], ['blocks.container', 'Container do bloco']].concat(Object.entries(blocks).flatMap(([b, name]) => [
  ...ABOUT_FIELDS.map(([f, label]) => [`${b}.${f}`, `${label} (${name})`]),
  [b, name],
]));
const ABOUT_LABELS = pageLabels(ABOUT_BLOCKS);
const CONTACT_LABELS = [
  ['form.captcha.image', 'Imagem do captcha'], ['form.captcha.style', 'Forma da peça do captcha'],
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
  ['colors.accent', 'Cor de destaque'], ['colors.primary', 'Cor principal'], ['colors.textDark', 'Texto sobre fundo escuro'], ['colors.text', 'Texto sobre fundo claro'],
  ['colors.bg', 'Fundo das páginas'], ['colors.surface', 'Fundo alternativo'],
  ['fonts.headingFamily', 'Fonte dos títulos (Google)'], ['fonts.bodyFamily', 'Fonte do texto (Google)'], ['fonts.menuFamily', 'Fonte do menu (Google)'],
  ['fonts.menu', 'Fonte do menu'],
  ['fonts.heading', 'Fonte dos títulos'], ['fonts.body', 'Fonte do texto'], ['fonts.baseSize', 'Tamanho base do texto'],
  ['fonts.mobile.headingFamily', 'Fonte dos títulos Mobile (Google)'],
  ['fonts.mobile.bodyFamily', 'Fonte do texto Mobile (Google)'],
  ['fonts.mobile.menuFamily', 'Fonte do menu Mobile (Google)'],
  ['fonts.mobile.heading', 'Fonte dos títulos Mobile'], ['fonts.mobile.body', 'Fonte do texto Mobile'], ['fonts.mobile.menu', 'Fonte do menu Mobile'],
  ['layout.container', 'Largura do conteúdo'], ['css', 'CSS global'],
];

/** Cookie Banner. */
const COOKIES_LABELS = [
  ['mode', 'Mostrar banner (cookies)'], ['style', 'Estilo do banner de cookies'], ['privacyUrl', 'Link da Política de Privacidade'],
  ['texts.settingsLink', 'Link Cookie Settings'], ['texts.privacyLabel', 'Texto do link de privacidade'],
  ['texts.prefsTitle', 'Título das preferências (cookies)'], ['texts.save', 'Botão salvar (cookies)'],
  ['texts', 'Textos do banner de cookies'], ['categories', 'Categorias de cookies'],
  ['tags.google', 'ID do Google'], ['tags.meta', 'ID do Meta Pixel'], ['colors', 'Cores do banner de cookies'], ['css', 'CSS do banner de cookies'],
];

const BY_COMPONENT = { header: HEADER_LABELS, home: HOME_LABELS, about: ABOUT_LABELS, services: SERVICES_LABELS, contact: CONTACT_LABELS, footer: FOOTER_LABELS, site: SITE_LABELS, cookies: COOKIES_LABELS };

export function changeLabel(component, path) {
  const labels = BY_COMPONENT[component];
  if (!labels || !path) return 'Última alteração';
  const textColor = /\.textColors\.([^.]+)\.(desktop|mobile)$/.exec(path);
  if (textColor) {
    const names = { title: 'do título', subtitle: 'do subtítulo', eyebrow: 'da chamada', caption: 'da legenda' };
    return `Cor ${names[textColor[1]] ?? 'do texto'} (${textColor[2] === 'mobile' ? 'Mobile' : 'Desktop'})`;
  }
  if (component === 'site' && path.startsWith('colors.mobile.')) {
    return `${changeLabel(component, path.replace('colors.mobile.', 'colors.'))} (Mobile)`;
  }
  if (component === 'home' && path.startsWith('banner.down.mobile.')) {
    return `${changeLabel(component, path.replace('banner.down.mobile.', 'banner.down.'))} (Mobile)`;
  }
  const hit = labels.find(([prefix]) => path === prefix || path.startsWith(prefix + '.'));
  return hit ? hit[1] : 'Última alteração';
}
