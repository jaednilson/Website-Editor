export async function copyText(text, doc = document) {
  const clipboard = doc.defaultView?.navigator.clipboard;
  if (clipboard?.writeText) {
    try {
      await clipboard.writeText(text);
      return;
    } catch { /* tenta a cópia por seleção na mesma janela */ }
  }

  const previousFocus = doc.activeElement;
  const area = doc.createElement('textarea');
  area.value = text;
  area.readOnly = true;
  area.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
  doc.body.appendChild(area);
  try {
    area.select();
    doc.execCommand('copy');
  } finally {
    area.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
}
