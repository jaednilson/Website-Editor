import { IconButton, Toggle } from '../ui/index.js';
import { PAGE_BLOCKS, blockDisplayName, isBlockOn, missingH1, pageOf, setBlockOn } from '../lib/pageBlocks.js';

/**
 * Bloco › Modelos: todos os blocos da página, com chave liga/desliga e ordem (↑↓).
 * Desativado = some para o visitante; no editor vira uma "Faixa Fina" no lugar.
 * O footer é global: aqui ele é ligado/desligado só nesta página e fica sempre por último.
 */
export default function BlocksListPanel({ site, updateIn, selectIn, pagePath: path }) {
  const page = pageOf(site);
  if (!page) return <p className="ed-field__hint">Esta página não tem blocos.</p>;
  const blocks = PAGE_BLOCKS[page];
  const order = site[page].blocks.order;

  const move = (i, dir) => {
    const next = order.slice();
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    updateIn(page)('blocks.order', next);
  };
  // Nome do bloco (Config ⚙) no lugar do nome fixo
  const rows = [...order.map((id) => ({ id, ...blocks[id], name: blockDisplayName(site, page, id, blocks[id]?.name) })), { id: 'footer', name: 'Footer', global: true }];
  const active = rows.filter((r) => isBlockOn(site, page, r.id, path)).length;

  return (
    <>
      <p className="ed-field__hint">
        Ligue ou desligue cada bloco desta página e mude a ordem com as setas. Bloco desligado não aparece para o
        visitante; aqui no editor ele vira uma <strong>Faixa Fina</strong> no lugar, para você reativar quando quiser.
      </p>
      {missingH1(site, page) && (
        <p className="ed-warning" role="status">
          O bloco com o título principal (h1) está desativado: a página ficou sem h1 e o Google perde pontos de SEO.
        </p>
      )}
      {active === 0 && (
        <p className="ed-recommend" role="status">Todos os blocos estão desativados: a página mostra só o header.</p>
      )}
      <ol className="ed-blocks">
        {rows.map((r, i) => {
          const on = isBlockOn(site, page, r.id, path);
          const isFooter = r.id === 'footer';
          return (
            <li key={r.id} className={`ed-blocks__item${on ? '' : ' is-off'}`}>
              <span className="ed-blocks__num" aria-hidden="true">{i + 1}</span>
              <span className="ed-blocks__text">
                <strong>{r.name}</strong>
                <span>{on ? 'Ativo' : 'Desativado · Faixa Fina'}{isFooter ? ' · igual em todas as páginas' : ''}{r.h1 ? ' · título principal (h1)' : ''}</span>
              </span>
              {!isFooter && (
                <>
                  <IconButton icon="up" label={`Subir ${r.name}`} disabled={i === 0} onClick={() => move(i, -1)} />
                  <IconButton icon="down" label={`Descer ${r.name}`} disabled={i === order.length - 1} onClick={() => move(i, 1)} />
                </>
              )}
              <button type="button" className="ed-chip ed-chip--sm" onClick={() => (isFooter ? selectIn('footer', 'contact') : selectIn(page, r.id))}
                aria-label={`Editar ${r.name}`}>Editar</button>
              <Toggle label={<span className="sr-only">{on ? `Desativar ${r.name}` : `Ativar ${r.name}`}</span>}
                checked={on} onChange={(v) => setBlockOn(site, updateIn, page, r.id, v, path)} />
            </li>
          );
        })}
      </ol>
    </>
  );
}
