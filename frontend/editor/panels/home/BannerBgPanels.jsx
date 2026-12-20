import { useEffect, useMemo, useState } from 'react';
import { Icon, ImageUpload, RangeField } from '../../ui/index.js';
import { ImageUploadDetails, ImageUploadItem, useImageUpload } from '../../ui/ImageUpload.jsx';
import { CoresPaleta } from '../../ui/CoresPaleta.jsx';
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

/** Estilo › Imagem de fundo: imagem (Desktop | Mobile) + Posicionamento; embaixo, Cor de fundo e Película (2026-12-12: a aba Cor de fundo saiu). */
export function BannerBgImagePanel(props) {
  const { draft, update, api, errors, images, device, cfg = BANNER_BG } = props;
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
  const policy = images[preset];
  const setImage = (media) => update(`${PATH}.${imageField}`, media);
  const upload = useImageUpload({ api, preset, policy, onChange: setImage }); // Desktop (o Mobile usa o ImageUpload)
  const uploadError = upload.uploadError || errors[`${PATH}.${imageField}`];

  return (
    <>
      {mobile && <h3 className="ed-subtitle">Imagem de fundo Mobile</h3>}
      {/* Desktop: padrão .edweb_preview_16x9 (fundo de blocos: moldura 1600 × 900; o foco vai na imagem;
          sem imagem, .edweb_placeholder cinza com a resolução recomendada) + .edweb_meta + .edweb_buttons + .edweb_recommend */}
      {!mobile && (
        <>
          <div className="edweb_preview_16x9">
            <div className="edweb_title"><span className="edweb_rotulo">Imagem de fundo Desktop</span></div>
            <div className="edweb_viewer">
              <div className="edweb_viewer_wrap" style={{ '--ed-image-focus': `${pos.x}% ${pos.y}%` }}>
                <ImageUploadItem policy={policy} value={image} classes={{ img: 'edweb_viewer_loaded', placeholder: 'edweb_placeholder' }} />
              </div>
            </div>
          </div>
          <ImageUploadDetails value={image} className="edweb_meta" />
          <div className="edweb_buttons">
            <label className={`edweb_btn${upload.busy ? ' is-busy' : ''}`}>
              <span className="edweb_icon"><Icon name="upload" /></span>
              <span className="edweb_texto">{upload.busy ? 'Otimizando…' : image ? 'Trocar imagem' : 'Enviar imagem'}</span>
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload.onFile} disabled={upload.busy} />
            </label>
            {image && <button type="button" className="edweb_btn" onClick={() => setImage(null)}><span className="edweb_texto">Remover imagem</span></button>}
          </div>
          {uploadError && <p className="edweb_error" role="alert">{uploadError}</p>}
          {policy?.recommend && (
            <p className="edweb_recommend"><strong className="edweb_recommend_strong">Resolução ideal</strong>{policy.recommend}</p>
          )}
        </>
      )}
      {mobile && fallback && !image && <div className="edweb_wrap_info"><p className="edweb_hint">Usando a imagem Desktop no celular. Envie uma foto em retrato para ter um fundo próprio.</p></div>}
      {mobile && <ImageUpload
        key={preset}
        api={api}
        preset={preset}
        policy={images[preset]}
        value={image}
        error={errors[`${PATH}.${imageField}`]}
        fallbackPreview={fallback}
        previewClass="ed-banner-preview ed-banner-preview--mobile"
        previewStyle={{ '--ed-image-focus': `${pos.x}% ${pos.y}%`, '--ed-image-ratio': '9 / 16' }}
        emptyPreview={<span style={{ fontWeight: 500, color: '#6b7280' }}>Sem imagem: somente cor</span>}
        onChange={setImage}
      />}
      {(image || fallback) && (
        <>
          <ImagePosition key={device} media={image || fallback} x={pos.x} y={pos.y} viewAspect={aspect} where={cfg.where} showStatus={false}
            onChange={(p) => update(`${PATH}.${focusField}`, `${p.x}% ${p.y}%`)} />
          {/* ## Texto ajuda: .edweb_wrap_info > .edweb_hint */}
          <div className="edweb_wrap_info">
            {cfg.lcp
              ? <p className="edweb_hint">Esta imagem é carregada com prioridade máxima e pré-carregada: é o maior elemento da primeira tela (LCP do PageSpeed).</p>
              : <p className="edweb_hint">Fica abaixo da primeira tela: só é baixada quando o visitante se aproxima do bloco.</p>}
          </div>
        </>
      )}
      {/* Cor de fundo (com versão Mobile, 2026-12-15) + Película (vale para Desktop e Mobile) */}
      <BannerBgColorPanel {...props} cfg={cfg} />
    </>
  );
}

