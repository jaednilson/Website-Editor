import { CssField } from '../ui/index.js';
import { getIn } from '../lib/path.js';

/**
 * Painel genérico de CSS personalizado de um escopo do componente.
 *  scope    chave do escopo (HeaderStyles::SCOPES / HomeSchema::SCOPES no PHP)
 *  cssPath  onde ficam os CSS no conteúdo do componente ('css' no header, 'banner.css' na home)
 *  tip/placeholder: orientação específica (ex.: como alcançar os botões do menu)
 */
export default function CssPanel({ draft, update, errors, scope, scopeLabel, cssPath = 'css', tip, placeholder, FieldComponent = CssField }) {
  const key = `${cssPath}.${scope}`;
  return (
    <>
      {tip && <p className="ed-recommend"><strong>Dica</strong>{tip}</p>}
      <FieldComponent selector={scopeLabel} value={getIn(draft, key)} error={errors[key]}
        placeholder={placeholder} onChange={(v) => update(key, v)} />
    </>
  );
}
