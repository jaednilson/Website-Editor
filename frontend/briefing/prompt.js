/**
 * Monta o prompt (.md) a partir das respostas — sem IA: modelo fixo + lacunas
 * (docs/fase-questionario-briefing.md, seção 7). E lê de volta um .md baixado antes.
 */
import { SECTIONS, VERSION, filled, isPortuguese, langCode, siteLanguage } from './questions.js';

/**
 * Resposta em branco: texto/decisão → a IA decide.
 * Fato → vale o dado REAL que já está no site; se não houver (ou for de exemplo), não existe: nada é inventado.
 */
const missing = (field) => {
  if (field.id === 'modo') return 'Manter e melhorar (padrão)';
  if (field.id === 'formulario') return 'Sim (padrão)';
  if (field.id === 'emailFormulario') return '(em branco — usar o e-mail de contato; se também estiver em branco, o e-mail de destino que já está no site)';
  if (field.type === 'pages') return '(em branco — decida as páginas, os blocos ativos e os nomes do menu, só entre os que o sistema já tem)';
  if (!field.fact) return '(em branco — decida a melhor resposta)';
  return field.blocks
    ? `(em branco — mantenha o dado real que já está no site; se não houver ou for de exemplo, não invente: desative ${field.blocks})`
    : '(em branco — mantenha o dado real que já está no site; se não houver, não invente e não mencione)';
};
const JSON_MARK = '<!-- briefing-json -->';

/** Instruções fixas para a IA (seção 2 do documento). */
const INSTRUCTIONS = [
  'Escreva o conteúdo (textos) de todas as páginas e seções do site a partir do projeto Website-Editor (https://github.com/jaednilson/Website-Editor), seguindo o MODO acima.',
  'NÃO altere o sistema do editor: nada de código, templates, componentes ou da forma como o editor está montado.',
  'NÃO crie páginas, blocos ou campos novos (nem a Contact: ela já existe): use apenas os campos que o editor já tem. Se o cliente precisar de algo que o sistema não oferece, apenas avise.',
  'NÃO defina estilos, cores, fontes nem imagens: isso é feito manualmente no editor.',
  'Textos e decisões em branco (slogan, descrições, serviços, processo, perguntas frequentes, tom, ação principal, SEO, páginas e menu): decida a melhor resposta para o segmento, o local e o público.',
  'FATOS em branco (nome da empresa, país, cidades, contatos, domínio, números, depoimentos, equipe, certificações, ano de fundação): use o dado REAL que já está no site (storage/content/*.json) — nunca apague um dado real. Se o site também não tiver (ou só tiver texto de exemplo), o fato não existe: nunca invente; desative o bloco correspondente (ele vira Faixa Fina no editor) ou simplesmente não mencione.',
  'Páginas e menu: o sistema serve a qualquer segmento. Se "Páginas" estiver em branco, escolha as páginas, os blocos ativos, a ordem e os nomes do menu mais adequados ao segmento, usando apenas as páginas e os blocos existentes.',
  [
    'SEO de TODAS as páginas ativas, inclusive a Home — campos "seo.title" e "seo.description" de home.json (Banner › SEO), about.json, services.json e contact.json. Regras obrigatórias:',
    '  · Título: de 50 a 60 caracteres (nunca mais de 60), único por página. Palavra-chave principal primeiro, depois a cidade/região, e o nome da empresa no fim após " | ". Ex. (52 caracteres): "Roofing & Siding Contractor in Atlanta, GA | Empresa".',
    '  · Home: os serviços principais + a região + o nome da empresa (nunca só o nome da empresa).',
    '  · Descrição: de 140 a 160 caracteres (nunca menos de 120 nem mais de 160), única por página. Diga o que a página oferece, onde (cidade/região), um diferencial real do questionário e termine com uma chamada para ação (com o telefone, se houver). Ex. (149 caracteres): "Roofing, siding, windows, doors and exterior painting across Georgia. Free, no-obligation estimates and quality materials. Call (404) 447-5196 today."',
    '  · Use as palavras-chave e as cidades-alvo da seção SEO local (em branco: as do segmento e das cidades atendidas), de forma natural, sem repetir palavras. Não cite fatos que não estão no questionário.',
    '  · CONTE os caracteres de cada título e descrição antes de entregar e ajuste até ficarem dentro dos limites. Mesmo no modo Manter e melhorar, reescreva o SEO atual que estiver fora desses limites ou genérico.',
    '  · No fim da entrega, liste o SEO de cada página com a contagem de caracteres (ex.: "Home — título 58 · descrição 152").',
  ].join('\n'),
  'Entregue o conteúdo no formato dos arquivos storage/content/<componente>.json do projeto (mesmos campos que o editor já tem).',
];

