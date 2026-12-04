import { ImageUpload, RangeField, TextField } from '../ui/index.js';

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
        onChange={(media) => update('logo.image', media)}
      />

      {logo.image ? (
        <TextField label="Texto alternativo" hint="Descreve a imagem para leitores de tela e Google."
          value={logo.alt} maxLength={limits.altMax} error={errors['logo.alt']}
          onChange={(v) => update('logo.alt', v)} />
      ) : (
        <TextField label="Texto do logotipo" hint="Também pode ser editado direto no header."
          value={logo.text} maxLength={limits.logoTextMax} error={errors['logo.text']}
          onChange={(v) => update('logo.text', v)} />
      )}

      <RangeField label="Altura" unit="px" min={limits.logoHeightMin} max={limits.logoHeightMax}
        value={logo.displayHeight} onChange={(v) => update('logo.displayHeight', v)} />
    </>
  );
}
