import { useId, useState } from 'react';
import { RangeField } from '../../ui/index.js';
import { EstadosSelect } from '../../ui/EstadosSelect.jsx';
import { PosicaoTexto } from '../../ui/PosicaoTexto.jsx';

// Mesmos padrões de BannerSlider::NAV_DEFAULTS no PHP (conteúdo antigo, sem "nav", fica com tudo ligado e 3 s).
const NAV_DEFAULTS = {
  arrows: true, bullets: true, bulletsPosition: '', arrowModel: 'chevron', hoverArrowModel: '',
  normalAnimation: 'none', hoverAnimation: 'none', size: 50, interval: 3, transition: 'slide',
  bulletSize: 10, bulletNormalAnimation: 'none', bulletHoverAnimation: 'none',
};
const BULLET_POSITIONS = [
  ['bottom-left', 'Inferior esquerdo'],
  ['bottom-right', 'Inferior direito'],
];
const RANGE_CLASSES = { root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' };
const SELECT_HOVER_CLASSES = {
  root: 'edweb_input_select_with_hover',
  wrap: 'edweb_wrap',
  group: 'edweb_group',
  label: 'edweb_label',
};

/**
 * Seta no desenho do modelo; a "anterior" é espelhada (igual ao site). .banner-slider__arrow-icon traz as
 * animações do CSS do site (lidas no span pai: data-arrow-normal / data-arrow-hover / data-arrow-preview-hover).
 */
function Seta({ path, prev = false }) {
  return (
    <svg className={`edweb_slider_seta banner-slider__arrow-icon${prev ? ' edweb_slider_seta--prev' : ''}`} viewBox="0 0 24 24"
      width="50" height="50"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

/**
 * Banner › Slider rotativo › Navegação: setas anterior/próximo (modelo Normal | Hover, como no Scrow Down),
 * bolinhas e tempo de cada slide. Cor automática (clara, com sombra).
 * .edweb_preview_90px
 *     .edweb_rotulo                ("Preview da navegação")
 *     .edweb_viewer
 *         .edweb_viewer_wrap       (faixa com a cor do Banner; o mouse em cima mostra o Hover)
 *             .edweb_viewer_loaded (setas + bolinhas)
 *         .edweb_hint
 * (Mostrar setas / Mostrar bolinhas: em Controles, .edweb_toggle_switch)
 * .edweb_input_select           ("Transição dos slides")
 *     .edweb_rotulo
 *     .edweb_select
 * .edweb_input_range           ("Tempo de cada slide")
 *     .edweb_rotulo
 *     .edweb_range
 *     .edweb_hint
 */
export default function SliderNavPanel({ draft, update, limits }) {
  const [hover, setHover] = useState(false);
  const transitionId = useId();
  const nav = { ...NAV_DEFAULTS, ...(draft.banner.slider.nav ?? {}) };
  const models = limits.sliderArrowModels ?? {};
  const shown = models[(hover && nav.hoverArrowModel) || nav.arrowModel] ?? models.chevron;
  const set = (field, value) => update('banner.slider.nav', { ...nav, [field]: value });
  // Transição: aplica direto no slider da página e já mostra uma troca, antes de salvar.
  // Sem nova prévia do PHP (ela recriaria o slider e voltaria ao 1º slide no meio da animação).
  const setTransition = (value) => {
    update('banner.slider.nav', { ...nav, transition: value }, { rerender: false });
    const slider = document.querySelector('.site-banner__slider');
    if (!slider) return;
    slider.dataset.transition = value;
    const total = slider.slides?.length ?? 0;
    if (total > 1 && typeof slider.show === 'function') slider.show((slider.index + 1) % total, false);
  };
  const count = Math.max(draft.banner.slider.slides?.length ?? 0, 3);

  return (
    <>
      <div className="edweb_preview_90px">
        <span className="edweb_rotulo">Preview da navegação</span>
        <div className="edweb_viewer">
          <div className="edweb_viewer_wrap edweb_slider_nav" style={{ backgroundColor: draft.banner.background.color }}
            onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} aria-hidden="true">
            <div className="edweb_viewer_loaded" data-arrow-normal={nav.normalAnimation} data-arrow-hover={nav.hoverAnimation}
              data-arrow-preview-hover={hover ? '' : undefined}>
              {/* key: reinicia a animação ao trocar o estado ou a escolha */}
              {nav.arrows && shown && <Seta key={`p-${hover}-${nav.normalAnimation}-${nav.hoverAnimation}`} path={shown.path} prev />}
              {nav.arrows && shown && <Seta key={`n-${hover}-${nav.normalAnimation}-${nav.hoverAnimation}`} path={shown.path} />}
              {nav.bullets && (
                <span className="edweb_slider_bullets">
                  {Array.from({ length: count }, (_, i) => (
                    <span key={i} className={`edweb_slider_bullet${i === 0 ? ' is-active' : ''}`} />
                  ))}
                </span>
              )}
            </div>
          </div>
          <p className="edweb_hint">
            {!nav.arrows && !nav.bullets
              ? 'Sem setas e sem bolinhas: os slides só trocam sozinhos.'
              : nav.arrows ? (hover ? 'Hover' : 'Normal — passe o mouse para ver o Hover') : 'Cor automática: clara, com sombra.'}
          </p>
        </div>
      </div>


      <div className="edweb_input_select">
        <label className="edweb_rotulo" htmlFor={transitionId}>Transição dos slides</label>
        <select className="edweb_select" id={transitionId} value={nav.transition} onChange={(e) => setTransition(e.target.value)}>
          {Object.entries(limits.sliderTransitions ?? {}).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select>
      </div>

      <RangeField classes={RANGE_CLASSES} label="Tempo de cada slide" unit=" s"
        min={limits.sliderIntervalMin ?? 2} max={limits.sliderIntervalMax ?? 15}
        value={nav.interval} onChange={(v) => set('interval', v)}
        hint="Transição e tempo valem para todos os slides. Ao escolher a transição, o slider da página já mostra uma troca. Setas e bolinhas só aparecem com 2 slides ou mais; depois de um clique, o tempo recomeça a contar." />
    </>
  );
}

/** Banner › Slider rotativo › Navegação › Controles: posição das bolinhas (inferior esquerda ou direita). */
/**
 * Exibição de controles (Mostrar setas / Mostrar bolinhas):
 * .edweb_toggle_switch
 *     .edweb_rotulo            ("Exibição de controles")
 *         .edweb_input_switch
 *         .edweb_label
 *         .edweb_input_switch
 *         .edweb_label
 */
function ExibicaoControles({ nav, set }) {
  const id = useId();
  const items = [['arrows', 'Mostrar setas (anterior e próximo)'], ['bullets', 'Mostrar bolinhas']];
  return (
    <div className="edweb_toggle_switch" role="group" aria-label="Exibição de controles">
      <div className="edweb_rotulo">
        Exibição de controles
        {items.map(([field, label]) => [
          <input key={`${field}-input`} className="edweb_input_switch" type="checkbox" role="switch" id={`${id}-${field}`}
            checked={nav[field]} onChange={(e) => set(field, e.target.checked)} />,
          <label key={`${field}-label`} className="edweb_label" htmlFor={`${id}-${field}`}>{label}</label>,
        ])}
      </div>
    </div>
  );
}

export function SliderControlsPanel({ draft, update, limits }) {
  const nav = { ...NAV_DEFAULTS, ...(draft.banner.slider.nav ?? {}) };
  const set = (field, value) => update('banner.slider.nav', { ...nav, [field]: value });
  const models = limits.sliderArrowModels ?? {};
  const options = Object.entries(models).map(([id, m]) => <option key={id} value={id}>{m.label}</option>);
  const arrowPath = (models[nav.arrowModel] ?? models.chevron)?.path;
  // Setas só ilustram o preview (não são clicáveis); aparecem com "Mostrar setas" ligado.
  const overlay = nav.arrows && arrowPath ? ['prev', 'next'].map((side) => (
    <svg key={side} className={`edweb_posicao_seta edweb_posicao_seta--${side}`} viewBox="0 0 24 24" width="24" height="24"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={arrowPath} />
    </svg>
  )) : null;
  return (
    <>
      <PosicaoTexto
        label="Posição e preview de controles"
        positions={BULLET_POSITIONS}
        value={nav.bulletsPosition}
        onChange={(v) => set('bulletsPosition', v)}
        overlay={overlay}
      />
      <ExibicaoControles nav={nav} set={set} />
      {/* Tamanho e Animação das bolinhas: só com "Mostrar bolinhas" ligado (10 a 50 px; a área de toque cresce junto) */}
      {nav.bullets && (<>
        <RangeField classes={RANGE_CLASSES} label="Tamanho das bolinhas" unit=" px"
          min={limits.sliderBulletSizeMin ?? 10} max={limits.sliderBulletSizeMax ?? 50}
          value={nav.bulletSize} onChange={(v) => set('bulletSize', v)}
          hint="Bolinhas maiores são mais fáceis de tocar no celular." />
        {/* Normal: só a bolinha do slide atual; Hover: a bolinha sob o mouse */}
        <EstadosSelect classes={SELECT_HOVER_CLASSES} label="Animação das bolinhas" render={(st, id) => (
          <select className="edweb_select" id={id}
            value={nav[`bullet${st === 'hover' ? 'Hover' : 'Normal'}Animation`]}
            onChange={(e) => set(`bullet${st === 'hover' ? 'Hover' : 'Normal'}Animation`, e.target.value)}>
            {Object.entries(limits.sliderBulletAnimations?.[st] ?? {}).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select>
        )} />
      </>)}
      {/* Modelo, Tamanho e Animação das setas: só com "Mostrar setas" ligado */}
      {nav.arrows && (<>
      {/* Modelo das setas (Normal | Hover): veio da aba Setas e bolinhas */}
      <EstadosSelect classes={SELECT_HOVER_CLASSES} label="Modelo das setas" render={(st, id) => (
        <select className="edweb_select" id={id}
          value={st === 'hover' ? nav.hoverArrowModel : nav.arrowModel}
          onChange={(e) => set(st === 'hover' ? 'hoverArrowModel' : 'arrowModel', e.target.value)}>
          {st === 'hover' && <option value="">Mesmo do Normal</option>}
          {options}
        </select>
      )} />
      {/* Tamanho das setas: veio da aba Setas e bolinhas (50 a 150 px) */}
      <RangeField classes={RANGE_CLASSES} label="Tamanho das setas" unit=" px"
        min={limits.sliderArrowSizeMin ?? 50} max={limits.sliderArrowSizeMax ?? 150}
        value={nav.size} onChange={(v) => set('size', v)} />
      {/* Animação das setas (Normal | Hover) */}
      <EstadosSelect classes={SELECT_HOVER_CLASSES} label="Animação das setas" render={(st, id) => (
        <select className="edweb_select" id={id}
          value={nav[`${st}Animation`]} onChange={(e) => set(`${st}Animation`, e.target.value)}>
          {Object.entries(limits.sliderArrowAnimations?.[st] ?? {}).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select>
      )} />
      </>)}
    </>
  );
}
