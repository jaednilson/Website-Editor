import { useEffect, useMemo, useState } from 'react';
import { ColorField, ImageUpload, RangeField } from '../../ui/index.js';
import { colorGroups } from '../../lib/colorGroups.js';
import { getIn } from '../../lib/path.js';
import ImagePosition, { parsePosition } from '../parts/ImagePosition.jsx';

/*
 * Painéis de fundo (Estilo › Imagem de fundo | Cor de fundo) do Banner e de blocos (Sobre).
 *  imgPath   objeto da imagem (image, imageMobile, focus, focusMobile)
 *  colorPath cor de fundo · overlayPath película · area seletor da área no site · presets [desktop, mobile]
 */
export const BANNER_BG = { imgPath: 'banner.background', colorPath: 'banner.background.color', overlayPath: 'banner.background.overlay', area: '.site-banner', presets: ['banner-bg', 'banner-bg-mobile'], where: 'no banner', lcp: true };
const MOBILE_BANNER = 390 / 780; // celular típico: 390 px de largura, banner com a tela menos o header

/** Proporção da área no site (Desktop: a tela atual; Mobile: celular típico). */
function useBannerAspect(mobile, area = '.site-banner') {
  const read = () => {
    const r = document.querySelector(area)?.getBoundingClientRect();
    return r?.height ? r.width / r.height : 16 / 9;
  };
  const [aspect, setAspect] = useState(read);
  useEffect(() => {
    const on = () => setAspect(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return mobile ? MOBILE_BANNER : aspect;
}

/** Estilo › Imagem de fundo (Desktop | Mobile) + Posicionamento da imagem (todas as direções). */
export const ABOUT_BG = { imgPath: 'about.bg', colorPath: 'about.background', overlayPath: 'about.bg.overlay', area: '.home-about', presets: ['block-bg', 'block-bg-mobile'], where: 'no bloco', lcp: false };

export function BannerBgImagePanel({ draft, update, api, errors, images, device, cfg = BANNER_BG }) {
  const PATH = cfg.imgPath;
  const bg = getIn(draft, PATH);
  const mobile = device === 'mobile';
  const imageField = mobile ? 'imageMobile' : 'image';
  const image = bg[imageField];
  const fallback = mobile ? bg.image : null;
  const focusField = mobile ? 'focusMobile' : 'focus';
  const focus = bg[focusField] ?? (mobile && !image ? bg.focus : 'center center');
  const pos = parsePosition(focus);
  const preset = mobile ? cfg.presets[1] : cfg.presets[0];
  const aspect = useBannerAspect(mobile, cfg.area);

  return (
    <>
      <h3 className="ed-subtitle">Imagem de fundo {mobile ? 'Mobile' : 'Desktop'}</h3>
      {mobile && fallback && !image && <p className="ed-field__hint">Usando a imagem Desktop no celular. Envie uma foto em retrato para ter um fundo próprio.</p>}
      <ImageUpload
        key={preset}
        api={api}
        preset={preset}
        policy={images[preset]}
        value={image}
        error={errors[`${PATH}.${imageField}`]}
        fallbackPreview={fallback}
        previewClass={`ed-banner-preview${mobile ? ' ed-banner-preview--mobile' : ''}`}
        previewStyle={{ '--ed-image-focus': `${pos.x}% ${pos.y}%`, '--ed-image-ratio': '9 / 16' }}
        emptyPreview={<span style={{ fontWeight: 500, color: '#6b7280' }}>Sem imagem: somente cor</span>}
        onChange={(media) => update(`${PATH}.${imageField}`, media)}
      />
      {(image || fallback) && (
        <>
          <ImagePosition key={device} media={image || fallback} x={pos.x} y={pos.y} viewAspect={aspect} where={cfg.where} showStatus={false}
            onChange={(p) => update(`${PATH}.${focusField}`, `${p.x}% ${p.y}%`)} />
          {cfg.lcp
            ? <p className="ed-ok">Esta imagem é carregada com prioridade máxima e pré-carregada: é o maior elemento da primeira tela (LCP do PageSpeed).</p>
            : <p className="ed-field__hint">Fica abaixo da primeira tela: só é baixada quando o visitante se aproxima do bloco.</p>}
        </>
      )}
    </>
  );
}

/** Estilo › Cor de fundo + Película de cor. */
export function BannerBgColorPanel({ draft, site, update, errors, limits, cfg = BANNER_BG }) {
  const img = getIn(draft, cfg.imgPath) ?? {};
  const color = getIn(draft, cfg.colorPath);
  const overlay = getIn(draft, cfg.overlayPath);
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  const hasImage = Boolean(img.image || img.imageMobile);

  return (
    <>
      <ColorField label="Cor de fundo" value={color} groups={groups} error={errors[cfg.colorPath]}
        hint="Também é a cor da película sobre a imagem. A cor do texto (clara ou escura) se ajusta sozinha."
        onChange={(v) => update(cfg.colorPath, v)} />
      <RangeField label="Película de cor (Desktop e Mobile)" unit="%" min={limits.overlayMin} max={limits.overlayMax}
        value={overlay} onChange={(v) => update(cfg.overlayPath, v)} />
      <p className="ed-field__hint">
        {hasImage
          ? '0% = imagem pura · 100% = só a cor. Abaixo de 30%, confira se o texto continua fácil de ler sobre a imagem.'
          : 'A película só aparece quando há imagem de fundo (Estilo › Imagem de fundo).'}
      </p>
    </>
  );
}
