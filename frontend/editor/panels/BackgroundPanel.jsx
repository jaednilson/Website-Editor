import { useEffect, useId, useMemo, useState } from 'react';
import { ColorField, Icon, RangeField } from '../ui/index.js';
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
  const colorField = scrollBackground ? 'background.scrollColor' : 'background.color';
  const own = mobile ? (bg.colorMobile ?? '') : (scrollBackground && bg.scrollColor) || bg.color;
  const shown = own || bg.color;
  const logoHidden = palette?.length > 0 && contrast(shown, mainColor(palette)) < LOGO_MIN_CONTRAST;

  return (
    <>
      {/* Mesmo controle "Cor de Fundo" (.edweb_cores_nohover) no Desktop e no Mobile; uma dica .edweb_hint para cada */}
      {mobile ? (
        <ColorField component="edweb_cores_nohover" label="Cor de fundo" value={own} automaticColor={bg.color} groups={groups}
          specials={[{ value: '', name: 'Mesma do Desktop' }]} error={errors['background.colorMobile']}
          hint="Cor do header no celular. Em “Mesma do Desktop”, segue a cor do Desktop. A cor do texto é ajustada automaticamente para manter a leitura."
          onChange={(v) => update('background.colorMobile', v)} />
      ) : (
        <ColorField component="edweb_cores_nohover" label="Cor de fundo" value={own} groups={groups} error={errors[colorField]}
          hint={scrollBackground ? 'Cor do fundo do header durante a rolagem.' : 'Cor do header no computador. A cor do texto (clara ou escura) é ajustada automaticamente para manter a leitura.'}
          onChange={(v) => update(colorField, v)} />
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

/** Transparente sobre o banner: o modelo "overlay" (Header › Modelos) ou a chave de Estilo › Imagem de fundo (qualquer modelo). */
const isTransparent = (draft) => draft.model === 'overlay' || Boolean(draft.transparent);

/** Header › Estilo › Imagem de fundo (Desktop | Mobile) + posicionamento + película + cor de fundo. */
export function BackgroundImagePanel(props) {
  const fixedSwitchId = useId();
  const transparentSwitchId = useId();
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
      {!mobile && (
        <>
        <div className="edweb_toggle_switch">
          <div className="edweb_rotulo">Rolagem
            <input id={fixedSwitchId} className="edweb_input_switch" type="checkbox" role="switch"
              checked={Boolean(draft.overlayFixed)} onChange={(e) => update('overlayFixed', e.target.checked)} />
            <label className="edweb_label" htmlFor={fixedSwitchId}>Header rola com a página</label>
          </div>
        </div>
        {/* 2026-12-16: o efeito do modelo "Transparente sobre o banner" em qualquer modelo (o Flutuante e a Faixa mantêm a moldura).
            Com o próprio modelo Transparente escolhido em Modelos, a chave não aparece (o modelo já liga o efeito). */}
        {draft.model !== 'overlay' && (
        <div className="edweb_toggle_switch">
          <div className="edweb_rotulo">Transparente sobre o banner
            <input id={transparentSwitchId} className="edweb_input_switch" type="checkbox" role="switch"
              checked={Boolean(draft.transparent)} onChange={(e) => update('transparent', e.target.checked)} />
            <label className="edweb_label" htmlFor={transparentSwitchId}>Header transparente sobre o banner de abertura</label>
          </div>
          <p className="edweb_hint">No computador, o header começa transparente sobre o banner de cada página e ganha a Cor de fundo ao rolar. Vale em todos os modelos.</p>
        </div>
        )}
        {isTransparent(draft) && <RangeField classes={{ root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' }}
          label="Transparência durante a rolagem" unit="%" min={0} max={100}
          value={bg.scrollTransparency ?? 0} onChange={(v) => update('background.scrollTransparency', v)}
          hint="0% deixa o fundo sólido. Aumente para ver mais da página por trás do header." />}
        </>
      )}
      {/* .edweb_preview_header (fundo do header): faixa larga e baixa; a imagem cobre a faixa com o foco ↑ ↓;
          sem imagem, .edweb_placeholder cinza com a resolução recomendada */}
      <div className="edweb_preview_header">
        <span className="edweb_rotulo">Imagem de fundo {mobile ? 'Mobile' : 'Desktop'}</span>
        <div className="edweb_viewer">
          <div className="edweb_viewer_wrap" style={{ '--ed-image-focus': `50% ${bg[posField] ?? 50}%` }}>
            <ImageUploadItem policy={policy} value={image} fallbackPreview={fallback}
              classes={{ img: 'edweb_viewer_loaded', placeholder: 'edweb_placeholder' }} />
          </div>
        </div>
      </div>
      {mobile && fallback && !image && <p className="edweb_hint">Usando a imagem Desktop no celular. Envie uma foto para ter um fundo próprio.</p>}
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
