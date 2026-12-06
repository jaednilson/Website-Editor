import { useMemo } from 'react';
import { ColorField, Field, ImageUpload, RangeField } from '../../ui/index.js';
import { colorGroups } from '../../lib/colorGroups.js';
import { getIn } from '../../lib/path.js';

const FOCUS = [
  ['left top', '↖'], ['center top', '↑'], ['right top', '↗'],
  ['left center', '←'], ['center center', '•'], ['right center', '→'],
  ['left bottom', '↙'], ['center bottom', '↓'], ['right bottom', '↘'],
];

/**
 * Estilo › Fundo com imagem: cor, imagem (LCP otimizada), película e foco da imagem.
 * path = caminho do fundo (banner da home, topo da página About...).
 */
export default function BannerBackgroundPanel({ draft, site, update, api, errors, limits, images, path = 'banner.background', preset = 'banner-bg' }) {
  const bg = getIn(draft, path);
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <ColorField label="Cor de fundo" value={bg.color} groups={groups} error={errors[`${path}.color`]}
        hint="Também é a cor da película sobre a imagem. A cor do texto (clara ou escura) se ajusta sozinha."
        onChange={(v) => update(`${path}.color`, v)} />

      <h3 className="ed-subtitle">Imagem de fundo (opcional)</h3>
      <ImageUpload
        api={api}
        preset={preset}
        policy={images[preset]}
        value={bg.image}
        error={errors[`${path}.image`]}
        previewClass="ed-banner-preview"
        emptyPreview={<span style={{ fontWeight: 500, color: '#6b7280' }}>Sem imagem: somente cor</span>}
        onChange={(media) => update(`${path}.image`, media)}
      />
      {bg.image && (
        <>
          <p className="ed-ok">Esta imagem é carregada com prioridade máxima e pré-carregada: é o maior elemento da primeira tela (LCP do PageSpeed).</p>
          <RangeField label="Película de cor sobre a imagem" unit="%" min={limits.overlayMin} max={limits.overlayMax}
            value={bg.overlay} onChange={(v) => update(`${path}.overlay`, v)} />
          <p className="ed-field__hint">0% = imagem pura · 100% = só a cor. Abaixo de 30%, confira se o texto continua fácil de ler sobre a imagem.</p>
          <Field label="Foco da imagem" hint="Qual parte da imagem fica sempre visível quando a tela corta as bordas (ex.: celular).">
            {() => (
              <div className="ed-focus-grid" role="radiogroup" aria-label="Foco da imagem">
                {FOCUS.map(([value, symbol]) => (
                  <button key={value} type="button" role="radio" aria-checked={bg.focus === value} title={value}
                    className={`ed-focus-grid__cell${bg.focus === value ? ' is-active' : ''}`}
                    onClick={() => update(`${path}.focus`, value)}>{symbol}</button>
                ))}
              </div>
            )}
          </Field>
        </>
      )}
    </>
  );
}
