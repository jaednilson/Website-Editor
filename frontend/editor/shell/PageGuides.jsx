/**
 * Linhas verticais tracejadas que marcam os limites laterais da página
 * (até onde objetos podem ser posicionados). Usa a mesma classe .container do
 * site, então acompanha exatamente a largura real em qualquer tela.
 */
export default function PageGuides() {
  return (
    <div className="ed-guides" aria-hidden="true">
      <div className="container ed-guides__area" />
    </div>
  );
}
