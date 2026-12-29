import { PAGE_BLOCKS, blockDisplayName } from './pageBlocks.js';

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
  ['banner.slider.visible', 'Slider rotativo no banner'],
  ['banner.slider.nav', 'Navegação do slider (setas e bolinhas)'],
  ['banner.slider', 'Slides do banner'],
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
  ['banner.css.slider', 'CSS do slider rotativo'],
  ['banner.css', 'CSS personalizado do banner'],
  ['blocks.hidden', 'Blocos ativos/desativados'],
  ['blocks.box', 'Altura e margem do bloco'],
  ['blocks.container', 'Container do bloco'],
  ['blocks.order', 'Ordem dos blocos'],
  ['banner', 'Banner'],
  ['services.parallax.items', 'Lista de serviços'],
  ['services.card', 'Aparência dos cards'],
  ['services.linkLabel', 'Texto padrão do botão dos serviços'],
  ['services.titleSize', 'Tamanho do título de serviços'],
  ['services.title', 'Título de serviços'],
  ['services.subtitleVisible', 'Subtítulo de serviços'],
  ['services.subtitle', 'Subtítulo de serviços'],
  ['services.bg.overlay', 'Película (Serviços)'], ['services.bg', 'Imagem de fundo (Serviços)'],
  ['projects.bg.overlay', 'Película (Projetos)'], ['projects.bg', 'Imagem de fundo (Projetos)'],
  ['testimonials.bg.overlay', 'Película (Depoimentos)'], ['testimonials.bg', 'Imagem de fundo (Depoimentos)'],
  ['services.background', 'Fundo de serviços'],
  ['services.columns', 'Colunas de serviços'],
  ['services.headAlign', 'Alinhamento do título de serviços'],
  ['services.css', 'CSS personalizado de serviços'],
  ['services', 'Serviços'],
  ['about.titleSize', 'Tamanho do título (Sobre)'],
  ['about.titleWeight', 'Espessura do título (Sobre)'],
  ['about.titleWidth', 'Largura do título (Sobre)'],
  ['about.textSize', 'Tamanho do subtítulo (Sobre)'],
  ['about.textWeight', 'Espessura do subtítulo (Sobre)'],
  ['about.textWidth', 'Largura do subtítulo (Sobre)'],
  ['about.imageScale', 'Tamanho da imagem (Sobre)'],
  ['about.imageAspect', 'Aspecto da imagem (Sobre)'],
  ['about.imageAspectMobile', 'Aspecto da imagem (Sobre, Mobile)'],
  ['about.imageScaleMobile', 'Tamanho da imagem (Sobre, Mobile)'],
  ['about.imagePositionMobile', 'Posição da imagem (Sobre, Mobile)'],
  ['about.imagePosition', 'Posição da imagem (Sobre)'],
  ['about.imageMobile', 'Imagem do Sobre no celular'],
  ['about.blockName', 'Nome do bloco (Sobre)'],
  ['services.blockName', 'Nome do bloco (Serviços)'],
  ['projects.blockName', 'Nome do bloco (Projetos)'],
  ['testimonials.blockName', 'Nome do bloco (Depoimentos)'],
  ['about.bg.overlay', 'Película (Sobre)'],
  ['about.bg', 'Imagem de fundo (Sobre)'],
  ['about.title', 'Título (Sobre)'],
  ['about.textVisible', 'Subtítulo no bloco Sobre'],
  ['about.text', 'Subtítulo (Sobre)'],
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
  ['elements.social', 'Social no header'],
  ['elements.search', 'Busca no header'],
  ['elements.phone', 'Telefone no header'],
  ['elements.cta', 'Botão no header'],
  ['search', 'Busca'],
  ['social', 'Social'],
  ['navStyle.fontSize', 'Tamanho da fonte do menu'],
  ['navStyle.width', 'Largura dos botões do menu'],
  ['navStyle.transform', 'Maiúsculas/minúsculas do menu'],
  ['navStyle.mobile', 'Bordas do menu (Mobile)'],
  ['navCurrent.mobile', 'Destaque da página atual (Mobile)'],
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
  ['mobilePageModels', 'Modelos do menu mobile por página'],
  ['model', 'Modelo do header'],
  ['transparent', 'Header transparente sobre o banner'],
  ['overlayFixed', 'Rolagem do header'],
  ['favicon', 'Favicon'],
  ['themeColor', 'Cor do tema'],
  ['background.imageMobile', 'Imagem de fundo do header (Mobile)'],
  ['background.colorMobile', 'Cor de fundo do header (Mobile)'],
  ['background.posYMobile', 'Posição da imagem de fundo (Mobile)'],
  ['background.posY', 'Posição da imagem de fundo'],
  ['background.color', 'Cor de fundo do header'],
  ['heightMobile', 'Altura do header (Mobile)'],
  ['height', 'Altura do header'],
  ['background', 'Fundo do header'],
  ['layout', 'Posição dos elementos'],
  ['css', 'CSS personalizado'],
];

