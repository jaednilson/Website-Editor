/**
 * Painéis genéricos dos blocos da home (cada bloco só informa os caminhos no registro).
 */
import { useMemo } from 'react';
import { ColorField, TextField, Toggle } from '../../ui/index.js';
import ButtonStylePanel from '../parts/ButtonStylePanel.jsx';
import { colorGroups } from '../../lib/colorGroups.js';
import { getIn } from '../../lib/path.js';
import { siteBrand } from '../../lib/brandColors.js';

/**
 * Elementos › Adicionar ou remover: lista dos elementos de um bloco.
 * items: [{ id, name, desc, icon, fixed? , path? (booleano liga/desliga), editable? }]
 *  - fixed: sempre presente (ex.: título h2)
 *  - path:  caminho do liga/desliga no conteúdo
 *  - desc pode ser função (draft) => texto
 */
export function BlockElementsPanel({ draft, update, select, items }) {
  return (
    <>
      <p className="ed-field__hint">Ligue os elementos do bloco. Os textos também podem ser editados direto na página.</p>
      <ul className="ed-elements">
        {items.map((el) => {
          const on = el.fixed || Boolean(getIn(draft, el.path));
          const desc = typeof el.desc === 'function' ? el.desc(draft) : el.desc;
          return (
            <li key={`${el.id}-${el.name}`} className={`ed-elements__item${on ? ' is-on' : ''}`}>
              <span className="ed-elements__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={el.icon} /></svg>
              </span>
              <span className="ed-elements__text"><strong>{el.name}</strong><span>{desc}</span></span>
              <button type="button" className="ed-chip ed-chip--sm" onClick={() => select(el.id)}
                disabled={!on && !el.editableWhenOff} aria-label={`Editar ${el.name}`}>Editar</button>
              {el.fixed ? (
                <span className="ed-elements__fixed">Fixo</span>
              ) : (
                <Toggle label={<span className="sr-only">{on ? `Remover ${el.name}` : `Adicionar ${el.name}`}</span>}
                  checked={on} onChange={(v) => update(el.path, v)} />
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Estilo › Fundo: cor de fundo de um bloco (path = caminho da cor). */
export function BlockColorPanel({ draft, site, update, errors, path }) {
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <ColorField label="Cor de fundo do bloco" value={getIn(draft, path)} groups={groups} error={errors[path]}
      hint="A cor dos textos (clara ou escura) se ajusta sozinha para manter a leitura."
      onChange={(v) => update(path, v)} />
  );
}

/** Botão › Texto e link (path = caminho do objeto { visible, label, href }). */
export function BlockButtonPanel({ draft, update, errors, limits, path, where }) {
  const btn = getIn(draft, path);
  return (
    <>
      <Toggle label={`Mostrar botão ${where}`} checked={btn.visible} onChange={(v) => update(`${path}.visible`, v)} />
      <TextField label="Texto do botão" value={btn.label} maxLength={limits.labelMax}
        error={errors[`${path}.label`]} onChange={(v) => update(`${path}.label`, v)} />
      <TextField label="Link" hint="/pagina, #secao ou https://..." value={btn.href}
        error={errors[`${path}.href`]} onChange={(v) => update(`${path}.href`, v)} />
    </>
  );
}

/**
 * Botão › Estilo › Estilo do botão: mesmo componente dos botões do header.
 * path = caminho do estilo (ex.: 'about.buttonStyle'); bgPath = cor de fundo do bloco.
 */
export function BlockButtonStylePanel({ path, bgPath, previewKey, noun, ...props }) {
  const brand = siteBrand(props.site); // automático = cor do logo
  const colorsFor = (draft) => {
    const blockBg = getIn(draft, bgPath);
    const style = getIn(draft, path);
    const solid = (c, fallback) => (c === '' ? fallback : c === 'transparent' ? blockBg : c);
    const normalBg = solid(style.normal.bg, brand.main);
    return {
      normal: { bg: normalBg, color: style.normal.color || brand.on },
      hover: {
        bg: solid(style.hover.bg, style.normal.bg !== '' ? normalBg : brand.hover),
        color: style.hover.color || style.normal.color || brand.on,
      },
    };
  };
  return <ButtonStylePanel {...props} path={path} previewKey={previewKey} colorsFor={colorsFor} noun={noun} />;
}
