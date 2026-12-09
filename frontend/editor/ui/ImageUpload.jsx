import { useState } from 'react';
import { Button } from './Button.jsx';
import { Icon } from './Icon.jsx';
import { Placeholder } from '../lib/Placeholder.jsx';

const kb = (bytes) => (bytes < 1024 ? 'menos de 1 KB' : `${Math.round(bytes / 1024)} KB`);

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
}) {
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

  const largest = value?.variants?.[value.variants.length - 1];
  const smallest = value?.variants?.[0];
  const preview = largest ?? fallbackPreview?.variants?.[0];
  const shownError = uploadError || error;

  return (
    <div className="ed-upload">
      {previewTitle && <span className="ed-field__label ed-upload__title">{previewTitle}</span>}
      <div className={`ed-logo-preview ${previewClass}`} style={previewStyle}>
        {preview ? <img src={preview.src} alt="" />
          // Sem imagem: retângulo com a resolução ideal (presets com placeholder: Header, Banner, Sobre)
          : policy?.placeholder ? <Placeholder size={((w) => [w, Math.max(1, Math.round(placeholderRatio ? w / placeholderRatio : policy.placeholder[1] * placeholderScale))])(Math.max(1, Math.round(policy.placeholder[0] * placeholderScale)))} className="ed-upload__placeholder" />
            : emptyPreview}
      </div>

      {largest && (
        <p className="ed-meta">
          Publicada em {value.variants.length} tamanhos ({/\.png$/.test(largest.src) ? 'PNG' : 'WebP'}): de {kb(smallest.bytes)} no celular a {kb(largest.bytes)} na tela grande.
        </p>
      )}

      {uploadTitle && <span className="ed-field__label ed-upload__title">{uploadTitle}</span>}
      <div className="ed-row">
        <label className={`ed-btn ed-btn--secondary ed-file${busy ? ' is-busy' : ''}`}>
          <Icon name="upload" />
          {busy ? 'Otimizando…' : value ? replaceLabel : sendLabel}
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onFile} disabled={busy} />
        </label>
        {value && <Button variant="ghost" onClick={() => onChange(null)}>{removeLabel}</Button>}
      </div>

      {shownError && <p className="ed-field__error" role="alert">{shownError}</p>}

      {policy?.recommend && (
        <p className="ed-recommend"><strong>Resolução ideal</strong>{policy.recommend}</p>
      )}
    </div>
  );
}