/** Página About: nome do bloco + campo. */
const ABOUT_BLOCKS = { seo: 'SEO', hero: 'Topo', story: 'Nossa história', values: 'Valores', process: 'Como trabalhamos', team: 'Equipe' };
const ABOUT_FIELDS = [
  // Epígrafe (elemento global, BlockGlobals::eyebrowData)
  ['eyebrowVisible', 'Epígrafe (liga/desliga)'], ['eyebrowSizeMobile', 'Tamanho da epígrafe (Mobile)'], ['eyebrowSize', 'Tamanho da epígrafe'],
  ['eyebrowWeightMobile', 'Espessura da epígrafe (Mobile)'], ['eyebrowWeight', 'Espessura da epígrafe'],
  // Imagem relativa (elemento global, BlockGlobals::relImageData)
  ['relImageVisible', 'Imagem relativa (liga/desliga)'], ['relImageMobile', 'Imagem relativa (Mobile)'], ['relImageAlt', 'Texto alternativo da imagem relativa'],
  ['relImageScale', 'Tamanho da imagem relativa'], ['relImageAspect', 'Aspecto da imagem relativa'], ['relImageAlign', 'Alinhamento da imagem relativa'],
  ['relImageSrcMobile', 'Imagem relativa (Mobile)'], ['relImageFocusMobile', 'Foco da imagem relativa (Mobile)'], ['relImageFocus', 'Foco da imagem relativa'],
  ['relImageMarginXMobile', 'Margem horizontal da imagem relativa (Mobile)'], ['relImageMarginX', 'Margem horizontal da imagem relativa'],
  ['relImageMarginYMobile', 'Margem vertical da imagem relativa (Mobile)'], ['relImageMarginY', 'Margem vertical da imagem relativa'],
  ['relImageRadius', 'Cantos da imagem relativa'], ['relImage', 'Imagem relativa'],
  // Imagem de fundo dos .site-block (Estilo › Imagem de fundo; App\Content\BlockBg)
  ['bg.overlay', 'Película'], ['bg', 'Imagem de fundo'],
  ['background.imageMobile', 'Imagem de fundo (Mobile)'], ['background.image', 'Imagem de fundo'],
  ['background.overlay', 'Película'], ['background.focusMobile', 'Foco da imagem (Mobile)'], ['background.focus', 'Foco da imagem'], ['background', 'Fundo'],
  ['titleSize', 'Tamanho do título'], ['title', 'Título'], ['subtitleVisible', 'Subtítulo (liga/desliga)'], ['subtitle', 'Subtítulo'],
  ['description', 'Descrição'], ['breadcrumbVisible', 'Navegação (liga/desliga)'], ['navSizeMobile', 'Tamanho da navegação (Mobile)'], ['navSize', 'Tamanho da navegação'], ['navWeightMobile', 'Espessura da navegação (Mobile)'], ['navWeight', 'Espessura da navegação'], ['eyebrow', 'Epígrafe'], ['textVisible', 'Texto (liga/desliga)'], ['text', 'Texto'],
  ['statsVisible', 'Números (liga/desliga)'], ['statsBg', 'Cor de fundo dos números'], ['statsPositionMobile', 'Posição de Números (Mobile)'], ['statsWidthMobile', 'Largura dos números (Mobile)'], ['statsWidth', 'Largura dos números'], ['statsAlignMobile', 'Alinhamento dos números (Mobile)'], ['statsAlign', 'Alinhamento dos números'], ['statsWeightMobile', 'Espessura do número (Mobile)'], ['statsWeight', 'Espessura do número'], ['statsPosition', 'Posição de Números'], ['stats', 'Números'], ['imageVisible', 'Imagem (liga/desliga)'], ['imageAlt', 'Texto alternativo'],
  ['imageRadius', 'Cantos da imagem'], ['imageSide', 'Lado da imagem'], ['image', 'Imagem'], ['items2Visible', 'Serviços 2 (liga/desliga)'], ['itemsVisible', 'Serviços (liga/desliga)'], ['items2', 'Serviços 2'], ['items', 'Itens'], ['steps', 'Etapas'], ['members', 'Pessoas'],
  ['radius', 'Cantos'], ['blockName', 'Nome do bloco'], ['columns', 'Colunas'], ['headAlign', 'Alinhamento do título'], ['align', 'Alinhamento'],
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
  ['form.model', 'Modelo do Form'], ['form.infoVisible', 'Informações de contato (liga/desliga)'], ['form.infoTitle', 'Título das informações de contato'],
  ['form.info', 'Informações de contato'], ['form.social', 'Redes sociais'],
].concat(pageLabels({ seo: 'SEO', hero: 'Topo', form: 'Formulário' }));
const SERVICES_LABELS = pageLabels({ seo: 'SEO', hero: 'Topo', list: 'Serviços', why: 'Por que nos escolher', areas: 'Áreas atendidas', faq: 'Perguntas frequentes' });

