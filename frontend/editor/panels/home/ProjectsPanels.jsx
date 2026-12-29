/** Painéis específicos do bloco 4 — Projetos (portfólio). */
import { useState } from 'react';
import { Button, IconButton, ImageUpload, RangeField, TextField } from '../../ui/index.js';
import { useRequestedItem } from '../../lib/openItem.js';

/** Projetos › Lista: adicionar, remover, reordenar e editar cada projeto (foto, nome, legenda, link). */
export function ProjectsItemsPanel({ draft, update, api, errors, limits, images }) {
  const items = draft.projects.items;
  // clique no item na tela abre este item (2026-12-20)
  const [open, setOpen] = useState(0);
  useRequestedItem('projects.items', setOpen);
  const setItems = (next) => update('projects.items', next);

  const move = (i, dir) => {
    const next = items.slice();
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next);
    setOpen(i + dir);
  };
  const add = () => {
    setItems([...items, { image: null, alt: '', title: 'New project', caption: '', href: '' }]);
    setOpen(items.length);
  };

  return (
    <>
      {errors['projects.items'] && <p className="ed-field__error">{errors['projects.items']}</p>}
      <ol className="ed-list">
        {items.map((item, i) => {
          const hasError = Object.keys(errors).some((k) => k.startsWith(`projects.items.${i}.`));
          const thumb = item.image?.variants?.[0]?.src;
          return (
            <li key={i} data-ed-list-item={`projects.items:${i}`} className={`ed-list__item ed-card-item${open === i ? ' is-open' : ''}`}>
              <div className="ed-card-item__head">
                <button type="button" className="ed-card-item__toggle" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                  <span className="ed-card-item__thumb">{thumb ? <img src={thumb} alt="" /> : null}</span>
                  <span className="ed-card-item__title">{item.title || `Projeto ${i + 1}`}</span>
                  {hasError && <span className="window_edit__error" title="Há erros aqui" />}
                </button>
                <IconButton icon="up" label="Mover para cima" disabled={i === 0} onClick={() => move(i, -1)} />
                <IconButton icon="down" label="Mover para baixo" disabled={i === items.length - 1} onClick={() => move(i, 1)} />
                <IconButton icon="trash" label="Remover projeto" variant="danger" disabled={items.length <= 1}
                  onClick={() => { setItems(items.filter((_, j) => j !== i)); setOpen(-1); }} />
              </div>

              {open === i && (
                <div className="ed-card-item__body">
                  <ImageUpload
                    api={api}
                    preset="project-img"
                    policy={images['project-img']}
                    value={item.image}
                    error={errors[`projects.items.${i}.image`]}
                    removeLabel="Remover foto"
                    previewClass="ed-project-preview"
                    emptyPreview={<span style={{ fontWeight: 500, color: '#6b7280' }}>Sem foto: aparece um quadro neutro</span>}
                    onChange={(media) => update(`projects.items.${i}.image`, media)}
                  />
                  {item.image && (
                    <TextField label="Texto alternativo" hint="Descreva a foto (ex.: Fachada de casa moderna em Houston)."
                      value={item.alt} maxLength={limits.imageAltMax} error={errors[`projects.items.${i}.alt`]}
                      onChange={(v) => update(`projects.items.${i}.alt`, v)} />
                  )}
                  <TextField label="Nome do projeto" value={item.title} maxLength={limits.projectTitleMax}
                    error={errors[`projects.items.${i}.title`]} onChange={(v) => update(`projects.items.${i}.title`, v)} />
                  <TextField label="Legenda" placeholder="Residential · Houston, TX" value={item.caption} maxLength={limits.projectCaptionMax}
                    onChange={(v) => update(`projects.items.${i}.caption`, v)} />
                  <TextField label="Link (opcional)" placeholder="/projects/nome-do-projeto" value={item.href}
                    error={errors[`projects.items.${i}.href`]} onChange={(v) => update(`projects.items.${i}.href`, v)} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <Button icon="plus" disabled={items.length >= limits.projectsMax} onClick={add}>
        Adicionar projeto {items.length >= limits.projectsMax && `(máx. ${limits.projectsMax})`}
      </Button>
    </>
  );
}

/** Projetos › Estilo › Aparência: cantos dos cards. */
export function ProjectsStylePanel({ draft, update, limits }) {
  return (
    <RangeField label="Arredondamento dos cards (border-radius)" unit="px" min={0} max={limits.cardRadiusMax}
      value={draft.projects.radius} onChange={(v) => update('projects.radius', v)} />
  );
}
