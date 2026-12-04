import { TextField, Toggle } from '../ui/index.js';

export default function PhonePanel({ draft, update, errors, limits }) {
  const phone = draft.phone;
  return (
    <>
      <Toggle label="Mostrar telefone no header" checked={draft.elements.phone} onChange={(v) => update('elements.phone', v)} />
      <TextField label="Texto exibido" value={phone.label} maxLength={limits.labelMax}
        error={errors['phone.label']} onChange={(v) => update('phone.label', v)} />
      <TextField label="Número para ligação" hint="Formato internacional, ex.: +15551234567" inputMode="tel"
        value={phone.number} error={errors['phone.number']} onChange={(v) => update('phone.number', v)} />
    </>
  );
}
