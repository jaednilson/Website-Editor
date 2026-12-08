import { ImageUpload, RangeField, TextField } from '../ui/index.js';

/**
 * Logo image › Desktop: Logo atual (prévia) → Carregar Logo → Altura → Texto alternativo
 * (sem imagem: Texto do logotipo).
 */
export default function LogoPanel({ draft, update, api, errors, limits, images }) {
  const logo = draft.logo;

  return (
    <>
      <ImageUpload
        api={api}
        preset="logo"
        policy={images.logo}
        value={logo.image}
        error={errors['logo.image']}
        removeLabel="Usar texto"
        previewTitle="Logo atual"
        uploadTitle="Carregar Logo"
        emptyPreview={<span>{logo.text || 'Sem logotipo'}</span>}
        // Sem imagem no desktop, o celular também volta a usar o texto.
        onChange={(media) => update('logo', { ...logo, image: media, imageMobile: media ? logo.imageMobile : null })}
      />

      <RangeField label="Altura" unit="px" min={limits.logoHeightMin} max={limits.logoHeightMax}
        value={logo.displayHeight} onChange={(v) => update('logo.displayHeight', v)} />

      {logo.image ? (
        <TextField label="Texto alternativo" hint="Descreve a imagem para leitores de tela e Google. Vale para desktop e mobile."
          value={logo.alt} maxLength={limits.altMax} error={errors['logo.alt']}
          onChange={(v) => update('logo.alt', v)} />
      ) : (
        <TextField label="Texto do logotipo" hint="Também pode ser editado direto no header."
          value={logo.text} maxLength={limits.logoTextMax} error={errors['logo.text']}
          onChange={(v) => update('logo.text', v)} />
      )}
    </>
  );
}
