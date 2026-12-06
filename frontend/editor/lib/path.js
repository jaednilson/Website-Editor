/** Atualização imutável por caminho: setIn(obj, 'nav.2.label', 'Home'). */
export function setIn(obj, path, value) {
  const [head, ...rest] = path.split('.');
  // Mapas PHP vazios chegam como []. Caminhos com chave nomeada precisam de um objeto no rascunho.
  const isArray = Array.isArray(obj) && /^\d+$/.test(head);
  const key = isArray ? Number(head) : head;
  const copy = isArray ? obj.slice() : { ...obj };
  copy[key] = rest.length ? setIn(obj?.[key] ?? {}, rest.join('.'), value) : value;
  return copy;
}

/** Leitura por caminho: getIn(obj, 'banner.buttonStyle'). */
export function getIn(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

/** Remove erros do caminho alterado e de seus filhos. */
export function dropErrors(errors, path) {
  const next = {};
  for (const [k, v] of Object.entries(errors)) {
    if (k !== path && !k.startsWith(path + '.')) next[k] = v;
  }
  return next;
}
