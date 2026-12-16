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
export default function BannerBackgroundPanel({
  draft, site, update, api, errors, limits, images, device, path = 'banner.background', preset = 'banner-bg',
}) {
  const bg = getIn(draft, path);
  const mobile = device === 'mobile';
  const imageField = mobile ? 'imageMobile' : 'image';
  const image = bg[imageField];
  const fallback = mobile ? bg.image : null;
  const focusField = mobile ? 'focusMobile' : 'focus';
  const focus = bg[focusField] ?? (mobile && !image ? bg.focus : 'center center');
  const imagePreset = mobile ? `${preset}-mobile` : preset;
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <ColorField label="Cor de fundo" value={bg.color} groups={groups} error={errors[`${path}.color`]}
        hint="Também é a cor da película sobre a imagem. A cor do texto (clara ou escura) se ajusta sozinha."
        onChange={(v) => update(`${path}.color`, v)} />

      <h3 className="ed-subtitle">Imagem de fundo {mobile ? 'Mobile' : 'Desktop'}</h3>
      {mobile && fallback && !image && <p className="ed-field__hint">Usando a imagem Desktop no celular. Envie uma foto vertical para ter um fundo próprio.</p>}
      <ImageUpload
        key={imagePreset}
        api={api}
        preset={imagePreset}
        policy={images[imagePreset]}
        value={image}
        error={errors[`${path}.${imageField}`]}
        fallbackPreview={fallback}
        previewClass={`ed-banner-preview${mobile ? ' ed-banner-preview--mobile' : ''}`}
        previewStyle={{ '--ed-image-focus': focus, '--ed-image-ratio': preset === 'banner-bg' ? '9 / 16' : '4 / 5' }}
        emptyPreview={<span style={{ fontWeight: 500, color: '#6b7280' }}>Sem imagem: somente cor</span>}
        onChange={(media) => update(`${path}.${imageField}`, media)}
      />
      {(image || fallback) && (
        <>
          <p className="ed-ok">Esta imagem é carregada com prioridade máxima e pré-carregada: é o maior elemento da primeira tela (LCP do PageSpeed).</p>
          <RangeField label="Película de cor (Desktop e Mobile)" unit="%" min={limits.overlayMin} max={limits.overlayMax}
            value={bg.overlay} onChange={(v) => update(`${path}.overlay`, v)} />
          <p className="ed-field__hint">0% = imagem pura · 100% = só a cor. Abaixo de 30%, confira se o texto continua fácil de ler sobre a imagem.</p>
          <Field label="Foco da imagem" hint="Escolha qual parte da foto priorizar quando o banner recortar as bordas.">
            {() => (
              <div className="ed-focus-grid" role="radiogroup" aria-label="Foco da imagem">
                {FOCUS.map(([value, symbol]) => (
                  <button key={value} type="button" role="radio" aria-checked={focus === value} title={value}
                    className={`ed-focus-grid__cell${focus === value ? ' is-active' : ''}`}
                    onClick={() => update(`${path}.${focusField}`, value)}>{symbol}</button>
                ))}
              </div>
            )}
          </Field>
        </>
      )}
    </>
  );
}

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
BannerBackgroundPanel.deviceAware = true;
