import { CssField } from '../ui/index.js';
import { getIn } from '../lib/path.js';

/**
 * Painel genérico de CSS personalizado de um escopo do componente.
 *  scope    chave do escopo (HeaderStyles::SCOPES / HomeSchema::SCOPES no PHP)
 *  cssPath  onde ficam os CSS no conteúdo do componente ('css' no header, 'banner.css' na home)
 *  placeholder: exemplo específico no campo vazio (ex.: como alcançar os botões do menu)
 *  (sem dica .ed-recommend: a única orientação é o .edweb_hint do campo)
 */
export default function CssPanel({ draft, update, errors, scope, scopeLabel, cssPath = 'css', placeholder, FieldComponent = CssField }) {
  const key = `${cssPath}.${scope}`;
  return (
    <>
      <FieldComponent selector={scopeLabel} value={getIn(draft, key)} error={errors[key]}
        placeholder={placeholder} onChange={(v) => update(key, v)} />
    </>
  );
}
