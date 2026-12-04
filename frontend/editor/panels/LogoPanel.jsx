import { ImageUpload, TextField } from '../ui/index.js';

/** Update logo › Desktop: imagem do logotipo (ou texto, sem imagem). */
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
        emptyPreview={<span>{logo.text || 'Sem logotipo'}</span>}
        // Sem imagem no desktop, o celular também volta a usar o texto.
        onChange={(media) => update('logo', { ...logo, image: media, imageMobile: media ? logo.imageMobile : null })}
      />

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
