import { TextField, Toggle } from '../ui/index.js';

/** Busca › Texto e destino. */
export default function SearchPanel({ draft, update, errors, limits }) {
  const search = draft.search;
  return (
    <>
      <Toggle label="Mostrar busca no header" checked={draft.elements.search}
        onChange={(v) => update('elements.search', v)} />
      <TextField label="Texto dentro do campo" hint="Também é lido por leitores de tela (acessibilidade)."
        value={search.placeholder} maxLength={limits.placeholderMax} error={errors['search.placeholder']}
        onChange={(v) => update('search.placeholder', v)} />
      <TextField label="Página de resultados" hint="A pesquisa é enviada como ?q=… para esta página. Ex.: /search"
        value={search.action} error={errors['search.action']} onChange={(v) => update('search.action', v)} />
      <p className="ed-warning">
        A página de resultados ainda não existe no site. Até ela ser criada, quem pesquisar verá a página “não encontrada”.
      </p>
    </>
  );
}
