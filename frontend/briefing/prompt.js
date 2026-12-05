/**
 * Monta o prompt (.md) a partir das respostas — sem IA: modelo fixo + lacunas
 * (docs/fase-questionario-briefing.md, seção 7). E lê de volta um .md baixado antes.
 */
import { SECTIONS, VERSION, filled } from './questions.js';

const MISSING = '(não informado — escrever genérico e marcar para revisão)';
const JSON_MARK = '<!-- briefing-json -->';

/** Instruções fixas para a IA (seção 2 do documento). */
const INSTRUCTIONS = [
  'Escreva o conteúdo (textos) de todas as páginas e seções do site a partir do projeto Website-Editor (https://github.com/jaednilson/Website-Editor).',
  'NÃO altere o sistema do editor: nada de código, templates, componentes ou da forma como o editor está montado.',
  'NÃO crie páginas, blocos ou campos novos: use apenas os campos que o editor já tem. Se o cliente precisar de algo que o sistema não oferece, apenas avise.',
  'NÃO defina estilos, cores nem imagens: isso é feito manualmente no editor.',
  'Decida o idioma dos textos pelo local de atuação (ex.: Estados Unidos → inglês; Brasil → português), salvo se "Idioma diferente" estiver preenchido.',
  'Use somente informações verdadeiras deste questionário. O que faltar, escreva de forma genérica e marque para revisão. Nunca invente depoimentos, números ou certificações.',
  'Escreva também o SEO de cada página (título até 60 caracteres e descrição de 120 a 160 caracteres), citando as cidades atendidas quando fizer sentido.',
  'Entregue o conteúdo no formato dos arquivos storage/content/<componente>.json do projeto (mesmos campos que o editor já tem).',
];

const lines = (v) => String(v ?? '').split('\n').map((s) => s.trim()).filter(Boolean);

/** Uma resposta como texto (uma linha ou sub-lista indentada). */
function valueText(field, value) {
  if (!filled(field, value)) return MISSING;
  if (field.type === 'lines') return lines(value).join('; ');
  if (field.type === 'list') {
    return '\n' + value
      .filter((it) => Object.values(it ?? {}).some((v) => String(v ?? '').trim()))
      .map((it, i) => '  ' + (i + 1) + '. ' + field.item
        .filter((sub) => String(it[sub.id] ?? '').trim())
        .map((sub) => `${sub.label}: ${sub.type === 'lines' ? lines(it[sub.id]).join('; ') : String(it[sub.id]).trim().replace(/\s*\n\s*/g, ' ')}`)
        .join(' · '))
      .join('\n');
  }
  if (field.type === 'pages') return pagesText(value);
  return String(value).trim().replace(/\s*\n\s*/g, ' ');
}

let PAGES = [];
/** Nomes das páginas/blocos do sistema (vêm do servidor, no boot). */
export function setPages(pages) {
  PAGES = pages;
}

function pagesText(value) {
  return '\n' + PAGES.map((p) => {
    const v = value?.[p.id];
    if (!v?.on) return `  - ${p.name} (${p.path}): não usar`;
    return `  - ${p.name} (${p.path}): usar — blocos ativos: ${p.blocks.filter((b) => !(v.off ?? []).includes(b)).join(', ') || 'nenhum'}`;
  }).join('\n');
}

/** Prompt completo em Markdown. */
export function buildPrompt(answers) {
  const name = String(answers.empresa?.nome ?? '').trim() || 'Nova empresa';
  const today = new Date().toLocaleDateString('pt-BR');
  const out = [
    `# Briefing — ${name}`,
    '',
    `> Gerado pelo questionário de briefing do editor em ${today}. Sem IA: modelo fixo com as respostas.`,
    '',
    '## Instruções para a IA',
    '',
    ...INSTRUCTIONS.map((t) => `- ${t}`),
    '',
  ];
  SECTIONS.forEach((s, i) => {
    out.push(`## ${i + 1}. ${s.title}`, '');
    s.fields
      .filter((f) => !f.showIf || f.showIf(answers))
      .forEach((f) => out.push(`- ${f.label}: ${valueText(f, answers[s.id]?.[f.id])}`));
    out.push('');
  });
  out.push(
    '## Respostas (JSON)',
    '',
    'Bloco para leitura exata e para o botão "Abrir arquivo .md" do questionário.',
    '',
    JSON_MARK,
    '```json',
    JSON.stringify({ briefing: VERSION, answers }, null, 2),
    '```',
    '',
  );
  return out.join('\n');
}

/** Lê as respostas de um .md gerado antes (bloco JSON no fim). */
export function parsePrompt(text) {
  const at = text.lastIndexOf(JSON_MARK);
  if (at < 0) throw new Error('Este arquivo não é um briefing gerado pelo questionário (bloco de respostas não encontrado).');
  const m = text.slice(at).match(/```json\s*([\s\S]*?)```/);
  if (!m) throw new Error('O bloco de respostas do arquivo está incompleto.');
  let data;
  try {
    data = JSON.parse(m[1]);
  } catch {
    throw new Error('O bloco de respostas do arquivo foi alterado e não pode ser lido.');
  }
  if (!data || typeof data.answers !== 'object' || !data.briefing) throw new Error('Formato de respostas desconhecido.');
  return data.answers;
}

/** Nome do arquivo: briefing-<empresa>-<data>.md */
export function fileName(answers) {
  const slug = String(answers.empresa?.nome ?? 'site').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'site';
  return `briefing-${slug}-${new Date().toISOString().slice(0, 10)}.md`;
}
