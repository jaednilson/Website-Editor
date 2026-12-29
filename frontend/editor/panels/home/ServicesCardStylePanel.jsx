import { useId, useMemo } from 'react';
import { RangeField } from '../../ui/index.js';
import { colorGroups } from '../../lib/colorGroups.js';
import { CoresPaleta } from '../../ui/CoresPaleta.jsx';
import { HeaderControls } from '../../ui/ControlTitle.jsx';
import TextColorPanel from './TextColorPanel.jsx';
import { isDark } from '../../lib/color.js';

const HEX = /^#[0-9a-f]{6}$/i;
/**
 * Fundo real dos cards (o mesmo cálculo de templates/components/home.php): cor escolhida; no Automático e no
 * Transparente, branco em bloco claro ou o fundo do bloco em bloco escuro; no modelo Contorno, o fundo do bloco.
 * Com ele, a Cor de nome do serviço / de descrição mostram o status verde/vermelho também no Automático.
 */
function cardBackground(services) {
  const block = services.background;
  if (services.cardModel === 'outline') return block;
  if (HEX.test(services.card.bg ?? '')) return services.card.bg;
  return HEX.test(block ?? '') && isDark(block) ? block : '#ffffff';
}

const RANGE_CLASSES = { root: 'edweb_input_range', title: 'edweb_title', label: 'edweb_rotulo', range: 'edweb_range', info: 'edweb_wrap_info', hint: 'edweb_hint' };

/**
 * Serviços › Advantage › Estilo › Personalizar (2026-12-20; antes "Aparência"), classes do doc_biblioteca_estilos.md.
 * Ordem das cores: textos em cima (hierarquia: nome, depois descrição), fundo embaixo.
 * Cor de nome do serviço / Cor de descrição (## Paleta de Cores | Sem hover | Com Warning, por dispositivo, para TODOS
 * os cards — sem cor por serviço; status do contraste com o fundo real) · Fundo dos cards (## Paleta de Cores | Sem hover)
 * · Arredondamento (## Input Range)
 * · Sombra (## Toggle Switch em linha). HeaderControls 'doc': títulos em .edweb_title, dicas em .edweb_wrap_info.
 */
export default function ServicesCardStylePanel(props) {
  const { draft, site, update, errors, limits } = props;
  const card = draft.services.card;
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  const shadowId = useId();
  return (
    <HeaderControls.Provider value="doc">
      <TextColorPanel {...props} paletaNova path="services.card.textColors.title" label="Cor de nome do serviço" bgColor={cardBackground(draft.services)} />
      <TextColorPanel {...props} paletaNova path="services.card.textColors.text" label="Cor de descrição" bgColor={cardBackground(draft.services)} />
      <CoresPaleta wrapInfo label="Fundo dos cards" value={card.bg} groups={groups} error={errors['services.card.bg']}
        specials={[{ value: '', name: 'Automático' }, { value: 'transparent', name: 'Transparente' }]}
        hint="Automático: branco em fundo claro, levemente translúcido em fundo escuro. O texto se ajusta sozinho."
        onChange={(v) => update('services.card.bg', v)} />
      <RangeField classes={RANGE_CLASSES} label="Arredondamento (border-radius)" unit="px" min={0} max={limits.cardRadiusMax}
        value={card.radius} onChange={(v) => update('services.card.radius', v)} />
      <div className="edweb_toggle_switch edweb-control">
        <div className="edweb_title"><span className="edweb_rotulo">Sombra</span></div>
        <div className="edweb_wrap_toggle">
          <input id={shadowId} className="edweb_input_switch" type="checkbox" role="switch" checked={card.shadow}
            onChange={(e) => update('services.card.shadow', e.target.checked)} />
          <label className="edweb_label" htmlFor={shadowId}>Sombra nos cards</label>
        </div>
      </div>
    </HeaderControls.Provider>
  );
}
// Cor de nome do serviço / de descrição têm Desktop e Mobile: o seletor All | Desktop | Mobile fica liberado
ServicesCardStylePanel.deviceAware = true;
