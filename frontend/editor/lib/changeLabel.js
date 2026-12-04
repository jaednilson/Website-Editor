/** Nome amigável de uma alteração (caminho no rascunho), para o botão Desfazer. */
const LABELS = [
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

export function changeLabel(path) {
  if (!path) return 'Última alteração';
  const hit = LABELS.find(([prefix]) => path === prefix || path.startsWith(prefix + '.'));
  return hit ? hit[1] : 'Última alteração';
}
