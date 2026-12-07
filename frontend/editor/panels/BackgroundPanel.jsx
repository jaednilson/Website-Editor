import { useEffect, useMemo, useState } from 'react';
import { ColorField, Icon, ImageUpload, RangeField } from '../ui/index.js';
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
  const groups = useMemo(() => logoSuggestions(palette) ?? [{ label: 'Cores da marca', items: BRAND_SWATCHES }], [palette]);
  const own = mobile ? (bg.colorMobile ?? '') : bg.color;
  const shown = own || bg.color;
  const logoHidden = palette?.length > 0 && contrast(shown, mainColor(palette)) < LOGO_MIN_CONTRAST;

  return (
    <>
      <h3 className="ed-subtitle">Cor de fundo {mobile ? 'Mobile' : 'Desktop'}</h3>
      {mobile ? (
        <ColorField label="Cor de fundo no celular" value={own} automaticColor={bg.color} groups={groups}
          specials={[{ value: '', name: 'Mesma do Desktop' }]} error={errors['background.colorMobile']}
          hint="A cor do texto (clara ou escura) é ajustada automaticamente para manter a leitura."
          onChange={(v) => update('background.colorMobile', v)} />
      ) : (
        <ColorField label="Cor de fundo" value={bg.color} groups={groups} error={errors['background.color']}
          hint="A cor do texto (clara ou escura) é ajustada automaticamente para manter a leitura."
          onChange={(v) => update('background.color', v)} />
      )}
      {logoHidden && (
        <p className="ed-warning" role="status">
          O logotipo fica pouco visível sobre esta cor. Prefira uma opção sem a bolinha laranja.
        </p>
      )}
      {mobile && <p className="ed-field__hint">Para ver no site, deixe a janela do navegador estreita (largura de celular) ou abra no celular.</p>}
    </>
  );
}

const STEP = 10; // cada clique nas setas move a imagem 10%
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

/**
 * Posicionamento da imagem: só para cima e para baixo (a faixa do header é larga e baixa:
 * a imagem cobre a largura toda e só sobra em cima e embaixo). Miniatura com a faixa visível marcada.
 */
function ImagePosition({ media, value, onChange, mobile }) {
  const headerAspect = useHeaderAspect(mobile);
  const big = media.variants?.[media.variants.length - 1];
  const imgAspect = media.width && media.height ? media.width / media.height : 4;
  const visible = Math.min(1, imgAspect / headerAspect); // fração da altura da imagem que aparece no header
  const top = (1 - visible) * (value / 100);
  const set = (v) => onChange(Math.max(0, Math.min(100, Math.round(v))));
  const where = value === 0 ? 'topo da imagem' : value === 100 ? 'base da imagem' : value === 50 ? 'centro' : `${value}%`;

  return (
    <div className="ed-field">
      <span className="ed-field__label">Posicionamento da imagem</span>
      <div className="ed-imgpos">
        <div className="ed-imgpos__preview" style={{ aspectRatio: String(imgAspect) }} aria-hidden="true">
          {big && <img src={big.src} alt="" />}
          <span className="ed-imgpos__band" style={{ top: `${top * 100}%`, height: `${visible * 100}%` }} />
        </div>
        <div className="ed-imgpos__arrows" role="group" aria-label="Mover a imagem">
          <button type="button" className="ed-imgpos__btn" onClick={() => set(value - STEP)} disabled={value <= 0}
            title="Mostrar uma parte mais acima da imagem" aria-label="Mover para cima"><Icon name="up" /></button>
          <button type="button" className="ed-imgpos__btn" onClick={() => set(50)} aria-pressed={value === 50}
            title="Centralizar" aria-label="Centralizar"><span className="ed-imgpos__dot" /></button>
          <button type="button" className="ed-imgpos__btn" onClick={() => set(value + STEP)} disabled={value >= 100}
            title="Mostrar uma parte mais abaixo da imagem" aria-label="Mover para baixo"><Icon name="down" /></button>
        </div>
      </div>
      <p className="ed-field__hint" role="status">
        Parte visível: {where}. A faixa clara na miniatura mostra o que aparece no header.
        {visible >= 0.98 && ' Esta imagem já é baixa: quase não sobra para mover. Envie uma foto mais alta (veja a resolução ideal).'}
        {mobile && ' Para conferir no site, deixe a janela do navegador estreita (celular).'}
      </p>
    </div>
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
      />

      {(image || fallback) && (
        <ImagePosition key={device} media={image || fallback} mobile={mobile} value={bg[posField] ?? 50}
          onChange={(v) => update(`background.${posField}`, v)} />
      )}

      {(image || fallback) && (
        <>
          <RangeField label="Película de cor (Desktop e Mobile)" unit="%" min={limits.overlayMin} max={limits.overlayMax}
            value={bg.overlay} onChange={(v) => update('background.overlay', v)} />
          <p className="ed-field__hint">0% = imagem pura · 100% = só a cor de fundo. Abaixo de 30%, confira se o texto continua fácil de ler sobre a imagem.</p>
        </>
      )}
    </>
  );
}
