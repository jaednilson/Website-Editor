import { useEffect, useMemo, useState } from 'react';
import { ColorField, ImageUpload, RangeField } from '../../ui/index.js';
import { colorGroups } from '../../lib/colorGroups.js';
import { getIn } from '../../lib/path.js';
import ImagePosition, { parsePosition } from '../parts/ImagePosition.jsx';

const PATH = 'banner.background';
const MOBILE_BANNER = 390 / 780; // celular típico: 390 px de largura, banner com a tela menos o header

/** Proporção da área do Banner no site (Desktop: a tela atual; Mobile: celular típico). */
function useBannerAspect(mobile) {
  const read = () => {
    const r = document.querySelector('.site-banner')?.getBoundingClientRect();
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

/** Banner › Estilo › Imagem de fundo (Desktop | Mobile) + Posicionamento da imagem (todas as direções). */
export function BannerBgImagePanel({ draft, update, api, errors, images, device }) {
  const bg = getIn(draft, PATH);
  const mobile = device === 'mobile';
  const imageField = mobile ? 'imageMobile' : 'image';
  const image = bg[imageField];
  const fallback = mobile ? bg.image : null;
  const focusField = mobile ? 'focusMobile' : 'focus';
  const focus = bg[focusField] ?? (mobile && !image ? bg.focus : 'center center');
  const pos = parsePosition(focus);
  const preset = mobile ? 'banner-bg-mobile' : 'banner-bg';
  const aspect = useBannerAspect(mobile);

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
          <ImagePosition key={device} media={image || fallback} x={pos.x} y={pos.y} viewAspect={aspect} where="no banner"
            note={mobile ? 'Para conferir no site, deixe a janela do navegador estreita (celular).' : 'O recorte acompanha o tamanho atual da tela.'}
            onChange={(p) => update(`${PATH}.${focusField}`, `${p.x}% ${p.y}%`)} />
          <p className="ed-ok">Esta imagem é carregada com prioridade máxima e pré-carregada: é o maior elemento da primeira tela (LCP do PageSpeed).</p>
        </>
      )}
    </>
  );
}

/** Banner › Estilo › Cor de fundo + Película de cor. */
export function BannerBgColorPanel({ draft, site, update, errors, limits }) {
  const bg = getIn(draft, PATH);
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  const hasImage = Boolean(bg.image || bg.imageMobile);

  return (
    <>
      <ColorField label="Cor de fundo" value={bg.color} groups={groups} error={errors[`${PATH}.color`]}
        hint="Também é a cor da película sobre a imagem. A cor do texto (clara ou escura) se ajusta sozinha."
        onChange={(v) => update(`${PATH}.color`, v)} />
      <RangeField label="Película de cor (Desktop e Mobile)" unit="%" min={limits.overlayMin} max={limits.overlayMax}
        value={bg.overlay} onChange={(v) => update(`${PATH}.overlay`, v)} />
      <p className="ed-field__hint">
        {hasImage
          ? '0% = imagem pura · 100% = só a cor. Abaixo de 30%, confira se o texto continua fácil de ler sobre a imagem.'
          : 'A película só aparece quando há imagem de fundo (Estilo › Imagem de fundo).'}
      </p>
    </>
  );
}
