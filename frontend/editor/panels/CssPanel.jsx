import { CssField } from '../ui/index.js';

/** Painel genérico de CSS personalizado de um componente (scope = chave em HeaderStyles::SCOPES). */
export default function CssPanel({ draft, update, errors, scope, scopeLabel }) {
  return (
    <CssField selector={scopeLabel} value={draft.css[scope]} error={errors[`css.${scope}`]}
      onChange={(v) => update(`css.${scope}`, v)} />
  );
}
