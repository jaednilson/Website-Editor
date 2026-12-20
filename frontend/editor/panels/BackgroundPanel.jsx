import { ControlTitle } from '../ui/ControlTitle.jsx';
import { useEffect, useMemo, useState } from 'react';
import { isTransparent } from './HeaderScrollPanels.jsx';
import { Icon, RangeField } from '../ui/index.js';
import { CoresPaleta } from '../ui/CoresPaleta.jsx';
import { Status } from '../ui/Status.jsx';

const HEX = /^#[0-9a-f]{6}$/i;
import { ImageUploadDetails, ImageUploadItem, useImageUpload } from '../ui/ImageUpload.jsx';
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

/** Header › Estilo › Imagem de fundo › Cor de fundo, no fim do painel (Desktop | Mobile: o Mobile pode usar a mesma cor do Desktop). */
export function BackgroundColorPanel({ draft, update, errors, device }) {
  const bg = draft.background;
  const mobile = device === 'mobile';
  const palette = draft.logo.image?.palette;
  // Padrão das amostras (.edweb_cores_nohover): cores do logotipo + "Cores da marca" (+ "Cor personalizada" no fim)
  const groups = useMemo(() => [...(logoSuggestions(palette) ?? []), { label: 'Cores da marca', items: BRAND_SWATCHES }], [palette]);
  // Transparente sobre o banner (modelo "overlay" ou a chave de Imagem de fundo): a cor vale durante a rolagem
  const scrollBackground = !mobile && isTransparent(draft);
  const field = mobile ? 'colorMobile' : scrollBackground ? 'scrollColor' : 'color';
  const inheritsDesktop = field !== 'color';
  const automaticValue = inheritsDesktop ? '' : '#ffffff';
  const automaticColor = inheritsDesktop ? bg.color : automaticValue;
  const own = bg[field] ?? automaticValue;
  const shown = own || automaticColor;
  // Sistema de status (como Banner › Slider rotativo › Media): bolinha .edweb_status antes do rótulo "Cor de fundo",
  // verde = o logotipo aparece bem sobre a cor, vermelha = pouco visível (o .edweb_warning só aparece aí). Sem cores do logotipo, nada.
  const logoRatio = palette?.length > 0 && HEX.test(shown || '') ? contrast(shown, mainColor(palette)) : null;
  const logoHidden = logoRatio !== null && logoRatio < LOGO_MIN_CONTRAST;
  const ratioText = logoRatio === null ? '' : `${logoRatio.toFixed(1).replace('.', ',')}:1`;
  const status = <Status tone={logoRatio === null ? '' : logoHidden ? 'low' : 'ok'}
    title={logoRatio === null ? '' : `Contraste com o logotipo ${ratioText} (${logoHidden ? 'abaixo do' : 'atende o'} mínimo de ${LOGO_MIN_CONTRAST}:1)`} />;
  const hint = mobile
    ? 'No celular, Automático acompanha a cor de fundo do Desktop.'
    : scrollBackground
      ? 'Durante a rolagem, Automático usa a cor de fundo do Desktop.'
      : 'No Desktop, Automático restaura o fundo branco. A cor do texto se ajusta ao fundo.';

  return (
    <CoresPaleta label="Cor de fundo" labelBefore={status} value={own}
      specials={[{ name: 'Automático', value: automaticValue }]} automaticColor={automaticColor}
      groups={groups} error={errors[`background.${field}`]} hint={hint} wrapInfo
      warning={logoHidden && <><strong>O logotipo fica pouco visível sobre esta cor.</strong> Prefira uma opção sem a bolinha laranja.</>}
      onChange={(v) => update(`background.${field}`, v)} />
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


/** Header › Estilo › Imagem de fundo (Desktop | Mobile) + posicionamento + película + cor de fundo. */
export function BackgroundImagePanel(props) {
  const { draft, update, api, errors, limits, images, device } = props;
  const bg = draft.background;
  const mobile = device === 'mobile';
  const preset = mobile ? 'header-bg-mobile' : 'header-bg';
  const imageField = mobile ? 'imageMobile' : 'image';
  const posField = mobile ? 'posYMobile' : 'posY';
  const image = bg[imageField];
  const fallback = mobile ? bg.image : null;
  const policy = images[preset];
  const setImage = (media) => update(`background.${imageField}`, media);
  const upload = useImageUpload({ api, preset, policy, onChange: setImage });
  const uploadError = upload.uploadError || errors[`background.${imageField}`];

  return (
    <>
      {/* Rolagem e Transparência foram para Header › ⚙ (HeaderScrollPanels.jsx, 2026-12-18) */}
      <div className="edweb_preview_header edweb-control">
        <ControlTitle><span className="edweb_rotulo">Imagem de fundo {mobile ? 'Mobile' : 'Desktop'}</span></ControlTitle>
        <div className="edweb_viewer">
          <div className="edweb_viewer_wrap" style={{ '--ed-image-focus': `50% ${bg[posField] ?? 50}%` }}>
            <ImageUploadItem policy={policy} value={image} fallbackPreview={fallback}
              classes={{ img: 'edweb_viewer_loaded', placeholder: 'edweb_placeholder' }} />
          </div>
        </div>
        <div className="edweb_buttons edweb-control">
          <label className={`edweb_btn${upload.busy ? ' is-busy' : ''}`}>
            <span className="edweb_icon"><Icon name="upload" /></span>
            <span className="edweb_texto">{upload.busy ? 'Otimizando…' : image ? 'Trocar imagem' : 'Enviar imagem'}</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload.onFile} disabled={upload.busy} />
          </label>
          {image && <button type="button" className="edweb_btn" onClick={() => setImage(null)}><span className="edweb_texto">Remover imagem</span></button>}
        </div>
        {policy?.recommend && (
          <p className="edweb_recommend"><strong className="edweb_recommend_strong">Resolução ideal</strong>{policy.recommend}</p>
        )}
        {mobile && fallback && !image && <p className="edweb_hint">Usando a imagem Desktop no celular. Envie uma foto para ter um fundo próprio.</p>}
        <ImageUploadDetails value={image} className="edweb_meta" />
        {uploadError && <p className="edweb_error" role="alert">{uploadError}</p>}
      </div>

      {(image || fallback) && (
        <HeaderImagePosition key={device} media={image || fallback} mobile={mobile} value={bg[posField] ?? 50}
        onChange={(v) => update(`background.${posField}`, v)} />
      )}

      {/* Película da imagem */}
      {(image || fallback) && (
        <RangeField classes={{ root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' }}
        label="Película de cor (Desktop e Mobile)" unit="%" min={limits.overlayMin} max={limits.overlayMax}
        value={bg.overlay} onChange={(v) => update('background.overlay', v)}
        hint="0% = imagem pura · 100% = só a cor de fundo. Abaixo de 30%, confira se o texto continua fácil de ler sobre a imagem." />
      )}
      <BackgroundColorPanel {...props} />
    </>
  );
}

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
BackgroundColorPanel.deviceAware = true;
BackgroundImagePanel.deviceAware = true;
