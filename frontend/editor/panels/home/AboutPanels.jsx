/** Painéis específicos do bloco 3 — Sobre a empresa. */
import { Button, Field, IconButton, Segmented, TextField, SegmentedField } from '../../ui/index.js';

/** Sobre › Estilo › Layout: lado da imagem. */
export function AboutLayoutPanel({ draft, update }) {
  return (
    <SegmentedField label="Lado da imagem (desktop)" groupLabel="Lado da imagem" hint="No celular a imagem fica abaixo do texto." value={draft.about.imageSide} onChange={(v) => update('about.imageSide', v)}
          options={[{ value: 'left', label: 'Esquerda' }, { value: 'right', label: 'Direita' }]} />
  );
}



