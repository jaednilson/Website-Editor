import { TextField } from '../ui/index.js';

// ## Input de texto (2026-12-19): .edweb_texto_input > .edweb_title > .edweb_rotulo + .edweb_input
// (o .edweb_title vem do Field/ControlTitle nas janelas do Header)
const INPUT = { root: 'edweb_texto_input', label: 'edweb_rotulo', hint: 'edweb_hint', error: 'edweb_error' };

/** Header › Telefone › Telefone: texto exibido e número para ligação. */
export default function PhonePanel({ draft, update, errors, limits }) {
  const phone = draft.phone;
  return (
    <>
      <TextField classes={INPUT} inputClass="edweb_input" label="Texto exibido" value={phone.label} maxLength={limits.labelMax}
        error={errors['phone.label']} onChange={(v) => update('phone.label', v)} />
      <TextField classes={INPUT} inputClass="edweb_input" label="Número para ligação" hint="Formato internacional, ex.: +15551234567" inputMode="tel"
        value={phone.number} error={errors['phone.number']} onChange={(v) => update('phone.number', v)} />
    </>
  );
}
