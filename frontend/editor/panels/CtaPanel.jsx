import { TextField } from '../ui/index.js';

export default function CtaPanel({ draft, update, errors, limits }) {
  const cta = draft.cta;
  return (
    <>
      <TextField label="Texto do botão" value={cta.label} maxLength={limits.labelMax}
        error={errors['cta.label']} onChange={(v) => update('cta.label', v)} />
      <TextField label="Link" hint="/pagina, #secao ou https://..." value={cta.href}
        error={errors['cta.href']} onChange={(v) => update('cta.href', v)} />
    </>
  );
}
