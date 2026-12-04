import { CssField } from '../ui/index.js';

/**
 * Painel genérico de CSS personalizado de um componente (scope = chave em HeaderStyles::SCOPES).
 * tip/placeholder: orientação específica do componente (ex.: como alcançar os botões do menu).
 */
export default function CssPanel({ draft, update, errors, scope, scopeLabel, tip, placeholder }) {
  return (
    <>
      {tip && <p className="ed-recommend"><strong>Dica</strong>{tip}</p>}
      <CssField selector={scopeLabel} value={draft.css[scope]} error={errors[`css.${scope}`]}
        placeholder={placeholder} onChange={(v) => update(`css.${scope}`, v)} />
    </>
  );
}