/**
 * Cor de fundo + Película de cor (dentro de Estilo › Imagem de fundo).
 * Mobile (2026-12-15): Cor de Fundo própria do celular em <imgPath>.colorMobile (null = a do Desktop; BlockBg no PHP).
 * Mudar a cor no Desktop: All = o celular volta a seguir; Desktop = o celular fica com a cor que tinha.
 */
export function BannerBgColorPanel({ draft, site, update, errors, limits, device = 'desktop', deviceMode = 'all', cfg = BANNER_BG }) {
  const img = getIn(draft, cfg.imgPath) ?? {};
  const color = getIn(draft, cfg.colorPath);
  const mobilePath = `${cfg.imgPath}.colorMobile`;
  const colorMobile = img.colorMobile ?? null;
  const mobile = device === 'mobile';
  const setDesktop = (v) => {
    update(cfg.colorPath, v);
    if (deviceMode === 'all' && colorMobile !== null) update(mobilePath, null);
    else if (deviceMode === 'desktop' && colorMobile === null) update(mobilePath, color);
  };
  const overlay = getIn(draft, cfg.overlayPath);
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  const hasImage = Boolean(img.image || img.imageMobile);

  return (
    <>
      {mobile ? (
        <>
          {/* ## Paleta de Cores | Sem hover | Sem Warning (doc_biblioteca_estilos.md); dica e erro em .edweb_wrap_info */}
          <CoresPaleta label="Cor de Fundo Mobile" value={colorMobile ?? color} groups={groups} error={errors[mobilePath]} wrapInfo
            hint={colorMobile !== null
              ? 'Só no celular; também é a cor da película sobre a imagem. A cor do texto continua a calculada pela cor do Desktop.'
              : 'Igual ao Desktop. Escolha uma cor para ter um fundo só do celular.'}
            onChange={(v) => update(mobilePath, v)} />
          {colorMobile !== null && (
            <div className="edweb_buttons">
              <button type="button" className="edweb_btn" onClick={() => update(mobilePath, null)}>
                <span className="edweb_texto">Igual ao Desktop</span>
              </button>
            </div>
          )}
        </>
      ) : (
        <CoresPaleta label="Cor de Fundo" value={color} groups={groups} error={errors[cfg.colorPath]} wrapInfo
          hint="Também é a cor da película sobre a imagem. A cor do texto (clara ou escura) se ajusta sozinha."
          onChange={setDesktop} />
      )}
      {/* Película de cor: só com imagem de fundo (Desktop ou Mobile); sem imagem ela não tem efeito */}
      {hasImage && (
        <RangeField classes={{ root: 'edweb_input_range', title: 'edweb_title', label: 'edweb_rotulo', range: 'edweb_range', info: 'edweb_wrap_info', hint: 'edweb_hint' }}
          label="Película de cor (Desktop e Mobile)" unit="%" min={limits.overlayMin} max={limits.overlayMax}
          value={overlay} onChange={(v) => update(cfg.overlayPath, v)}
          hint="0% = imagem pura · 100% = só a cor. Abaixo de 30%, confira se o texto continua fácil de ler sobre a imagem." />
      )}
    </>
  );
}

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
BannerBgImagePanel.deviceAware = true;
