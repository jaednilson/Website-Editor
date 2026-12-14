import { copyText } from '../lib/copyText.js';

/** tabs: abas abertas (mãe e filha) que entram no caminho copiado pela bolinha (ex.: Header › Menu › Estilo › Bordas). */
export function WindowTitle({ title, trail, onNavigate, tabs = [] }) {
  function copyPath(event) {
    const titles = [...(trail ?? []).map((item) => item.title), title, ...tabs];
    const path = titles.map((label) => label?.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' › ');
    return copyText(path, event.currentTarget.ownerDocument);
  }

  return (
    <h2 className="window_edit__title">
      <button type="button" className="window_edit__copy" title="Copiar caminho" aria-label="Copiar caminho" onClick={copyPath} />
      {trail?.length > 0 && (
        <nav className="window_edit__trail" aria-label="Caminho">
          {trail.map((t) => (
            <span key={t.key} className="window_edit__parent">
              <button type="button" className="window_edit__crumb" onClick={() => onNavigate?.(t.key)}
                title={`Ir para ${t.title}`}>{t.title}</button>
              <span aria-hidden="true">›</span>
            </span>
          ))}
        </nav>
      )}
      <span aria-current="page">{title}</span>
    </h2>
  );
}
