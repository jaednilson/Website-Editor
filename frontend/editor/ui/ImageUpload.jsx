import { useState } from 'react';
import { Button } from './Button.jsx';
import { Icon } from './Icon.jsx';
import { Placeholder } from '../lib/Placeholder.jsx';

const kb = (bytes) => (bytes < 1024 ? 'menos de 1 KB' : `${Math.round(bytes / 1024)} KB`);

/**
 * classes (opcional): { img, placeholder } — classes de componente edweb_ (docs/doc_estilos.md) que trocam as
 * atuais (img sem classe; espaço vazio "ed-ph ed-upload__placeholder"). Sem elas, nada muda.
 */
export function ImageUploadItem({
  policy, value, fallbackPreview, emptyPreview = null, scale = 1, ratio = null, classes = {},
}) {
  const preview = value?.variants?.at(-1) ?? fallbackPreview?.variants?.[0];
  if (preview) return <img className={classes.img} src={preview.src} alt="" />;
  if (!policy?.placeholder) return emptyPreview;

  const [width, height] = policy.placeholder;
  const previewWidth = Math.max(1, Math.round(width * scale));
  const previewHeight = Math.max(1, Math.round(ratio ? previewWidth / ratio : height * scale));
  return classes.placeholder
    ? <Placeholder size={[previewWidth, previewHeight]} base={classes.placeholder} />
    : <Placeholder size={[previewWidth, previewHeight]} className="ed-upload__placeholder" />;
}

/** className (opcional): "edweb_meta" nos componentes edweb_ (docs/doc_estilos.md); sem ela, "ed-meta". */
export function ImageUploadDetails({ value, className = 'ed-meta' }) {
  const largest = value?.variants?.at(-1);
  if (!largest) return null;
  return (
    <p className={className}>
      Publicada em {value.variants.length} tamanhos ({/\.png$/.test(largest.src) ? 'PNG' : 'WebP'}): de {kb(value.variants[0].bytes)} no celular a {kb(largest.bytes)} na tela grande.
    </p>
  );
}

export function ImageUploadPreview({ title, className = '', style, value, ...itemProps }) {
  return (
    <>
      {title && <span className="ed-field__label ed-upload__title">{title}</span>}
      <div className={`ed-logo-preview ${className}`} style={style}>
        <ImageUploadItem value={value} {...itemProps} />
      </div>
      <ImageUploadDetails value={value} />
    </>
  );
}

export function ImageUploadRecommendation({ policy, className = '' }) {
  return policy?.recommend ? (
    <p className={`${className} ed-recommend`.trim()}><strong>Resolução ideal</strong>{policy.recommend}</p>
  ) : null;
}

/**
 * Envio de imagem (a mesma regra em todo o editor): confere o tamanho, envia ao preset e devolve a mídia.
 * Usado pelo ImageUpload e por componentes edweb_ que montam a própria tela (ex.: Favicon com PreviewPadrao).
 */
export function useImageUpload({ api, preset, policy, extra, onChange }) {
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState('');

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (policy?.maxBytes && file.size > policy.maxBytes) {
      setUploadError(`Arquivo muito grande (máx. ${Math.round(policy.maxBytes / 1048576)} MB).`);
      return;
    }
    setUploadError('');
    setBusy(true);
    try {
      onChange(await api.upload(file, preset, extra));
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return { busy, uploadError, onFile };
}

/**
 * Upload padrão de imagem para qualquer área do site.
 * O servidor aplica a política do preset (WebP, tamanhos, teto de KB) e recusa o que
 * prejudicaria o PageSpeed; aqui mostramos a recomendação e o resultado final.
 * previewTitle / uploadTitle: títulos opcionais acima da prévia e acima dos botões de envio.
 */
export function ImageUpload({
  api, preset, policy, value, onChange, extra, error,
  previewClass = '', previewStyle, fallbackPreview, emptyPreview = null, removeLabel = 'Remover imagem',
  sendLabel = 'Enviar imagem', replaceLabel = 'Trocar imagem',
  previewTitle = null, uploadTitle = null, placeholderScale = 1, placeholderRatio = null,
  buttonClasses = null, preview = true,
}) {
  const { busy, uploadError, onFile } = useImageUpload({ api, preset, policy, extra, onChange });

  const shownError = uploadError || error;

  return (
    <div className="ed-upload">
      {/* preview={false}: a prévia fica com o painel (ex.: .edweb_preview_16x9); aqui só os detalhes */}
      {preview ? (
        <ImageUploadPreview title={previewTitle} policy={policy} value={value} className={previewClass}
          style={previewStyle} fallbackPreview={fallbackPreview} emptyPreview={emptyPreview} scale={placeholderScale} ratio={placeholderRatio} />
      ) : <ImageUploadDetails value={value} />}

      {uploadTitle && <span className="ed-field__label ed-upload__title">{uploadTitle}</span>}
      <div className={buttonClasses ? 'edweb_buttons' : 'ed-row'}>
        <label className={buttonClasses ? 'edweb_upload_button edweb_btn' : `ed-btn ed-btn--secondary ed-file${busy ? ' is-busy' : ''}`}>
          {buttonClasses && <span className="edweb_icon"><Icon name="upload" /></span>}
          {!buttonClasses && <Icon name="upload" />}
          <span className={buttonClasses ? 'edweb_texto' : undefined}>
            {busy ? 'Otimizando…' : value ? replaceLabel : sendLabel}
          </span>
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onFile} disabled={busy} />
        </label>
        {value && (buttonClasses
          ? <button type="button" className="edweb_btn" onClick={() => onChange(null)}><span className="edweb_texto">{removeLabel}</span></button>
          : <Button variant="ghost" onClick={() => onChange(null)}>{removeLabel}</Button>)}
      </div>

      {shownError && <p className="ed-field__error" role="alert">{shownError}</p>}

      <ImageUploadRecommendation policy={policy} />
    </div>
  );
}
