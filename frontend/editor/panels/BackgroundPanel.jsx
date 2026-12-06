import { useMemo, useState } from 'react';
import { ColorField, Field, ImageUpload, RangeField } from '../ui/index.js';
import { LOGO_MIN_CONTRAST, contrast, logoSuggestions, mainColor } from '../lib/color.js';

// Usada quando o logo é só texto (sem imagem para extrair cores).
const BRAND_SWATCHES = [
  { name: 'Branco', value: '#ffffff' },
  { name: 'Cinza claro', value: '#f3f5f8' },
  { name: 'Azul marinho', value: '#0f2a44' },
  { name: 'Grafite', value: '#1b1f24' },
  { name: 'Laranja', value: '#c2410c' },
];

export default function BackgroundPanel({ draft, update, api, errors, limits, images, device }) {
  const bg = draft.background;
  const [focusByDevice, setFocusByDevice] = useState({ desktop: 'center', mobile: 'center' });
  const mobile = device === 'mobile';
  const preset = mobile ? 'header-bg-mobile' : 'header-bg';
  const imageField = mobile ? 'imageMobile' : 'image';
  const image = bg[imageField];
  const fallback = mobile ? bg.image : null;
  const focus = focusByDevice[device];
  const palette = draft.logo.image?.palette;

  const groups = useMemo(() => {
    return logoSuggestions(palette) ?? [{ label: 'Cores da marca', items: BRAND_SWATCHES }];
  }, [palette]);

  const logoHidden = palette?.length > 0 && contrast(bg.color, mainColor(palette)) < LOGO_MIN_CONTRAST;

  return (
    <>
      <ColorField label="Cor de fundo" value={bg.color} groups={groups} error={errors['background.color']}
        hint="A cor do texto (clara ou escura) é ajustada automaticamente para manter a leitura."
        onChange={(v) => update('background.color', v)} />
      {logoHidden && (
        <p className="ed-warning" role="status">
          O logotipo fica pouco visível sobre esta cor. Prefira uma opção sem a bolinha laranja.
        </p>
      )}

      <h3 className="ed-subtitle">Imagem de fundo {mobile ? 'Mobile' : 'Desktop'}</h3>
      {mobile && fallback && !image && <p className="ed-field__hint">Usando a imagem Desktop no celular. Envie uma foto para ter um fundo próprio.</p>}
      <Field label="Parte da imagem a usar" hint="A faixa do header é estreita: escolha antes de enviar.">
        {(a11y) => (
          <select className="ed-select" value={focus} onChange={(e) => setFocusByDevice({ ...focusByDevice, [device]: e.target.value })} {...a11y}>
            <option value="top">Topo da imagem</option>
            <option value="center">Centro da imagem</option>
            <option value="bottom">Base da imagem</option>
          </select>
        )}
      </Field>

      <ImageUpload
        key={preset}
        api={api}
        preset={preset}
        policy={images[preset]}
        value={image}
        fallbackPreview={fallback}
        extra={{ focus }}
        error={errors[`background.${imageField}`]}
        previewClass="ed-bg-preview"
        emptyPreview={<span style={{ fontWeight: 500, color: '#6b7280' }}>Sem imagem: somente cor</span>}
        onChange={(media) => update(`background.${imageField}`, media)}
      />

      {(image || fallback) && (
        <>
          <RangeField label="Película de cor (Desktop e Mobile)" unit="%" min={limits.overlayMin} max={limits.overlayMax}
            value={bg.overlay} onChange={(v) => update('background.overlay', v)} />
          <p className="ed-field__hint">0% = imagem pura · 100% = só a cor. Abaixo de 30%, confira se o texto continua fácil de ler sobre a imagem.</p>
        </>
      )}
    </>
  );
}