/** Footer (global): chamada final + contatos. */
const FOOTER_LABELS = [
  ['hiddenOn', 'Footer nesta página (ativo/desativado)'],
  // Título e Subtítulo (2026-12-14; o subtítulo fica em contact.text)
  ...['title', 'text'].flatMap((f) => ['Size', 'Weight', 'Width'].flatMap((k) => ['', 'Mobile'].map((m) => [
    `contact.${f}${k}${m}`,
    `${{ Size: 'Tamanho', Weight: 'Espessura', Width: 'Largura' }[k]} do ${f === 'title' ? 'título' : 'subtítulo'}${m ? ' (Mobile)' : ''} (Footer)`,
  ]))),
  ['contact.box', 'Altura e margem (Footer)'],
  ['contact.bg.overlay', 'Película (Footer)'],
  ['contact.bg', 'Imagem de fundo (Footer)'],
  ['contact.titleVisible', 'Título no footer'],
  ['contact.title', 'Título (Footer)'],
  ['contact.textVisible', 'Subtítulo no footer'],
  ['contact.text', 'Subtítulo (Footer)'],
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
  ['blocks.container', 'Container (Footer)'],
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

/**
 * site (opcional): o rascunho de todos os componentes — o Nome do bloco (Config ⚙) entra no lugar do nome fixo
 * (ex.: "Título (Sobre)" → "Título (Olha)").
 */
export function changeLabel(component, path, site = null) {
  const label = baseLabel(component, path);
  const block = PAGE_BLOCKS[component] && path ? path.split('.')[0] : null;
  const from = block ? PAGE_BLOCKS[component][block]?.name : null;
  const to = from ? blockDisplayName(site, component, block, from) : from;
  return from && to !== from ? label.replace(new RegExp(`(^|[^\\p{L}])${from}(?![\\p{L}])`, 'gu'), (m, pre) => pre + to) : label;
}

function baseLabel(component, path) {
  const labels = BY_COMPONENT[component];
  if (!labels || !path) return 'Última alteração';
  const textColor = /\.textColors\.([^.]+)\.(desktop|mobile)$/.exec(path);
  if (textColor) {
    const names = { title: 'do título', subtitle: 'do subtítulo', eyebrow: 'da epígrafe', caption: 'da legenda', statsValue: 'do número', statsLabel: 'da descrição dos números' };
    return `Cor ${names[textColor[1]] ?? 'do texto'} (${textColor[2] === 'mobile' ? 'Mobile' : 'Desktop'})`;
  }
  if (component === 'site' && path.startsWith('colors.mobile.')) {
    return `${baseLabel(component, path.replace('colors.mobile.', 'colors.'))} (Mobile)`;
  }
  if (component === 'home' && path.startsWith('banner.down.mobile.')) {
    return `${baseLabel(component, path.replace('banner.down.mobile.', 'banner.down.'))} (Mobile)`;
  }
  // Componentes Título / Subtítulo / Texto dos .site-block (App\Content\BlockText): <bloco>.<campo><Ajuste>[Mobile]
  // (Banner e Sobre têm rótulos próprios)
  const el = /^([^.]+)\.(title|subtitle|text)(Size|Weight|Width)(Mobile)?$/.exec(path);
  if (el && !(component === 'home' && ['banner', 'about'].includes(el[1])) && !labels.some(([prefix]) => prefix === path)) {
    const what = { Size: 'Tamanho', Weight: 'Espessura', Width: 'Largura' }[el[3]];
    const noun = { title: 'do título', subtitle: 'do subtítulo', text: 'do texto' }[el[2]];
    const block = labels.find(([prefix]) => prefix === el[1])?.[1];
    return `${what} ${noun}${el[4] ? ' (Mobile)' : ''}${block ? ` (${block})` : ''}`;
  }
  const hit = labels.find(([prefix]) => path === prefix || path.startsWith(prefix + '.'));
  return hit ? hit[1] : 'Última alteração';
}
