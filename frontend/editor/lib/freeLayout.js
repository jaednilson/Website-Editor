/**
 * Posicionamento livre em uma linha (1D), sem sobreposição.
 * Blocos têm largura fixa; o bloco arrastado vai para onde o usuário quer, os demais
 * mantêm sua posição, sendo empurrados apenas quando necessário para respeitar a
 * margem mínima (gap) e os limites da página (min/max).
 */

/**
 * @param {{id:string, x:number, w:number}[]} blocks  posições originais (x = borda esquerda)
 * @param {string} dragId                              bloco arrastado
 * @param {number} dragX                               posição desejada do bloco arrastado
 * @param {{min:number, max:number, gap:number}} box
 * @returns {{id:string, x:number, w:number}[]}        blocos na nova ordem, com x resolvido
 */
export function solve(blocks, dragId, dragX, { min, max, gap }) {
  const dragged = blocks.find((b) => b.id === dragId);
  const dragCenter = dragX + dragged.w / 2;

  // Ordem: os demais pelo centro original; o arrastado pelo centro desejado.
  // (Passar do meio de um vizinho faz os dois trocarem de lado.)
  const items = blocks
    .map((b) => ({ ...b, want: b.id === dragId ? dragX : b.x, c: b.id === dragId ? dragCenter : b.x + b.w / 2 }))
    .sort((a, b) => a.c - b.c || (a.id === dragId ? 1 : -1));
  const k = items.findIndex((b) => b.id === dragId);
  const x = items.map((b) => b.want);

  // Empurra a partir do arrastado: direita e esquerda.
  for (let i = k + 1; i < items.length; i++) x[i] = Math.max(x[i], x[i - 1] + items[i - 1].w + gap);
  for (let i = k - 1; i >= 0; i--) x[i] = Math.min(x[i], x[i + 1] - items[i].w - gap);

  // Limites da página: se algo passou da borda, empurra de volta (inclusive o arrastado).
  const last = items.length - 1;
  x[last] = Math.min(x[last], max - items[last].w);
  for (let i = last - 1; i >= 0; i--) x[i] = Math.min(x[i], x[i + 1] - items[i].w - gap);
  x[0] = Math.max(x[0], min);
  for (let i = 1; i <= last; i++) x[i] = Math.max(x[i], x[i - 1] + items[i - 1].w + gap);

  return items.map((b, i) => ({ id: b.id, x: x[i], w: b.w }));
}

/**
 * O arraste só enxerga os blocos visíveis. Os desligados (fora do HTML) voltam para a
 * fila completa logo depois do vizinho que os antecedia, com vão zero — então não
 * mudam nada na tela agora e reaparecem no mesmo lugar se forem religados.
 * @param {{order: string[], space: number[]}} visible  layout dos blocos visíveis
 * @param {{order: string[], space: number[]}} previous layout completo anterior
 */
export function withHidden(visible, previous) {
  const order = visible.order.slice();
  const space = visible.space.slice();
  previous.order.forEach((id, i) => {
    if (order.includes(id)) return;
    let pos = 0;
    for (let j = i - 1; j >= 0; j--) {
      const k = order.indexOf(previous.order[j]);
      if (k !== -1) {
        pos = k + 1;
        break;
      }
    }
    order.splice(pos, 0, id);
    space.splice(pos + 1, 0, 0);
  });
  return { order, space };
}

/**
 * Converte posições em pixels para o formato salvo: ordem + proporção de cada vão
 * (antes, entre e depois dos blocos), em % do espaço livre.
 */
export function toLayout(placed, { min, max, gap }) {
  const gaps = [];
  let cursor = min;
  placed.forEach((b, i) => {
    gaps.push(Math.max(0, b.x - cursor - (i === 0 ? 0 : gap)));
    cursor = b.x + b.w;
  });
  gaps.push(Math.max(0, max - cursor));
  const total = gaps.reduce((s, g) => s + g, 0);
  const space = total > 0 ? gaps.map((g) => Math.round((g * 100000) / total) / 1000) : gaps.map(() => 0);
  return { order: placed.map((b) => b.id), space };
}
