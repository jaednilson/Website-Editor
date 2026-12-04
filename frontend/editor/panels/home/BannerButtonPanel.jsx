import { TextField, Toggle } from '../../ui/index.js';

/** Botão do banner › Texto e link. */
export default function BannerButtonPanel({ draft, update, errors, limits }) {
  const btn = draft.banner.button;
  return (
    <>
      <Toggle label="Mostrar botão no banner" checked={btn.visible} onChange={(v) => update('banner.button.visible', v)} />
      <TextField label="Texto do botão" value={btn.label} maxLength={limits.labelMax}
        error={errors['banner.button.label']} onChange={(v) => update('banner.button.label', v)} />
      <TextField label="Link" hint="/pagina, #secao ou https://..." value={btn.href}
        error={errors['banner.button.href']} onChange={(v) => update('banner.button.href', v)} />
    </>
  );
}
