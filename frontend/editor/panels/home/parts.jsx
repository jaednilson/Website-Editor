/**
 * Painéis genéricos dos blocos da home (cada bloco só informa os caminhos no registro).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useCookiePreview } from '../../lib/cookiePreview.js';
import { Icon } from '../../ui/Icon.jsx';

/** Olho do Cookie Banner: aceso = o aviso aparece no editor (página e celular); apagado = escondido. */
function CookieEye({ name }) {
  const [on, set] = useCookiePreview();
  return (
    <button type="button" className={`ed-elements__eye${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => set(!on)}
      title={on ? `${name}: aparecendo no editor (clique para esconder)` : `${name}: escondido no editor (clique para mostrar)`}
      aria-label={on ? `Esconder ${name} no editor` : `Mostrar ${name} no editor`}>
      <Icon name={on ? 'eye' : 'eyeOff'} size={16} />
    </button>
  );
}
import { ColorField, TextField, Toggle } from '../../ui/index.js';
import ButtonStylePanel from '../parts/ButtonStylePanel.jsx';
import { colorGroups } from '../../lib/colorGroups.js';
import { getIn } from '../../lib/path.js';
import { siteBrand } from '../../lib/brandColors.js';
import { useContainer } from '../ContainerPanels.jsx';

const CEL_ICON = 'M4 5h16v14H4zM8 9h8M8 13h5';

/**
 * Elementos › Adicionar ou remover: lista dos elementos de um bloco (uma linha compacta por elemento).
 * items: [{ id, name, desc, icon, fixed?, path?, mobilePath?, editableWhenOff?, target? }]
 *  target: "componente:tipo" de outra janela (ex.: "cookies:banner") — só Editar, sem alça e sem liga/desliga
 *  - fixed: sempre presente (ex.: título h2) · path: liga/desliga no conteúdo · desc pode ser (draft) => texto
 *  - unique (2026-12-16): elemento só desta página (ex.: Serviços em /services) — fica na caixa .elements, abaixo da
 *    lista dos elementos globais (os que todo bloco tem: Epígrafe, Título, Subtítulo, Botão, Imagens…)
 *  - offWhenOn: caminhos desligados quando este liga (um OU outro: Serviços | Serviços 2)
 * cel: { block, eligible, elementMember } — primeira linha "Container" (.container-element).
 *  Título, Subtítulo e Botão têm a alça ⠿ (antes do ícone):
 *   - arrastar para dentro da área do Container = entra (aparece dentro, menor, como filho)
 *   - arrastar para fora = sai (2026-12-14: solto em qualquer lugar fora do Container — outra linha, a dica,
 *     o resto da janela ou a página —, o elemento sai dele)
 *   - arrastar entre os filhos = muda a ordem (de cima para baixo = ordem no site)
 *  Teclado (na alça): Enter entra/sai do Container · ↑ ↓ mudam a ordem dentro dele.
 */
export function BlockElementsPanel({ draft, device, update, select, selectIn, items, cel = null, libraryControls = false, noElementsHead = false }) {
  const [container, saveContainer] = useContainer(draft, update, cel?.block ?? '');
  const drag = useRef(null);             // membro sendo arrastado
  const inside = useRef(false);          // o arraste terminou dentro do Container (na linha dele ou entre os filhos)?
  const [over, setOver] = useState(null); // destaque: 'cel' | `${membro}:top|bottom`
  const members = cel ? container.members.filter((m) => cel.eligible.includes(m)) : [];
  const memberOf = (el) => cel?.elementMember[el.id] ?? null;
  const byMember = Object.fromEntries(items.filter(memberOf).map((el) => [memberOf(el), el]));
  const setMembers = (next) => saveContainer({ members: next });
  const visibilityPath = (el) => device === 'mobile' && el.mobilePath ? el.mobilePath : el.path;
  const isOn = (el) => el.fixed || Boolean(el.target) || Boolean(getIn(draft, visibilityPath(el)) ?? getIn(draft, el.path));

  // Soltar: dentro do Container (numa posição) ou fora dele
  const dropAt = (index) => {
    const m = drag.current;
    if (!m) return;
    const rest = members.filter((x) => x !== m);
    const at = Math.max(0, Math.min(index ?? rest.length, rest.length));
    inside.current = true;
    setMembers([...rest.slice(0, at), m, ...rest.slice(at)]);
  };
  const dropOutside = () => {
    const m = drag.current;
    if (m && members.includes(m)) setMembers(members.filter((x) => x !== m));
  };
  const end = () => { drag.current = null; setOver(null); };
  // Fim do arraste: sem ter caído dentro do Container, um elemento que estava nele sai (como soltar sobre outra linha)
  const finish = () => {
    if (drag.current && !inside.current) dropOutside();
    end();
  };

  // Elementos desta página (2026-12-17): o nome pode ser trocado (clique no nome; Enter ou clique fora salva; Esc desiste)
  const renamable = (el) => el.unique && draft.elementNames !== undefined;
  const nameOf = (el) => (renamable(el) && !Array.isArray(draft.elementNames) && draft.elementNames[el.id]) || el.name;
  const rename = (el, value) => {
    const names = Array.isArray(draft.elementNames) ? {} : { ...draft.elementNames };
    const v = value.trim().replace(/\s+/g, ' ').slice(0, 40);
    if (!v || v === el.name) delete names[el.id];
    else names[el.id] = v;
    if ((names[el.id] ?? '') !== ((Array.isArray(draft.elementNames) ? null : draft.elementNames[el.id]) ?? '')) {
      update('elementNames', names, { allDevices: true });
    }
  };

  const editButton = (name, onClick, disabled = false) => {
    const button = <button type="button" className={libraryControls ? 'edweb_btn' : 'ed-chip ed-chip--sm'}
      onClick={onClick} disabled={disabled} aria-label={`Editar ${name}`}>
      {libraryControls ? <span className="edweb_texto">Editar</span> : 'Editar'}
    </button>;
    return libraryControls ? <div className="edweb_buttons">{button}</div> : button;
  };
  const description = (text) => libraryControls
    ? <span className="edweb_wrap_info"><span className="edweb_meta">{text}</span></span>
    : <span>{text}</span>;
  const row = (el0, child = false) => {
    const el = { ...el0, name: nameOf(el0) };
    const on = isOn(el);
    const desc = typeof el.desc === 'function' ? el.desc(draft) : el.desc;
    const m = memberOf(el);
    // Alça ⠿ (2026-12-20, o editor todo): aparece e arrasta também com o elemento desligado — a ordem no Container
    // fica pronta; no site o elemento desligado continua sem aparecer
    const handle = Boolean(m);
    const i = members.indexOf(m);
    const onKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setMembers(child ? members.filter((x) => x !== m) : [...members, m]);
      } else if (child && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        const j = i + (e.key === 'ArrowUp' ? -1 : 1);
        if (j < 0 || j >= members.length) return;
        const next = members.slice();
        [next[i], next[j]] = [next[j], next[i]];
        setMembers(next);
      }
    };
    return (
      <li key={`${el.id}-${el.name}`}
        className={`ed-elements__item${on ? ' is-on' : ''}${child ? ' ed-elements__item--child' : ''}${over === `${m}:top` ? ' is-drop-top' : ''}${over === `${m}:bottom` ? ' is-drop-bottom' : ''}`}
        onDragOver={child ? (e) => {
          if (!drag.current) return;
          e.preventDefault();
          e.stopPropagation();
          const r = e.currentTarget.getBoundingClientRect();
          setOver(`${m}:${e.clientY < r.top + r.height / 2 ? 'top' : 'bottom'}`);
        } : undefined}
        onDrop={child ? (e) => {
          e.preventDefault();
          e.stopPropagation();
          const r = e.currentTarget.getBoundingClientRect();
          const rest = members.filter((x) => x !== drag.current);
          const base = rest.indexOf(m);
          dropAt(e.clientY < r.top + r.height / 2 ? base : base + 1);
          end();
        } : undefined}>
        {handle ? (
          <span className="ed-elements__drag" role="button" tabIndex={0} draggable
            aria-label={child ? `${el.name} no Container: arraste para fora para tirar ou para cima/baixo para ordenar (Enter tira, setas ordenam)` : `Arraste ${el.name} para o Container (Enter também põe)`}
            title={child ? 'Arraste para ordenar ou para fora do Container' : 'Arraste para o Container'}
            onDragStart={(e) => { drag.current = m; inside.current = false; e.dataTransfer.setData('text/plain', m); e.dataTransfer.effectAllowed = 'move'; }}
            onDragEnd={finish} onKeyDown={onKey}>⠿</span>
        ) : null}
        <span className="ed-elements__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={el.icon} /></svg>
        </span>
        <span className="ed-elements__text">
          {renamable(el0) ? <ElementName name={el.name} fallback={el0.name} onSave={(v) => rename(el0, v)} /> : <strong>{el.name}</strong>}
          {!child && description(desc)}
        </span>
        {editButton(el.name, () => (el.target ? selectIn(...el.target.split(':')) : select(el.id)), !on && !el.editableWhenOff)}
        {el.eye ? (
          <CookieEye name={el.name} />
        ) : el.target ? (
          <span className="ed-elements__slot" aria-hidden="true" />
        ) : el.fixed ? (
          <span className="ed-elements__fixed">Fixo</span>
        ) : (
          <Toggle classes={libraryControls ? { root: 'edweb_toggle_switch', wrap: 'edweb_wrap_toggle', input: 'edweb_input_switch', label: 'edweb_label' } : undefined}
            label={<span className="sr-only">{on ? `Remover ${el.name}` : `Adicionar ${el.name}`}</span>}
            checked={on} onChange={(v) => {
              // Elementos desta página (.elements): sempre Desktop e Mobile, qualquer que seja o seletor (2026-12-16)
              const opts = el.unique ? { allDevices: true } : undefined;
              update(visibilityPath(el), v, opts);
              if (v) (el.offWhenOn ?? []).forEach((p) => update(p, false, opts)); // só um ligado (ex.: Serviços | Serviços 2)
            }} />
        )}
      </li>
    );
  };

  return (
    <>
      <ul className="ed-elements"
        onDragOver={(e) => { if (drag.current) { e.preventDefault(); setOver(null); } }}
        onDrop={(e) => { e.preventDefault(); dropOutside(); end(); }}>
        {cel && (
          <li className={`ed-elements__item ed-cel${members.length ? ' is-on' : ''}${over === 'cel' ? ' is-over' : ''}`}
            onDragOver={(e) => { if (drag.current) { e.preventDefault(); e.stopPropagation(); if (over !== 'cel' && !String(over).includes(':')) setOver('cel'); } }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(null); }}
            onDrop={(e) => { e.preventDefault(); e.stopPropagation(); dropAt(null); end(); }}>
            <div className="ed-cel__head">
              <span className="ed-elements__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={CEL_ICON} /></svg>
              </span>
              <span className="ed-elements__text">
                <strong>Container</strong>
                {description(members.length ? 'De cima para baixo = ordem no site.' : `Solte aqui: ${cel.eligible.map((x) => byMember[x]?.name).filter(Boolean).join(', ')}.`)}
              </span>
              {editButton('Container', () => select(`${cel.block}-container`))}
            </div>
            {members.length > 0 && <ul className="ed-cel__kids">{members.map((m) => byMember[m] && row(byMember[m], true))}</ul>}
          </li>
        )}
        {noElementsHead && !items.length && <li className="edweb_hint">Este bloco não tem elementos opcionais.</li>}
        {/* noElementsHead (2026-12-20): Elementos Opcionais — os únicos entram na própria lista, sem a caixa .elements (como o Banner) */}
        {items.filter((el) => (noElementsHead || !el.unique) && !members.includes(memberOf(el))).map((el) => row(el))}
      </ul>
      {!noElementsHead && items.some((el) => el.unique) && (
        <section className="elements" aria-labelledby={`elements-${cel?.block ?? 'block'}`}>
          <header className="elements__head">
            <strong className="elements__title" id={`elements-${cel?.block ?? 'block'}`}>Elementos desta página</strong>
            <span className="elements__hint">Só existem nesta página.</span>
          </header>
          <ul className="ed-elements elements__list">{items.filter((el) => el.unique).map((el) => row(el))}</ul>
        </section>
      )}
    </>
  );
}

/**
 * Nome editável de um elemento (Elementos desta página, 2026-12-17): só o nome é clicável; vira um campo de texto.
 * Enter ou clique fora salva · Esc desiste · vazio volta ao nome padrão (fallback).
 */
function ElementName({ name, fallback, onSave }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const input = useRef(null);
  useEffect(() => { if (editing) input.current?.select(); }, [editing]);
  if (!editing) {
    return (
      <strong className="elements__name" role="button" tabIndex={0} title="Clique para renomear"
        aria-label={`${name}: clique para renomear`}
        onClick={() => { setValue(name); setEditing(true); }}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); setValue(name); setEditing(true); } }}>
        {name}
      </strong>
    );
  }
  const done = (save) => {
    setEditing(false);
    if (save) onSave(value);
  };
  return (
    <input ref={input} className="edweb_input elements__name-input" value={value} maxLength={40} placeholder={fallback}
      aria-label="Nome do elemento (Enter salva, Esc desiste)"
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => done(true)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') { e.preventDefault(); done(true); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(false); }
      }} />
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
export function BlockButtonPanel({ draft, update, errors, limits, path, where, hideToggle = false }) {
  const btn = getIn(draft, path);
  const textFieldClasses = hideToggle
    ? { root: 'edweb_texto_input', label: 'edweb_rotulo', error: 'edweb_error', hint: 'edweb_hint' }
    : {};
  const textInputClass = hideToggle ? 'edweb_input' : undefined;
  return (
    <>
      {/* hideToggle: o liga/desliga fica só em Elementos (Banner, como no Botão CTA do header) */}
      {!hideToggle && <Toggle label={`Mostrar botão ${where}`} checked={btn.visible} onChange={(v) => update(`${path}.visible`, v)} />}
      <TextField classes={textFieldClasses} inputClass={textInputClass} label="Texto do botão" value={btn.label} maxLength={limits.labelMax}
        error={errors[`${path}.label`]} onChange={(v) => update(`${path}.label`, v)} />
      <TextField classes={textFieldClasses} inputClass={textInputClass} label="Link" hint="/pagina, #secao ou https://..." value={btn.href}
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
  return <ButtonStylePanel {...props} path={path} previewKey={previewKey} colorsFor={colorsFor} noun={noun}
    colorFontFirst={path === 'banner.buttonStyle'} />;
}

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
BlockButtonStylePanel.deviceAware = true;
