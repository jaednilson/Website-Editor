/** Nome amigável de uma alteração (componente + caminho no rascunho), para o botão Desfazer. */
const HOME_LABELS = [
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
  ['background', 'Fundo do header'],
  ['layout', 'Posição dos elementos'],
  ['css', 'CSS personalizado'],
];

const BY_COMPONENT = { header: HEADER_LABELS, home: HOME_LABELS };

export function changeLabel(component, path) {
  const labels = BY_COMPONENT[component];
  if (!labels || !path) return 'Última alteração';
  const hit = labels.find(([prefix]) => path === prefix || path.startsWith(prefix + '.'));
  return hit ? hit[1] : 'Última alteração';
}
