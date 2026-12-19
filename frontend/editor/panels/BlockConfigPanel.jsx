import { TextField } from '../ui/index.js';

// Padrão edweb_ (docs/doc_estilos.md): .edweb_texto_input > .edweb_rotulo + .edweb_input + .edweb_hint
/** Endereço padrão da página nova aberta (#ed-boot › pageDefault; Gerenciamento de páginas). */
const bootPageDefault = () => {
  try { return JSON.parse(document.getElementById('ed-boot')?.textContent || '{}').pageDefault ?? null; } catch { return null; }
};
const INPUT_CLASSES = { root: 'edweb_texto_input', label: 'edweb_rotulo', hint: 'edweb_hint', error: 'edweb_error' };

/**
 * Config do bloco (aba de ícone ⚙ na .abas_mae, à direita de Estilo): características únicas daquele .site-block.
 * Por enquanto: Nome do bloco (<bloco>.blockName; ex.: Sobre = "#about"), a âncora do bloco no site.
 * Topo da página (hero, 2026-12-14): o Nome do bloco é o endereço da página (App\Content\PageRoutes):
 * Services com "cafe" = /cafe (o endereço antigo redireciona e os links do site são trocados ao salvar).
 */
export default function BlockConfigPanel({ draft, update, errors, block, site }) {
  const name = draft[block]?.blockName ?? '';
  // A âncora que o site usa (mesma regra do PHP: minúsculas, números e hífen)
  const slug = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (block === 'hero') {
    // Qual página é (o rascunho dela é o mesmo objeto em site)
    // page = página nova (Gerenciamento de páginas): o endereço padrão vem do registro (boot.pageDefault)
    const comp = ['about', 'services', 'contact', 'page'].find((c) => site?.[c] === draft) ?? 'services';
    const page = comp === 'page' ? bootPageDefault() ?? 'page' : comp;
    return (
      <TextField classes={INPUT_CLASSES} inputClass="edweb_input" label="Nome do bloco"
        value={name} maxLength={60} error={errors['hero.blockName']}
        hint={slug && slug !== page
          ? `Endereço da página: /${slug}. Endereços anteriores redirecionam para ele e, ao salvar, os links do site são atualizados. Use letras, números e hífen.`
          : `Vazio: endereço padrão (/${page}). O nome digitado vira o endereço da página.`}
        onChange={(v) => update('hero.blockName', v)} />
    );
  }
  return (
    <TextField classes={INPUT_CLASSES} inputClass="edweb_input" label="Nome do bloco"
      value={name} maxLength={60} error={errors[`${block}.blockName`]}
      hint={slug ? `Endereço do bloco no site: /#${slug}. Use letras, números e hífen (acentos e espaços viram hífen).` : 'Vazio: volta ao nome padrão.'}
      onChange={(v) => update(`${block}.blockName`, v)} />
  );
}
