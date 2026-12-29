/**
 * "Aplicar no site" do questionário de briefing (docs/fase-questionario-briefing.md, seção 9).
 * As respostas chegam pela aba do navegador (sessionStorage, nada no servidor) e viram
 * alterações no RASCUNHO do editor: o usuário confere e só publica com "Salvar e publicar".
 * Nunca mexe em estilos, cores ou imagens.
 *
 * Idioma: as respostas são escritas em português. Textos (horário, serviços, perguntas)
 * só entram se o site for em português; nos outros casos entram apenas dados neutros
 * (nome, telefone e e-mail). Cidades/área também ficam para a IA: a resposta pode estar em português
 * (ex.: "Georgia, Estados Unidos") e num site em inglês precisa ser traduzida.
 */
import { isPortuguese, langCode, siteLanguage } from '../../briefing/questions.js';

export const APPLY_KEY = 'briefing:apply';

const lines = (v) => String(v ?? '').split('\n').map((s) => s.trim()).filter(Boolean);
const clip = (s, n) => String(s ?? '').trim().replace(/\s+/g, ' ').slice(0, n);

/** Mesma âncora de ServicesPageSchema::anchor (PHP). */
export const anchor = (title) => String(title).normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'service';

const DDI = { 'Estados Unidos': ['1', 10], 'Canadá': ['1', 10], Brasil: ['55', 11], Portugal: ['351', 9], 'Reino Unido': ['44', 10] };

/** Telefone para o link tel: (+ código do país). */
export function phoneNumber(raw, pais) {
  const s = String(raw ?? '').trim();
  const digits = s.replace(/\D/g, '');
  if (!digits) return '';
  if (s.startsWith('+')) return `+${digits}`;
  const [code, len] = DDI[pais] ?? [];
  if (code && (digits.length === len || (pais === 'Brasil' && digits.length === 10))) return `+${code}${digits}`;
  return `+${digits}`;
}

/**
 * O site será em português? Pelo "Idioma do site" do questionário; briefings antigos (sem o campo):
 * Brasil/Portugal sem "idioma diferente".
 */
export const sitePt = (a) => (siteLanguage(a) && a.local?.idiomaSite
  ? isPortuguese(a)
  : ['Brasil', 'Portugal'].includes(a.local?.pais) && !String(a.local?.idioma ?? '').trim());

/**
 * Lista de alterações { component, path, value } para os componentes desta página.
 * draft: rascunho atual de todos os componentes · only: componentes a aplicar.
 */
export function briefingUpdates(a, draft, only) {
  const out = [];
  const push = (component, path, value) => {
    if (only.includes(component) && draft[component]) out.push({ component, path, value });
  };
  const pt = sitePt(a);
  const nome = clip(a.empresa?.nome, 60);
  const tel = clip(a.contato?.telefone, 40);
  const email = clip(a.contato?.email, 120);
  const cidades = [...new Set(lines(a.local?.cidades).concat(lines(a.local?.cidades).length ? [] : lines(a.local?.cidade)))];
  const horario = clip(a.contato?.horario, 60);
  const servicos = (a.conteudo?.servicos ?? []).filter((s) => String(s?.nome ?? '').trim());
  const faq = (a.conteudo?.faq ?? []).filter((q) => String(q?.pergunta ?? '').trim() && String(q?.resposta ?? '').trim());

  // Configurações do site: idioma da página (<html lang>) pelo "Idioma do site" ("Outro": a IA define)
  if (langCode(a)) push('site', 'lang', langCode(a));

  // Header: nome (texto do logo / alternativo) e telefone
  if (draft.header) {
    if (nome) {
      push('header', 'logo.text', nome);
      if (draft.header.logo.image) push('header', 'logo.alt', nome);
    }
    if (tel) {
      push('header', 'phone.label', tel);
      push('header', 'phone.number', phoneNumber(tel, a.local?.pais));
    }
  }

  // Footer: contatos (telefone, e-mail, área, horário) — mantém a ordem e o que já existe
  if (draft.footer) {
    const info = draft.footer.contact.info.map((it) => ({ ...it }));
    const put = (type, label, value = '') => {
      const i = info.findIndex((it) => it.type === type);
      if (i >= 0) info[i] = { type, label, value };
      else if (info.length < 4) info.push({ type, label, value });
    };
    if (tel) put('phone', tel, phoneNumber(tel, a.local?.pais));
    if (email) put('email', email, email);
    if (pt && cidades.length) put('area', clip(cidades.join(' · '), 60));
    if (pt && horario) put('hours', horario);
    if (tel || email || (pt && cidades.length)) push('footer', 'contact.info', info);
  }

  // Contact: e-mail que recebe o formulário (Briefing › Contato) + telefone e e-mail no quadro ao lado
  if (draft.contact) {
    const destino = clip(a.contato?.formulario === 'Não' ? '' : (a.contato?.emailFormulario || a.contato?.email), 120);
    if (destino) push('contact', 'form.recipient', destino);
    const info = draft.contact.form.info.map((it) => ({ ...it }));
    const put = (type, label, value = '') => {
      const i = info.findIndex((it) => it.type === type);
      if (i >= 0) info[i] = { type, label, value };
      else if (info.length < 6) info.push({ type, label, value });
    };
    if (tel) put('phone', tel, phoneNumber(tel, a.local?.pais));
    if (email) put('email', email, email);
    if (tel || email) push('contact', 'form.info', info);
  }

  // Services: áreas atendidas (nomes de cidade são neutros); serviços e perguntas só em português
  if (draft.services) {
    if (pt && cidades.length) push('services', 'areas.items', cidades.slice(0, 30).map((c) => clip(c, 40)));
    if (pt && servicos.length) {
      const old = draft.services.list.items;
      push('services', 'list.items', servicos.slice(0, 8).map((s, i) => ({
        icon: old[i]?.icon ?? 'tools',
        title: clip(s.nome, 60),
        text: clip(s.descricao, 600),
        features: lines(s.inclui).slice(0, 6).map((f) => clip(f, 70)),
        image: old[i]?.image ?? null,
        alt: old[i]?.alt ?? '',
      })));
    }
    if (pt && faq.length) push('services', 'faq.items', faq.slice(0, 10).map((q) => ({ q: clip(q.pergunta, 160), a: clip(q.resposta, 700) })));
  }

  // Home: serviços (só em português), com link para o serviço na página Services. Lista única dos Elementos Opcionais
  // (2026-12-20: Cards, Cards Parallax e Locks mostram a mesma; imagem/ícone/cores de cada posição ficam)
  if (draft.home && pt && servicos.length) {
    const old = draft.home.services.parallax.items;
    // Endereço atual da página Services (Topo da página › Nome do bloco; App\Content\PageRoutes)
    const servicesPath = `/${String(draft.services?.hero?.blockName ?? '').replace(/^[#/]+/, '') || 'services'}`;
    push('home', 'services.parallax.items', servicos.slice(0, 8).map((s, i) => ({
      ...(old[i] ?? {}),
      image: old[i]?.image ?? null,
      alt: old[i]?.alt ?? '',
      icon: old[i]?.icon ?? 'tools',
      title: clip(s.nome, 60),
      text: clip(s.descricao, 220),
      button: { label: old[i]?.button?.label ?? '', href: `${servicesPath}#${anchor(s.nome)}` },
    })));
  }
  return out;
}
