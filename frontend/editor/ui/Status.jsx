/**
 * Marcador .edweb_status ao lado do .edweb_rotulo (docs/doc_estilos.md): bolinha verde (--ok) ou vermelha (--low).
 * title: o texto do status (aparece ao passar o mouse). Sem tone, não mostra nada.
 */
export function Status({ tone, title }) {
  if (!tone) return null;
  return <span className={`edweb_status edweb_status--${tone}`} title={title} aria-hidden="true" />;
}

/** Contraste como status: a mensagem (hint) só aparece quando reprova. */
export function statusHint({ tone, hint }) {
  return tone === 'low' ? hint : '';
}
