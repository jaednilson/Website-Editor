/**
 * Título / Subtítulo dos itens de todos os "Elementos desta página" (2026-12-18), por componente.
 * Cada linha vira uma .window_edit (parts/ItemTextPanel.jsx): <Nome> (texto + cores) | Estilo (CSS).
 *   type   data-ed-type do texto no template (o mesmo nome aqui e lá)
 *   block  bloco (CSS em <block>.css.<scope>; o seletor do escopo fica no schema PHP: SCOPES / SERVICES_SCOPES)
 *   list + field  texto de cada item (list.N.field); só list = lista de textos (list.N); path = texto único
 *   color  caminho fixo da cor (senão textColors do item); multi = 3 linhas (subtítulos e textos); max = limite (LIMITS)
 */
const pair = (el, block, list, scopes, max, labels = ['Título', 'Subtítulo'], fields = ['title', 'text']) => [
  { type: `${el}-${fields[0]}`, block, label: labels[0], list, field: fields[0], scope: scopes[0], max: max[0] },
  { type: `${el}-${fields[1]}`, block, label: labels[1], list, field: fields[1], scope: scopes[1], max: max[1], multi: true },
];

export const ITEM_TEXTS = {
  home: [
    // Serviços (2026-12-20): os três elementos opcionais editam a mesma lista (services.parallax.items)
    // Advantage: a cor é a de todos os cards (Estilo › Personalizar), não a do serviço
    ...pair('services-cards', 'services', 'services.parallax.items', ['cardTitle', 'cardText'], ['parallaxTitleMax', 'parallaxTextMax']).map((row, n) => ({
      ...row, color: `services.card.textColors.${row.field}`, colorLabel: n ? 'Cor de descrição (todos os cards)' : 'Cor de nome do serviço (todos os cards)',
    })),
    // Caseart e Locks (2026-12-20): como o Advantage, a cor é a de todos os cards do elemento (Estilo › Personalizar)
    ...pair('services-parallax', 'services', 'services.parallax.items', ['parallaxTitle', 'parallaxText'], ['parallaxTitleMax', 'parallaxTextMax']).map((row, n) => ({
      ...row, color: `services.parallax.textColors.${row.field}`, colorLabel: n ? 'Cor de descrição (todos os cards)' : 'Cor de nome do serviço (todos os cards)',
    })),
    ...pair('services-locks', 'services', 'services.parallax.items', ['locksTitle', 'locksText'], ['parallaxTitleMax', 'parallaxTextMax']).map((row, n) => ({
      ...row, color: `services.locks.textColors.${row.field}`, colorLabel: n ? 'Cor de descrição (todos os cards)' : 'Cor de nome do serviço (todos os cards)',
    })),
  ],
  about: [
    ...pair('values-items', 'values', 'values.items', ['itemsTitle', 'itemsText'], ['itemTitleMax', 'itemTextMax']),
    ...pair('process-steps', 'process', 'process.steps', ['stepsTitle', 'stepsText'], ['itemTitleMax', 'itemTextMax']),
    ...pair('process-locks', 'process', 'process.steps', ['locksTitle', 'locksText'], ['itemTitleMax', 'itemTextMax']),
    ...pair('process-caseart', 'process', 'process.steps', ['caseartTitle', 'caseartText'], ['itemTitleMax', 'itemTextMax']),
  ],
  services: [
    ...pair('list-items', 'list', 'list.items', ['itemsTitle', 'itemsText'], ['serviceTitleMax', 'serviceTextMax']),
    ...pair('list-items2', 'list', 'list.items', ['items2Title', 'items2Text'], ['serviceTitleMax', 'serviceTextMax']),
    ...pair('why-items', 'why', 'why.items', ['itemsTitle', 'itemsText'], ['itemTitleMax', 'itemTextMax']),
    // Cidades: lista de textos; a cor é a de todas as cidades (Cidades › Cores)
    { type: 'areas-items-title', block: 'areas', label: 'Título', list: 'areas.items', color: 'areas.textColors.items', scope: 'itemsTitle', max: 'areaMax', colorLabel: 'Cor das cidades (todas)' },
    ...pair('areas-states', 'areas', 'areas.states.items', ['statesTitle', 'statesText'], ['stateTitleMax', 'stateTextMax']),
    { type: 'areas-hq-title', block: 'areas', label: 'Título', path: 'areas.states.hq.title', scope: 'hqTitle', max: 'hqTitleMax', parent: 'areas-states' },
    { type: 'areas-hq-text', block: 'areas', label: 'Subtítulo', path: 'areas.states.hq.text', scope: 'hqText', max: 'hqTextMax', multi: true, parent: 'areas-states' },
    ...pair('faq-items', 'faq', 'faq.items', ['itemsQ', 'itemsA'], ['questionMax', 'answerMax'], ['Pergunta', 'Resposta'], ['q', 'a']),
    ...pair('faq-locks', 'faq', 'faq.items', ['locksQ', 'locksA'], ['questionMax', 'answerMax'], ['Pergunta', 'Resposta'], ['q', 'a']),
  ],
};
