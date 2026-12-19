import { RangeField } from '../ui/index.js';
import { ImageUploadDetails, ImageUploadItem, useImageUpload } from '../ui/ImageUpload.jsx';
import { PreviewPadrao, PreviewUploadButton } from '../ui/PreviewPadrao.jsx';
import { TipografiaCampos } from '../ui/TipografiaCampos.jsx';

const PREVIEW_ITEM_CLASSES = { img: 'edweb_viewer_loaded' }; // docs/doc_estilos.md §2
// Logo atual (.edweb_preview_90px): botões com os nomes genéricos .edweb_btn / .edweb_icon / .edweb_texto
const BTN_CLASSES = { btn: 'edweb_btn', icon: 'edweb_icon', texto: 'edweb_texto', wrapIcon: false };
// Altura: .edweb_altura > .edweb_rotulo + .edweb_range
const ALTURA_CLASSES = { root: 'edweb_altura', label: 'edweb_rotulo', range: 'edweb_range' };

/**
 * Logo image › Desktop: Logo atual (Preview Padrão, §2) → Texto alternativo / Texto do logotipo → Altura.
 * Regra:
 * - sem logo, a prévia mostra o texto do logotipo; texto em branco → "Edweb";
 * - com logo: botões "Trocar logo" (troca a imagem) e "Usar texto" (remove a logo e volta ao texto),
 *   na mesma linha, metade cada (.edweb_buttons); sem logo, só "Enviar logo".
 */
export default function LogoPanel({ draft, update, api, errors, limits, images }) {
  const logo = draft.logo;
  // Sem imagem no desktop, o celular também volta a usar o texto.
  const setImage = (media) => update('logo', { ...logo, image: media, imageMobile: media ? logo.imageMobile : null });
  const { busy, uploadError, onFile } = useImageUpload({ api, preset: 'logo', policy: images.logo, onChange: setImage });
  const shownError = uploadError || errors['logo.image'];

  return (
    <>
      <PreviewPadrao className="edweb_preview_90px edweb-control" title="Logo atual" policy={images.logo}
        after={<ImageUploadDetails value={logo.image} className="edweb_meta" />} button={
        <>
          <div className="edweb_buttons">
            <PreviewUploadButton accept="image/png,image/jpeg,image/webp" busy={busy} onChange={onFile} classes={BTN_CLASSES}>
              {busy ? 'Otimizando…' : logo.image ? 'Trocar logo' : 'Enviar logo'}
            </PreviewUploadButton>
            {logo.image && (
              <button type="button" className="edweb_btn" disabled={busy} onClick={() => setImage(null)}>
                <span className="edweb_texto">Usar texto</span>
              </button>
            )}
          </div>
          {shownError && <p className="edweb_error" role="alert">{shownError}</p>}
        </>
      }>
        {/* Sem logo: o texto (não o retângulo de medida) */}
        <ImageUploadItem value={logo.image} classes={PREVIEW_ITEM_CLASSES}
          emptyPreview={<span>{logo.text?.trim() || 'Edweb'}</span>} />
      </PreviewPadrao>

      {logo.image ? (
        <TipografiaCampos fields={[
          { key: 'alt', label: 'Texto alternativo', value: logo.alt, maxLength: limits.altMax, error: errors['logo.alt'],
            hint: 'Descreve a imagem para leitores de tela e Google. Vale para desktop e mobile.',
            onChange: (v) => update('logo.alt', v) },
        ]} />
      ) : (
        <TipografiaCampos fields={[
          { key: 'text', label: 'Texto do logotipo', value: logo.text, maxLength: limits.logoTextMax, error: errors['logo.text'],
            hint: 'Também pode ser editado direto no header. Em branco, aparece "Edweb" na prévia.',
            onChange: (v) => update('logo.text', v) },
        ]} />
      )}

      <RangeField classes={ALTURA_CLASSES} label="Altura" unit="px" min={limits.logoHeightMin} max={limits.logoHeightMax}
        value={logo.displayHeight} onChange={(v) => update('logo.displayHeight', v)} />
    </>
  );
}
