import { Button, IconButton, TextField } from '../ui/index.js';
import { useRequestedItem } from '../lib/openItem.js';

const LINK_HINT = '/pagina, #secao ou https://...';

export default function NavPanel({ draft, update, errors, limits }) {
  const items = draft.nav;
  const setItems = (next) => update('nav', next);
  // Clique num item do menu na tela (2026-12-20): os itens já ficam abertos; o painel rola até o clicado
  useRequestedItem('nav', () => {});

  const move = (i, dir) => {
    const next = items.slice();
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next);
  };

  return (
    <>
      {errors.nav && <p className="ed-field__error">{errors.nav}</p>}
      <ol className="ed-list">
        {items.map((item, i) => (
          <li className="ed-list__item" key={i} data-ed-list-item={`nav:${i}`}>
            <div className="ed-list__fields">
              <TextField label={`Item ${i + 1}`} value={item.label} maxLength={limits.labelMax}
                error={errors[`nav.${i}.label`]} onChange={(v) => update(`nav.${i}.label`, v)} />
              <TextField label="Link" placeholder={LINK_HINT} value={item.href}
                error={errors[`nav.${i}.href`]} onChange={(v) => update(`nav.${i}.href`, v)} />
            </div>
            <div className="ed-list__actions">
              <IconButton icon="up" label="Mover para cima" disabled={i === 0} onClick={() => move(i, -1)} />
              <IconButton icon="down" label="Mover para baixo" disabled={i === items.length - 1} onClick={() => move(i, 1)} />
              <IconButton icon="trash" label="Remover item" variant="danger" onClick={() => setItems(items.filter((_, j) => j !== i))} />
            </div>
          </li>
        ))}
      </ol>
      <Button icon="plus" disabled={items.length >= limits.navMax}
        onClick={() => setItems([...items, { label: 'New page', href: '/' }])}>
        Adicionar item {items.length >= limits.navMax && `(máx. ${limits.navMax})`}
      </Button>
    </>
  );
}
