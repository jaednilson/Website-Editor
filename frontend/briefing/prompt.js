/**
 * Monta o prompt (.md) a partir das respostas — sem IA: modelo fixo + lacunas
 * (docs/fase-questionario-briefing.md, seção 7). E lê de volta um .md baixado antes.
 */
import { SECTIONS, VERSION, filled } from './questions.js';

/** Resposta em branco: texto/decisão → a IA decide; fato → não existe (o bloco sai do site). */
const missing = (field) => {
  if (field.type === 'pages') return '(em branco — decida as páginas, os blocos ativos e os nomes do menu, só entre os que o sistema já tem)';
  if (!field.fact) return '(em branco — decida a melhor resposta)';
  return field.blocks
    ? `(em branco — fato inexistente: não invente; desative ${field.blocks})`
    : '(em branco — fato inexistente: não invente e não mencione)';
};
const JSON_MARK = '<!-- briefing-json -->';

/** Instruções fixas para a IA (seção 2 do documento). */
const INSTRUCTIONS = [
  'Escreva o conteúdo (textos) de todas as páginas e seções do site a partir do projeto Website-Editor (https://github.com/jaednilson/Website-Editor).',
  'NÃO altere o sistema do editor: nada de código, templates, componentes ou da forma como o editor está montado.',
  'NÃO crie páginas, blocos ou campos novos: use apenas os campos que o editor já tem. Se o cliente precisar de algo que o sistema não oferece, apenas avise.',
  'NÃO defina estilos, cores nem imagens: isso é feito manualmente no editor. A única exceção é a fonte (próxima instrução).',
  'Fonte da logo: procure no Google Fonts (fonts.google.com) a MESMA fonte informada; se não existir lá, a mais parecida (mesma classificação, proporções e peso). Aplique aos títulos em storage/content/site.json: "fonts": { "heading": "google", "headingFamily": "<nome exato no Google Fonts>" }. O texto corrido continua com a fonte do sistema, salvo se combinar melhor com outra do Google ("body": "google", "bodyFamily"). Informe qual fonte escolheu e por quê. Se o campo estiver em branco, escolha a melhor fonte do Google Fonts para o segmento ou mantenha a do sistema.',
  'Decida o idioma dos textos pelo local de atuação (ex.: Estados Unidos → inglês; Brasil → português), salvo se "Idioma diferente" estiver preenchido.',
  'Textos e decisões em branco (slogan, descrições, serviços, processo, perguntas frequentes, tom, ação principal, SEO, páginas e menu): decida a melhor resposta para o segmento, o local e o público.',
  'FATOS em branco (números, depoimentos, equipe, certificações, ano de fundação, contatos): não existem. Nunca invente; desative o bloco correspondente (ele vira Faixa Fina no editor) ou simplesmente não mencione.',
  'Páginas e menu: o sistema serve a qualquer segmento. Se "Páginas" estiver em branco, escolha as páginas, os blocos ativos, a ordem e os nomes do menu mais adequados ao segmento, usando apenas as páginas e os blocos existentes.',
  'Escreva também o SEO de cada página (título até 60 caracteres e descrição de 120 a 160 caracteres), citando as cidades atendidas quando fizer sentido.',
  'Entregue o conteúdo no formato dos arquivos storage/content/<componente>.json do projeto (mesmos campos que o editor já tem).',
];

const lines = (v) => String(v ?? '').split('\n').map((s) => s.trim()).filter(Boolean);

/** Uma resposta como texto (uma linha ou sub-lista indentada). */
function valueText(field, value) {
  if (!filled(field, value)) return missing(field);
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

/** Versão como texto de 2 dígitos: 1 → "v01". */
export const versionTag = (n) => `v${String(n).padStart(2, '0')}`;

/** Prompt completo em Markdown. versao: 1 no primeiro briefing; +1 a cada "Abrir arquivo .md" + baixar. */
export function buildPrompt(answers, versao = 1) {
  const name = String(answers.empresa?.nome ?? '').trim() || 'Nova empresa';
  const today = new Date().toLocaleDateString('pt-BR');
  const out = [
    `# Briefing — ${name}`,
    '',
    `> **Versão ${versionTag(versao)} · ${today}** — gerado pelo questionário de briefing do editor. Sem IA: modelo fixo com as respostas.`,
    '',
    '## Instruções para a IA',
    '',
    ...INSTRUCTIONS.map((t) => `- ${t}`),
    '',
    '### Páginas e blocos que o sistema tem hoje',
    '',
    ...PAGES.map((p) => `- ${p.name} (${p.path}): ${p.blocks.join(', ')}`),
    '- Footer (global, em todas as páginas): chamada final + contatos',
    '- Configurações do site (global, storage/content/site.json): fontes dos títulos e do texto (do sistema ou do Google Fonts), cores, largura',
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
    JSON.stringify({ briefing: VERSION, versao, answers }, null, 2),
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
  return { answers: data.answers, versao: Number(data.versao) || 1 };
}

/** Nome da empresa como parte do nome do arquivo (sem acentos): "Construção Ltda" → "construcao-ltda". */
export const slugOf = (name) => String(name ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'site';

/**
 * Nome do arquivo: AAAA-MM-DD_vNN_empresa.md — data primeiro (ano-mês-dia), então a pasta
 * bio_pageweb/ fica em ordem cronológica; vNN = versão do briefing daquela empresa.
 */
export function fileName(answers, versao = 1) {
  const slug = slugOf(answers.empresa?.nome);
  const d = new Date();
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return `${date}_${versionTag(versao)}_${slug}.md`;
}
