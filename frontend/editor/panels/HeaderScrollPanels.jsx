import { ControlTitle, HeaderToggleWrap } from '../ui/ControlTitle.jsx';
import { useId } from 'react';
import { RangeField } from '../ui/index.js';

/**
 * Header › ⚙ (2026-12-18): controles de rolagem que ficavam em Estilo › Imagem de fundo.
 * Cada controle fica num .edweb-control; classes da biblioteca (docs/doc_biblioteca_estilos.md):
 * ## Toggle Switch em linha (.edweb_toggle_switch) e ## Input Range (.edweb_input_range).
 */
const RANGE = { root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' };

/** Transparente sobre o banner: o modelo "overlay" (Header › Modelos) ou a chave abaixo (qualquer modelo). */
export const isTransparent = (draft) => draft.model === 'overlay' || Boolean(draft.transparent);

/** ⚙ › Header rola junto com a página. */
function HeaderScrollPanel({ draft, update }) {
  const id = useId();
  return (
    <div className="edweb_toggle_switch edweb-control">
      <ControlTitle><div className="edweb_rotulo">Rolagem</div></ControlTitle>
      <HeaderToggleWrap>
        <input id={id} className="edweb_input_switch" type="checkbox" role="switch"
          checked={!draft.overlayFixed} onChange={(e) => update('overlayFixed', !e.target.checked)} />
        <label className="edweb_label" htmlFor={id}>Header rola junto com a página</label>
      </HeaderToggleWrap>
    </div>
  );
}

/** ⚙ › Transparência de rolagem: transparente sobre o banner + transparência durante a rolagem. */
function HeaderTransparencyPanel({ draft, update }) {
  const id = useId();
  const bg = draft.background;
  return (
    <>
      {/* Com o próprio modelo Transparente escolhido em Modelos, a chave não aparece (o modelo já liga o efeito) */}
      {draft.model !== 'overlay' && (
        <div className="edweb_toggle_switch edweb-control">
          <ControlTitle><div className="edweb_rotulo">Transparente sobre o banner</div></ControlTitle>
          <HeaderToggleWrap>
            <input id={id} className="edweb_input_switch" type="checkbox" role="switch"
              checked={Boolean(draft.transparent)} onChange={(e) => update('transparent', e.target.checked)} />
            <label className="edweb_label" htmlFor={id}>Header transparente sobre o banner de abertura</label>
          </HeaderToggleWrap>
          <p className="edweb_hint">No computador, o header começa transparente sobre o banner de cada página e ganha a Cor de fundo ao rolar. Vale em todos os modelos.</p>
          {!isTransparent(draft) && <p className="edweb_hint">Ligue “Transparente sobre o banner” para ajustar a transparência durante a rolagem.</p>}
        </div>
      )}
      {isTransparent(draft) && (
        <RangeField classes={RANGE} label="Transparência de rolagem" unit="%" min={0} max={100}
          value={bg.scrollTransparency ?? 0} onChange={(v) => update('background.scrollTransparency', v)}
          hint="0% deixa o fundo sólido. Aumente para ver mais da página por trás do header." />
      )}
    </>
  );
}

export function HeaderSettingsPanel(props) {
  return (
    <>
      <HeaderScrollPanel {...props} />
      <HeaderTransparencyPanel {...props} />
    </>
  );
}
