import { useEffect, useMemo, useRef, useState } from 'react';
import { SECTIONS, filled, sectionStatus } from './questions.js';
import { buildPrompt, fileName, parsePrompt, setPages, slugOf, versionTag } from './prompt.js';
import { answersFromSite, fillEmpty } from './fromSite.js';

const STATUS_TEXT = { ok: 'Completa', missing: 'Obrigatória faltando', empty: 'Pendente' };
const PROMPT = 'prompt';
export const APPLY_KEY = 'briefing:apply';

/** Páginas: todas ligadas, com todos os blocos ativos. */
const defaultPages = (pages) => Object.fromEntries(pages.map((p) => [p.id, { on: true, off: [] }]));

/**
 * Questionário de briefing → prompt (docs/fase-questionario-briefing.md).
 * Layout Data Panel do Caseart Documents: aside (seções) · top (cabeçalho) · center (perguntas, só ele rola) · botton (ações).
 * Nada é salvo no servidor: as respostas vivem nesta página e saem como .md.
 */
/** Chamada à API local (bio_pageweb/), com o token de segurança da sessão. */
async function request(url, json, csrf) {
  const res = await fetch(url, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-Token': csrf },
    body: JSON.stringify(json),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Erro ${res.status}`);
  return data;
}

export default function BriefingApp({ boot }) {
  const post = (url, json) => request(url, json, boot.csrf);
  setPages(boot.pages);
  const [answers, setAnswers] = useState({});
  // Versão do briefing: v01 no primeiro; ao abrir um .md baixado antes, passa a ser a seguinte.
  const [versao, setVersao] = useState(1);
  const [current, setCurrent] = useState(SECTIONS[0].id);
  const [notice, setNotice] = useState(null);
  const fileRef = useRef(null);
  const leaving = useRef(false);
  const centerRef = useRef(null);

  const prompt = useMemo(() => buildPrompt(answers, versao), [answers, versao]);
  const touched = useMemo(() => SECTIONS.some((s) => s.id !== 'paginas' && sectionStatus(s, answers) !== 'empty'), [answers]);
  const index = SECTIONS.findIndex((s) => s.id === current);
  const section = SECTIONS[index];

  // Nada é salvo: avisa antes de fechar a página com respostas.
  useEffect(() => {
    const warn = (e) => {
      if (!touched || leaving.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [touched]);

  useEffect(() => {
    centerRef.current?.scrollTo(0, 0);
  }, [current]);

  // Busca no aside: filtra qualquer pergunta (nome, dica, exemplo, subcampos das listas).
  // Com busca, o center mostra SÓ as perguntas encontradas, de todas as seções juntas.
  const [query, setQuery] = useState('');
  const searching = query.trim() !== '';
  const results = useMemo(() => searchQuestions(query).filter((r) => !r.field.showIf || r.field.showIf(answers)), [query, answers]);
  /** Clique num resultado: rola até a pergunta (já visível no center) e põe o cursor nela. */
  const goTo = (r) => {
    const el = document.getElementById(`q-${r.section.id}-${r.field.id}`);
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el?.querySelector('input, textarea, select, button')?.focus({ preventScroll: true });
  };
  useEffect(() => {
    centerRef.current?.scrollTo(0, 0);
  }, [query]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const set = (sectionId, fieldId, value) =>
    setAnswers((a) => ({ ...a, [sectionId]: { ...(a[sectionId] ?? {}), [fieldId]: value } }));

  const go = (dir) => {
    const i = current === PROMPT ? SECTIONS.length : index;
    const next = i + dir;
    setCurrent(next >= SECTIONS.length ? PROMPT : SECTIONS[Math.max(0, next)].id);
  };

  const download = () => {
    const blob = new Blob([prompt], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName(answers, versao);
    a.click();
    URL.revokeObjectURL(url);
    setNotice({ type: 'ok', text: `Arquivo ${a.download} baixado.` });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setNotice({ type: 'ok', text: 'Prompt copiado. É só colar na conversa.' });
    } catch {
      setNotice({ type: 'error', text: 'Não foi possível copiar. Use "Baixar .md".' });
    }
  };

  // Preencher com o site atual: só completa campos vazios (nada digitado é sobrescrito).
  const fillFromPublished = () => {
    const [next, count] = fillEmpty(answers, answersFromSite(boot.current ?? {}, boot.placeholders ?? {}));
    setAnswers(next);
    setNotice(count
      ? { type: 'ok', text: `${count} campo(s) preenchido(s) com o que já está no site. Confira e complete o restante.` }
      : { type: 'ok', text: 'Nada novo para preencher: os campos já estavam respondidos ou o site ainda não tem essas informações.' });
  };

  /** Nome da empresa para achar os .md dela em bio_pageweb/: o digitado ou o do site publicado. */
  const companySlug = () => slugOf(answers.empresa?.nome || boot.current?.header?.logo?.text || '');

  // "Site atual": carrega a ÚLTIMA ATUALIZAÇÃO (o .md mais recente em bio_pageweb/, salvo pelo
  // "Aplicar no site"); sem nenhum salvo (ou fora do computador local), usa o site publicado.
  const fillFromSite = async () => {
    if (!boot.local) {
      fillFromPublished();
      return;
    }
    try {
      const res = await post('/api/briefing/latest', { slug: companySlug() });
      if (!res.name) {
        fillFromPublished();
        return;
      }
      if (touched && !window.confirm(`Carregar a última atualização (${res.name})? As respostas que estão na tela serão substituídas.`)) return;
      const loaded = parsePrompt(res.markdown);
      setAnswers(loaded.answers);
      setVersao(loaded.versao + 1);
      setNotice({ type: 'ok', text: `Carregado da última atualização: ${res.name}. O próximo salvamento será a ${versionTag(loaded.versao + 1)}.` });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const open = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const loaded = parsePrompt(await file.text());
      setAnswers(loaded.answers);
      setVersao(loaded.versao + 1);
      setCurrent(SECTIONS[0].id);
      setNotice({ type: 'ok', text: `Respostas de ${file.name} carregadas. Corrija o que mudou e baixe de novo: será a ${versionTag(loaded.versao + 1)}.` });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  // Aplicar no site: as respostas vão para a aba do navegador (não para o servidor) e o
  // editor as coloca no RASCUNHO das páginas; nada é publicado sem "Salvar e publicar".
  const apply = async () => {
    const missing = ['nome', 'telefone', 'email'].filter((k) => !String((k === 'nome' ? answers.empresa : answers.contato)?.[k] ?? '').trim());
    if (missing.length && !window.confirm('Nome, telefone ou e-mail estão vazios: só o que estiver preenchido será aplicado. Continuar?')) return;
    // Guarda esta atualização em bio_pageweb/ (próxima versão da empresa) antes de aplicar.
    if (boot.local) {
      try {
        const { versao: v } = await post('/api/briefing/version', { slug: slugOf(answers.empresa?.nome) });
        const { name } = await post('/api/briefing/save', { name: fileName(answers, v), markdown: buildPrompt(answers, v) });
        setVersao(v);
        setNotice({ type: 'ok', text: `Salvo em bio_pageweb/${name}. Aplicando no site…` });
      } catch (err) {
        if (!window.confirm(`Não foi possível salvar o .md em bio_pageweb (${err.message}). Aplicar no site mesmo assim?`)) return;
      }
    }
    sessionStorage.setItem(APPLY_KEY, JSON.stringify({ answers, pending: ['site', 'header', 'footer', 'home', 'services'] }));
    leaving.current = true;
    window.location.href = '/?aplicar-briefing=1';
  };

  const status = Object.fromEntries(SECTIONS.map((s) => [s.id, sectionStatus(s, answers)]));
  const done = SECTIONS.filter((s) => status[s.id] === 'ok').length;

  return (
    <div className="bf">
      <header className="bf-top">
        <div className="bf-top__brand">
          <span className="bf-top__dot" aria-hidden="true" />
          <strong>Briefing</strong>
          <span>Questionário de briefing → prompt</span>
        </div>
        <div className="bf-top__right">
          <span className="selo" title="Versão deste briefing (sobe ao reabrir um .md e baixar de novo)">{versionTag(versao)}</span>
          {boot.fresh && <span className="selo selo--laranja">Site novo</span>}
          <span className="bf-top__user">{boot.user}</span>
          <a className="botao botao--ghost" href="/">Ir para o site</a>
        </div>
      </header>

      <div className="data_painel">
        <aside className="data_painel_aside">
          <nav className="data_painel_lista" aria-label="Seções do questionário">
            <p className="dica">{done} de {SECTIONS.length} seções completas · nada é salvo no servidor</p>
            <input type="search" className="data_painel_busca" placeholder="Buscar pergunta…" aria-label="Buscar pergunta"
              value={query} onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) goTo(results[0]); if (e.key === 'Escape') setQuery(''); }} />
            {query.trim() ? (
              <ul aria-label="Perguntas encontradas">
                {results.length === 0 && <li className="dica bf-busca__vazio">Nenhuma pergunta encontrada.</li>}
                {results.map((r) => (
                  <li key={`${r.section.id}-${r.field.id}`}>
                    <button type="button" className="data_painel_item" onClick={() => goTo(r)}>
                      <span className={`bf-status bf-status--${filled(r.field, answers[r.section.id]?.[r.field.id]) ? 'ok' : 'empty'}`} aria-hidden="true">
                        {filled(r.field, answers[r.section.id]?.[r.field.id]) ? '✓' : '?'}
                      </span>
                      <span className="bf-item__text">
                        <strong>{r.field.label}</strong>
                        <span>{r.section.title}{r.sub ? ` › ${r.sub}` : ''}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
            <ul>
              {SECTIONS.map((s, i) => (
                <li key={s.id}>
                  <button type="button" className={`data_painel_item${current === s.id ? ' ativo' : ''}`}
                    aria-current={current === s.id ? 'step' : undefined} onClick={() => setCurrent(s.id)}>
                    <span className={`bf-status bf-status--${status[s.id]}`} aria-hidden="true">{status[s.id] === 'ok' ? '✓' : i + 1}</span>
                    <span className="bf-item__text">
                      <strong>{s.title}</strong>
                      <span>{status[s.id] === 'empty' && s.emptyText ? s.emptyText : STATUS_TEXT[status[s.id]]}</span>
                    </span>
                  </button>
                </li>
              ))}
              <li>
                <button type="button" className={`data_painel_item data_painel_item--fixo${current === PROMPT ? ' ativo' : ''}`}
                  onClick={() => setCurrent(PROMPT)}>
                  <span className="bf-status bf-status--prompt" aria-hidden="true">📄</span>
                  <span className="bf-item__text"><strong>Prompt gerado</strong><span>Prévia do .md</span></span>
                </button>
              </li>
            </ul>
            )}
          </nav>
        </aside>

        <div className="data_painel_top">
          <div className="data_painel_cabecalho">
            {searching ? (
              <>
                <h2>Busca: “{query.trim()}”</h2>
                <span className="selo">{results.length} {results.length === 1 ? 'pergunta' : 'perguntas'}</span>
                <p className="dica">Mostrando só as perguntas encontradas, de todas as seções. As respostas valem normalmente. Esc limpa a busca.</p>
              </>
            ) : (
              <>
                <h2>{current === PROMPT ? 'Prompt gerado' : section.title}</h2>
                <span className="selo">{current === PROMPT ? 'Pronto para enviar' : `${index + 1} de ${SECTIONS.length}`}</span>
                <p className="dica">{current === PROMPT
                  ? 'Este é o texto que vai no .md. Ele é montado sem IA: instruções fixas + suas respostas + um bloco JSON no fim.'
                  : section.hint}</p>
              </>
            )}
          </div>
        </div>

        <main className="data_painel_center" ref={centerRef}>
          {searching ? (
            <div className="bf-fields">
              {results.length === 0 && <p className="campo__dica">Nenhuma pergunta encontrada.</p>}
              {results.map((r) => (
                <div key={`${r.section.id}-${r.field.id}`} id={`q-${r.section.id}-${r.field.id}`} className="bf-q">
                  <span className="bf-q__secao">{r.section.title}</span>
                  <Field field={r.field} value={answers[r.section.id]?.[r.field.id]} pages={boot.pages}
                    onChange={(v) => set(r.section.id, r.field.id, v)} />
                </div>
              ))}
            </div>
          ) : current === PROMPT ? (
            <pre className="bf-prompt">{prompt}</pre>
          ) : (
            <div className="bf-fields">
              {section.fields.filter((f) => !f.showIf || f.showIf(answers)).map((f) => (
                <div key={f.id} id={`q-${section.id}-${f.id}`} className="bf-q">
                  <Field field={f} value={answers[section.id]?.[f.id]} pages={boot.pages}
                    onChange={(v) => set(section.id, f.id, v)} />
                </div>
              ))}
            </div>
          )}
        </main>

        <footer className="data_painel_botton">
          {/* Aviso flutuante acima da barra: não muda a altura (a barra termina junto com o aside) */}
          {notice && <p className={`bf-notice bf-notice--${notice.type}`} role="status">{notice.text}</p>}
          <div className="data_painel_acoes">
            {/* 1ª linha: ações do briefing */}
            <div className="bf-acoes__linha">
              <input ref={fileRef} type="file" accept=".md,.txt,text/markdown,text/plain" hidden onChange={open} />
              <button type="button" className="botao" onClick={fillFromSite}
                title="Copia para o questionário o que já existe no site (nome, contatos, cidades, serviços, perguntas…). Só completa campos vazios.">Site atual</button>
              <button type="button" className="botao" onClick={() => fileRef.current?.click()} title="Carrega um briefing .md baixado antes para corrigir e baixar de novo">Abrir .md</button>
              <button type="button" className="botao" onClick={copy}>Copiar</button>
              <button type="button" className="botao" onClick={download}>Baixar .md</button>
              <button type="button" className="botao botao--primario" onClick={apply}
                title="Coloca nome, telefone e e-mail no rascunho do site (você confere antes de publicar); salva o .md em bio_pageweb">Aplicar no site</button>
            </div>
            {/* 2ª linha: navegação entre as seções */}
            <div className="bf-acoes__nav">
              <button type="button" className="botao" disabled={index === 0 && current !== PROMPT} onClick={() => go(-1)}>← Voltar</button>
              <button type="button" className="botao" disabled={current === PROMPT} onClick={() => go(1)}>Próxima →</button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

/** Texto sem acentos e em minúsculas (busca tolerante: "servico" acha "Serviço"). */
const fold = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Perguntas que combinam com a busca: nome, dica, exemplo e subcampos das listas. */
function searchQuestions(query) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const out = [];
  SECTIONS.forEach((section) => section.fields.forEach((field) => {
    const subs = (field.item ?? []).map((s) => s.label);
    const hay = fold([section.title, field.label, field.hint, field.example, ...(field.options ?? []), ...subs].join(' '));
    if (!words.every((w) => hay.includes(w))) return;
    // Subcampo que mais combina com a busca (ex.: "depoimento nome" → "Nome do cliente").
    const score = (s) => words.filter((w) => fold(s).includes(w)).length;
    const sub = subs.filter((s) => score(s) > 0).sort((a, b) => score(b) - score(a) || (fold(a).startsWith(words[words.length - 1]) ? -1 : 1))[0];
    out.push({ section, field, sub });
  }));
  return out;
}

/** Um campo do questionário, conforme o tipo. */
function Field({ field, value, pages, onChange }) {
  const id = `bf-${field.id}`;
  const label = (
    <label className="campo__rotulo" htmlFor={id}>
      {field.label}{field.required && <span className="campo__obrigatorio" title="Obrigatória"> *</span>}
    </label>
  );
  const hint = field.hint && <p className="campo__dica">{field.hint}</p>;

  if (field.type === 'list') return <ListField field={field} value={value ?? []} onChange={onChange} />;
  if (field.type === 'pages') return <PagesField pages={pages} value={value} onChange={onChange} />;

  let input;
  if (field.type === 'select') {
    input = (
      <select id={id} className="campo__input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        <option value="">Selecione…</option>
        {field.options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  } else if (field.type === 'textarea' || field.type === 'lines') {
    input = <textarea id={id} className="campo__input" rows={field.type === 'lines' ? 4 : 5} placeholder={field.example}
      value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  } else {
    input = <input id={id} className="campo__input" type="text" placeholder={field.example ? `Ex.: ${field.example}` : ''}
      value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  }
  return (
    <div className={`campo${field.required && !filled(field, value) ? ' campo--pendente' : ''}`}>
      {label}
      {input}
      {hint}
    </div>
  );
}

/** Lista de itens com subcampos (serviços, depoimentos, FAQ…). */
function ListField({ field, value, onChange }) {
  const setItem = (i, key, v) => onChange(value.map((it, j) => (j === i ? { ...it, [key]: v } : it)));
  const move = (i, dir) => {
    const next = value.slice();
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    onChange(next);
  };
  return (
    <fieldset className="campo campo--lista">
      <legend className="campo__rotulo">{field.label}</legend>
      {value.length === 0 && <p className="campo__dica">Nenhum item ainda.</p>}
      {value.map((it, i) => (
        <div className="cartao-item" key={i}>
          <div className="cartao-item__topo">
            <strong>{i + 1}.</strong>
            <span className="espaco" />
            <button type="button" className="botao botao--mini" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Subir">↑</button>
            <button type="button" className="botao botao--mini" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Descer">↓</button>
            <button type="button" className="botao botao--mini botao--perigo" onClick={() => onChange(value.filter((_, j) => j !== i))}>Remover</button>
          </div>
          {field.item.map((sub) => {
            const sid = `bf-${field.id}-${i}-${sub.id}`;
            return (
              <div className="campo" key={sub.id}>
                <label className="campo__rotulo" htmlFor={sid}>{sub.label}</label>
                {sub.type === 'text' ? (
                  <input id={sid} className="campo__input" type="text" placeholder={sub.example ? `Ex.: ${sub.example}` : ''}
                    value={it[sub.id] ?? ''} onChange={(e) => setItem(i, sub.id, e.target.value)} />
                ) : (
                  <textarea id={sid} className="campo__input" rows={3} placeholder={sub.example}
                    value={it[sub.id] ?? ''} onChange={(e) => setItem(i, sub.id, e.target.value)} />
                )}
              </div>
            );
          })}
        </div>
      ))}
      <button type="button" className="botao" disabled={value.length >= field.max} onClick={() => onChange([...value, {}])}>
        + {field.addLabel}{value.length >= field.max ? ` (máx. ${field.max})` : ''}
      </button>
    </fieldset>
  );
}

const BLOCK_NAMES = {
  banner: 'Banner (topo)', services: 'Serviços', about: 'Sobre', projects: 'Projetos', testimonials: 'Depoimentos',
  hero: 'Topo da página', story: 'Nossa história', values: 'Missão, visão e valores', process: 'Como trabalhamos', team: 'Equipe',
  list: 'Serviços em detalhe', why: 'Por que nos escolher', areas: 'Áreas atendidas', faq: 'Perguntas frequentes',
};

/**
 * Páginas que o sistema já tem. Padrão: em branco = a IA decide páginas, blocos e menu.
 * "Escolher manualmente" liga/desliga cada página e cada bloco.
 */
function PagesField({ pages, value, onChange }) {
  if (!value) {
    return (
      <div className="bf-pages">
        <div className="cartao-item bf-pages__ia">
          <strong>A IA decide</strong>
          <p className="campo__dica">
            Pelo segmento, a IA escolhe as páginas, os blocos ativos, a ordem e os nomes do menu — só entre o que o sistema
            já tem ({pages.map((p) => p.name).join(', ')} + Footer). Recomendado.
          </p>
          <button type="button" className="botao" onClick={() => onChange(defaultPages(pages))}>Escolher manualmente</button>
        </div>
      </div>
    );
  }
  const v = value;
  const setPage = (id, patch) => onChange({ ...v, [id]: { on: true, off: [], ...(v[id] ?? {}), ...patch } });
  return (
    <div className="bf-pages">
      <button type="button" className="botao botao--ghost bf-pages__voltar" onClick={() => onChange(undefined)}>← Deixar a IA decidir</button>
      {pages.map((p) => {
        const pv = v[p.id] ?? { on: true, off: [] };
        return (
          <fieldset key={p.id} className={`cartao-item${pv.on ? '' : ' cartao-item--off'}`}>
            <legend className="sr-only">{p.name}</legend>
            <label className="bf-check bf-check--forte">
              <input type="checkbox" checked={pv.on} onChange={(e) => setPage(p.id, { on: e.target.checked })} />
              <span>{p.name} <small>{p.path}</small></span>
            </label>
            {pv.on && (
              <div className="bf-pages__blocks">
                {p.blocks.map((b) => (
                  <label key={b} className="bf-check">
                    <input type="checkbox" checked={!(pv.off ?? []).includes(b)}
                      onChange={(e) => setPage(p.id, { off: e.target.checked ? pv.off.filter((x) => x !== b) : [...(pv.off ?? []), b] })} />
                    <span>{BLOCK_NAMES[b] ?? b}</span>
                  </label>
                ))}
              </div>
            )}
          </fieldset>
        );
      })}
      <p className="campo__dica">O Footer (chamada final + contatos) é o mesmo em todas as páginas.</p>
    </div>
  );
}
