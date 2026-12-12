import { useEffect, useMemo, useState } from 'react';
import { ColorField, ImageUpload, RangeField } from '../ui/index.js';
import ImagePosition from './parts/ImagePosition.jsx';
import { LOGO_MIN_CONTRAST, contrast, logoSuggestions, mainColor } from '../lib/color.js';

// Usada quando o logo é só texto (sem imagem para extrair cores).
const BRAND_SWATCHES = [
  { name: 'Branco', value: '#ffffff' },
  { name: 'Cinza claro', value: '#f3f5f8' },
  { name: 'Azul marinho', value: '#0f2a44' },
  { name: 'Grafite', value: '#1b1f24' },
  { name: 'Laranja', value: '#c2410c' },
];

/** Header › Estilo › Cor de fundo (Desktop | Mobile: o Mobile pode usar a mesma cor do Desktop). */
export function BackgroundColorPanel({ draft, update, errors, device }) {
  const bg = draft.background;
  const mobile = device === 'mobile';
  const palette = draft.logo.image?.palette;
  // Padrão das amostras (.edweb_cores_nohover): cores do logotipo + "Cores da marca" (+ "Cor personalizada" no fim)
  const groups = useMemo(() => [...(logoSuggestions(palette) ?? []), { label: 'Cores da marca', items: BRAND_SWATCHES }], [palette]);
  const own = mobile ? (bg.colorMobile ?? '') : bg.color;
  const shown = own || bg.color;
  const logoHidden = palette?.length > 0 && contrast(shown, mainColor(palette)) < LOGO_MIN_CONTRAST;

  return (
    <>
      {/* Mesmo controle "Cor de Fundo" (.edweb_cores_nohover) no Desktop e no Mobile; uma dica .edweb_hint para cada */}
      {mobile ? (
        <ColorField component="edweb_cores_nohover" label="Cor de Fundo" value={own} automaticColor={bg.color} groups={groups}
          specials={[{ value: '', name: 'Mesma do Desktop' }]} error={errors['background.colorMobile']}
          hint="Cor do header no celular. Em “Mesma do Desktop”, segue a cor do Desktop. A cor do texto é ajustada automaticamente para manter a leitura."
          onChange={(v) => update('background.colorMobile', v)} />
      ) : (
        <ColorField component="edweb_cores_nohover" label="Cor de Fundo" value={bg.color} groups={groups} error={errors['background.color']}
          hint="Cor do header no computador. A cor do texto (clara ou escura) é ajustada automaticamente para manter a leitura."
          onChange={(v) => update('background.color', v)} />
      )}
      {logoHidden && (
        <p className="ed-warning" role="status">
          O logotipo fica pouco visível sobre esta cor. Prefira uma opção sem a bolinha laranja.
        </p>
      )}
    </>
  );
}

const MOBILE_HEADER = { w: 390, h: 64 }; // celular típico (o header do celular tem 64 px ou mais)

/** Proporção (largura/altura) do header no site: a imagem cobre a faixa e só sobra em cima e embaixo. */
function useHeaderAspect(mobile) {
  const read = () => {
    const r = document.querySelector('.site-header')?.getBoundingClientRect();
    return r?.height ? r.width / r.height : 20;
  };
  const [aspect, setAspect] = useState(read);
  useEffect(() => {
    const on = () => setAspect(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return mobile ? MOBILE_HEADER.w / MOBILE_HEADER.h : aspect;
}

/** Header: só ↑ • ↓ (a faixa é larga e baixa; a imagem só sobra na altura). */
function HeaderImagePosition({ media, value, onChange, mobile }) {
  const aspect = useHeaderAspect(mobile);
  return (
    <ImagePosition media={media} x={50} y={value} directions="vertical" viewAspect={aspect} where="no header"
      note={mobile ? 'Para conferir no site, deixe a janela do navegador estreita (celular).' : null}
      onChange={(p) => onChange(p.y)} />
  );
}

/** Header › Estilo › Imagem de fundo (Desktop | Mobile) + posicionamento + película da cor. */
export function BackgroundImagePanel({ draft, update, api, errors, limits, images, device }) {
  const bg = draft.background;
  const mobile = device === 'mobile';
  const preset = mobile ? 'header-bg-mobile' : 'header-bg';
  const imageField = mobile ? 'imageMobile' : 'image';
  const posField = mobile ? 'posYMobile' : 'posY';
  const image = bg[imageField];
  const fallback = mobile ? bg.image : null;

  return (
    <>
      <h3 className="ed-subtitle">Imagem de fundo {mobile ? 'Mobile' : 'Desktop'}</h3>
      {mobile && fallback && !image && <p className="ed-field__hint">Usando a imagem Desktop no celular. Envie uma foto para ter um fundo próprio.</p>}
      <ImageUpload
        key={preset}
        api={api}
        preset={preset}
        policy={images[preset]}
        value={image}
        fallbackPreview={fallback}
        error={errors[`background.${imageField}`]}
        previewClass="ed-bg-preview"
        emptyPreview={<span style={{ fontWeight: 500, color: '#6b7280' }}>Sem imagem: somente cor</span>}
        onChange={(media) => update(`background.${imageField}`, media)}
        buttonClasses
      />

      {(image || fallback) && (
        <HeaderImagePosition key={device} media={image || fallback} mobile={mobile} value={bg[posField] ?? 50}
          onChange={(v) => update(`background.${posField}`, v)} />
      )}

      {(image || fallback) && (
        <>
          <RangeField classes={{ root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range' }} label="Película de cor (Desktop e Mobile)" unit="%" min={limits.overlayMin} max={limits.overlayMax}
            value={bg.overlay} onChange={(v) => update('background.overlay', v)} />
          <p className="ed-field__hint">0% = imagem pura · 100% = só a cor de fundo. Abaixo de 30%, confira se o texto continua fácil de ler sobre a imagem.</p>
        </>
      )}
    </>
  );
}
