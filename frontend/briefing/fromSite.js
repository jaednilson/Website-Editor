/**
 * "Preencher com o site atual": o caminho inverso do "Aplicar no site".
 * Lê o conteúdo publicado (boot.current) e devolve respostas do questionário.
 * Só completa campos VAZIOS (nunca sobrescreve o que foi digitado) e ignora dados de exemplo.
 */
const EXAMPLE = /\(000\)\s*000-0000|example\.com|^\+?1?0{7,}$/i;
const real = (v) => {
  const s = String(v ?? '').trim();
  return s && !EXAMPLE.test(s) ? s : '';
};
const lines = (arr) => arr.map(real).filter(Boolean).join('\n');

/** Respostas encontradas no site (mesmo formato do questionário). */
export function answersFromSite(cur, placeholders) {
  const a = { empresa: {}, local: {}, contato: {}, conteudo: {} };
  const header = cur.header ?? {};
  const info = cur.footer?.contact?.info ?? [];
  const byType = (t) => info.find((it) => it.type === t);

  // Empresa
  a.empresa.nome = real(header.logo?.text) || real(header.logo?.alt);
  if (cur.site?.fonts?.heading === 'google') a.empresa.fonteLogo = real(cur.site.fonts.headingFamily);
  a.empresa.historia = real(cur.about?.story?.text);

  // Contato
  a.contato.telefone = real(header.phone?.label) || real(byType('phone')?.label);
  a.contato.email = real(byType('email')?.value) || real(byType('email')?.label);
  a.contato.horario = real(byType('hours')?.label);

  // Local: cidades atendidas (página Services) ou a área do footer
  const areas = cur.services?.areas?.items ?? [];
  a.local.cidades = areas.length ? lines(areas) : lines(String(byType('area')?.label ?? '').split(/\s*[·,]\s*/));

  // Conteúdo
  const services = cur.services?.list?.items?.length ? cur.services.list.items : (cur.home?.services?.items ?? []);
  a.conteudo.servicos = services.filter((s) => real(s.title)).map((s) => ({
    nome: real(s.title), descricao: real(s.text), inclui: lines(s.features ?? []),
  }));
  const stats = cur.about?.story?.stats?.length ? cur.about.story.stats : (cur.home?.about?.stats ?? []);
  // Números são FATOS: os de exemplo (que vêm com os blocos novos) não podem ir como se fossem reais.
  const EXAMPLE_STATS = ['15+|years of experience', '300+|projects delivered', '100%|licensed & insured'];
  a.conteudo.numeros = stats
    .filter((s) => real(s.value) && !EXAMPLE_STATS.includes(`${s.value}|${String(s.label).toLowerCase()}`))
    .map((s) => ({ valor: real(s.value), descricao: real(s.label) }));
  a.conteudo.depoimentos = (cur.home?.testimonials?.items ?? [])
    .filter((t) => real(t.quote) && !t.quote.startsWith(placeholders.testimonial))
    .map((t) => ({ texto: real(t.quote), nome: real(t.name), identificacao: real(t.role) }));
  a.conteudo.equipe = (cur.about?.team?.members ?? [])
    .filter((m) => real(m.name) && m.name !== placeholders.member)
    .map((m) => ({ nome: real(m.name), cargo: real(m.role) }));
  a.conteudo.processo = (cur.about?.process?.steps ?? []).filter((s) => real(s.title)).map((s) => ({ etapa: real(s.title), descricao: real(s.text) }));
  a.conteudo.faq = (cur.services?.faq?.items ?? []).filter((q) => real(q.q)).map((q) => ({ pergunta: real(q.q), resposta: real(q.a) }));

  // Páginas: o que está ativo hoje em cada página
  const pages = {};
  ['home', 'about', 'services'].forEach((p) => {
    if (cur[p]?.blocks) pages[p] = { on: true, off: [...(cur[p].blocks.hidden ?? [])] };
  });
  if (Object.keys(pages).length) a.paginas = { escolha: pages };
  return a;
}

const isEmpty = (v) => (Array.isArray(v) ? v.length === 0 : v == null || String(v).trim() === '' || (typeof v === 'object' && !Object.keys(v).length));

/** Junta sem sobrescrever: só entra o que está vazio nas respostas atuais. Devolve [respostas, quantidade preenchida]. */
export function fillEmpty(answers, found) {
  const out = { ...answers };
  let count = 0;
  Object.entries(found).forEach(([section, fields]) => {
    out[section] = { ...(answers[section] ?? {}) };
    Object.entries(fields).forEach(([field, value]) => {
      if (isEmpty(value) || !isEmpty(out[section][field])) return;
      out[section][field] = value;
      count++;
    });
  });
  return [out, count];
}