/** Idioma: TUDO no idioma escolhido em "Idioma do site" — inclusive o que veio das respostas (escritas em português). */
function languageInstruction(answers) {
  const lang = siteLanguage(answers);
  const code = langCode(answers);
  const review = 'Revise também os textos que já estão no site (storage/content/*.json) — menu, botões, rótulos e mensagens do formulário, footer, Cookie Banner e SEO — e reescreva qualquer trecho em outro idioma. '
    + `Em storage/content/site.json, defina "lang" com o código do idioma do site (BCP 47${code ? `: "${code}"` : ', ex.: "fr", "de", "it"'}) — usado no <html lang> pelo Google e pelos leitores de tela; é o ÚNICO campo de site.json que você altera.`;
  if (!lang) {
    // Briefing antigo, de antes do campo obrigatório.
    return `IDIOMA: o site inteiro fica num único idioma, decidido pelo local de atuação (EUA → inglês americano; Brasil → português do Brasil). As respostas deste questionário estão em PORTUGUÊS: traduza e adapte todas quando o site for em outro idioma. ${review}`;
  }
  if (isPortuguese(answers)) {
    return `IDIOMA: o site inteiro fica em ${lang}. As respostas já estão em português: use-as revisando a ortografia${/portugal/i.test(lang) ? ' e adaptando para o português de Portugal (ex.: "contato" → "contacto", "celular" → "telemóvel")' : ''}. ${review}`;
  }
  return `IDIOMA: o site inteiro fica em ${lang} (escolhido no questionário, vale mesmo que o país sugira outro). As respostas deste questionário estão em PORTUGUÊS: traduza e adapte TODAS antes de usar — cidades e país, horários, nomes de serviços, textos de contato, botões e SEO. Nunca copie uma resposta em português para o site (ex. em inglês: "Georgia, Estados Unidos" → "Serving all of Georgia"; "Seg–Sex 8h–18h" → "Mon–Fri · 8 AM – 6 PM"). ${review}`;
}

/** Página Contact (já existe no sistema: componente "contact", blocos hero e form). A IA só preenche e revisa os textos. */
function contactInstruction(answers) {
  if (answers.contato?.formulario === 'Não') {
    return ['PÁGINA CONTACT: o cliente NÃO quer formulário. Desative a página: tire "Contact" do menu (ou aponte para #contact-title, os contatos do footer) e desative o bloco "form" em contact.json.'];
  }
  const email = String(answers.contato?.emailFormulario || answers.tecnico?.emailContatos || answers.contato?.email || '').trim();
  return [
    'PÁGINA CONTACT (/contact): JÁ EXISTE no sistema (componente "contact" — topo "hero" e bloco "form", com formulário seguro e captcha). NÃO crie nem altere a página ou o código: preencha e revise os textos em contact.json:',
    `  · "form.recipient" (e-mail que recebe as mensagens): ${email ? email : 'o e-mail de contato do questionário; em branco, mantenha o que já está no site'}. Nunca escreva esse e-mail em textos da página.`,
    '  · "form.info": telefone (value só com números e +, ex.: +14045550123), e-mail, área atendida e horário; "form.social": links completos (https://) das redes sociais — só dados reais, no idioma do site.',
    '  · "form.labels" (rótulos dos campos, botão e instrução do captcha), "form.services" (opções do campo serviço = os serviços do site), mensagens de sucesso e erro, título e subtítulo do topo e do formulário.',
    '  · Menu: "Contact" → /contact; botões de orçamento/contato podem apontar para /contact quando fizer sentido. SEO próprio para a página (regras abaixo).',
    '  · Não mexa em "form.captcha" (imagem e forma do captcha são escolhidas à mão no editor).',
  ];
}

/** Modo dos textos (Empresa › Modo): em branco = Manter e melhorar. */
function modeInstruction(answers) {
  if (answers.empresa?.modo === 'Criar do zero') {
    return 'MODO: CRIAR DO ZERO. Escreva todos os textos novos a partir deste questionário; não é preciso aproveitar os textos que estão hoje no site (dados reais das respostas continuam valendo).';
  }
  return 'MODO: MANTER E MELHORAR. Antes de escrever, leia os textos que já estão no site (storage/content/*.json). Mantenha o que está bom e correto; reescreva só o que estiver fraco, genérico, de exemplo (ex.: "Replace with a real client review", "Team member", (000) 000-0000), desatualizado em relação a este questionário ou em branco. Nunca apague dados reais que já existem no site. No fim, liste o que foi mantido e o que foi alterado, por página.';
}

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
    // Página que não existia quando as respostas foram salvas (ex.: Contact): vale "usar", como na tela.
    const v = value?.[p.id] ?? { on: true, off: [] };
    if (!v.on) return `  - ${p.name} (${p.path}): não usar`;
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
    `- ${modeInstruction(answers)}`,
    `- ${languageInstruction(answers)}`,
    `- ${contactInstruction(answers).join('\n')}`, // sub-itens (  ·) ficam dentro do mesmo item da lista
    ...INSTRUCTIONS.map((t) => `- ${t}`),
    '',
    '### Páginas e blocos que o sistema tem hoje',
    '',
    ...PAGES.map((p) => `- ${p.name} (${p.path}): ${p.blocks.join(', ')}`),
    '- Footer (global, em todas as páginas): chamada final + contatos',
    '- Configurações do site (global, storage/content/site.json): cores, fontes e largura — NÃO alterar (feito à mão no editor); só o "lang" (idioma), como explicado acima',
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
