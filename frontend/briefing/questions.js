/**
 * Perguntas do questionário (docs/fase-questionario-briefing.md, seção 8).
 * Sem perguntas de estilo, cores ou imagens: o questionário serve para a IA ESCREVER os textos.
 *
 * Tipos de campo:
 *  text | textarea | select (options) | lines (um item por linha) | list (itens com subcampos) | pages
 *  required: obrigatória · example: exemplo (placeholder) · hint: dica curta
 *  fact: é um FATO da empresa (nome, local, contatos, números...). Em branco = vale o dado real que já
 *        está no site; se não houver, não existe: nada é inventado e o bloco correspondente sai do site.
 *        Os outros campos (textos e decisões) em branco = a IA decide a melhor resposta.
 *  blocks: blocos do site que dependem do fato (desativados quando o fato fica em branco)
 */
export const VERSION = 1;

/** Idiomas do site (Local de atuação › Idioma do site). */
export const LANGUAGES = ['Português (Brasil)', 'Português (Portugal)', 'Inglês (EUA)', 'Inglês (Reino Unido)', 'Espanhol', 'Outro'];

/**
 * Idioma escolhido, como texto para o prompt; '' se não respondido.
 * Briefings antigos (antes do campo obrigatório) tinham só "Idioma diferente?" (local.idioma), opcional.
 */
export function siteLanguage(answers) {
  const l = answers.local ?? {};
  if (l.idiomaSite === 'Outro') return String(l.idiomaOutro ?? '').trim();
  return String(l.idiomaSite || l.idioma || '').trim();
}

/** Código do idioma (<html lang>) de cada opção; "Outro" → a IA define o código. */
export const LANG_CODES = {
  'Português (Brasil)': 'pt-BR', 'Português (Portugal)': 'pt-PT', 'Inglês (EUA)': 'en-US', 'Inglês (Reino Unido)': 'en-GB', Espanhol: 'es',
};
export const langCode = (answers) => LANG_CODES[answers.local?.idiomaSite] ?? '';

/** O site fica em português? */
export const isPortuguese = (answers) => /portugu/i.test(siteLanguage(answers));

export const SECTIONS = [
  {
    id: 'empresa',
    title: 'Empresa',
    hint: 'Quem é a empresa. A IA usa isto para escrever o "Sobre", o topo das páginas e o SEO.',
    fields: [
      {
        id: 'modo', label: 'Modo dos textos', type: 'select', options: ['Manter e melhorar', 'Criar do zero'],
        hint: 'Manter e melhorar (padrão, vale também em branco): a IA lê os textos que já estão no site, mantém o que está bom e reescreve só o que estiver fraco, genérico, de exemplo ou em branco. Criar do zero: todos os textos novos.',
      },
      { id: 'nome', label: 'Nome da empresa', type: 'text', required: true, example: 'Advantage Construction Group LLC', fact: true },
      { id: 'nomeCurto', label: 'Nome curto (como o cliente chama)', type: 'text', example: 'Advantage' },
      { id: 'slogan', label: 'Slogan ou frase de efeito', type: 'text', example: 'Construindo com qualidade e confiança' },
      { id: 'ramo', label: 'Ramo / segmento', type: 'text', required: true, example: 'Construção residencial e comercial' },
      { id: 'fundacao', label: 'Ano de fundação', type: 'text', example: '2009', fact: true },
      { id: 'historia', label: 'História curta', type: 'textarea', example: 'Como começou, o que faz hoje, o que a diferencia…', hint: 'Fale livremente: a IA reescreve no tom certo.' },
      { id: 'diferenciais', label: 'Diferenciais (um por linha)', type: 'lines', example: 'Orçamento grátis\nEquipe própria\nGarantia de 1 ano' },
      { id: 'certificacoes', label: 'Licenças e certificações (uma por linha)', type: 'lines', example: 'Licensed & insured\nMembro da associação X', fact: true, hint: 'Só o que for real. Em branco = nada é mencionado.' },
    ],
  },
  {
    id: 'local',
    title: 'Local de atuação',
    hint: 'Define o idioma de todos os textos do site e as cidades citadas para o Google local.',
    fields: [
      { id: 'pais', label: 'País', type: 'select', required: true, fact: true, options: ['Estados Unidos', 'Brasil', 'Portugal', 'Canadá', 'Reino Unido', 'Outro'] },
      { id: 'paisOutro', label: 'Qual país? (se marcou "Outro")', type: 'text', showIf: (a) => a.local?.pais === 'Outro' },
      {
        id: 'idiomaSite', label: 'Idioma do site', type: 'select', required: true, options: LANGUAGES,
        hint: 'O site inteiro fica neste idioma (textos, menu, botões, formulário e SEO).',
      },
      { id: 'idiomaOutro', label: 'Qual idioma? (se marcou "Outro")', type: 'text', example: 'Francês', showIf: (a) => a.local?.idiomaSite === 'Outro' },
      { id: 'estado', label: 'Estado / região', type: 'text', example: 'Texas', fact: true },
      { id: 'cidade', label: 'Cidade-sede', type: 'text', required: true, example: 'Houston', fact: true },
      { id: 'cidades', label: 'Cidades / regiões atendidas (uma por linha)', type: 'lines', example: 'Houston\nKaty\nSugar Land', fact: true },
    ],
  },
  {
    id: 'contato',
    title: 'Contato',
    hint: 'Fatos: o que ficar em branco não aparece no site (nada é inventado).',
    fields: [
      { id: 'telefone', label: 'Telefone (como deve aparecer)', type: 'text', required: true, example: '(713) 555-0123', fact: true },
      { id: 'whatsapp', label: 'WhatsApp', type: 'text', example: '+1 713 555 0123', fact: true },
      { id: 'email', label: 'E-mail', type: 'text', required: true, example: 'contato@empresa.com', fact: true },
      { id: 'endereco', label: 'Endereço', type: 'text', example: '123 Main St, Houston, TX', fact: true },
      { id: 'horario', label: 'Horário de atendimento', type: 'text', example: 'Seg–Sex 8h–18h', fact: true },
      {
        id: 'formulario', label: 'Formulário de contato no site', type: 'select', options: ['Sim', 'Não'],
        hint: 'Sim (padrão, vale também em branco): a IA cria a página Contact com formulário, que envia as mensagens para o e-mail abaixo, e com as informações de contato.',
      },
      {
        id: 'emailFormulario', label: 'E-mail que recebe as mensagens do formulário', type: 'text', example: 'orcamentos@empresa.com',
        hint: 'Em branco = usa o e-mail de contato acima.', showIf: (a) => a.contato?.formulario !== 'Não',
      },
      { id: 'redes', label: 'Redes sociais (uma por linha)', type: 'lines', example: 'https://instagram.com/empresa\nhttps://facebook.com/empresa', fact: true },
      { id: 'google', label: 'Perfil no Google (link)', type: 'text', example: 'https://g.page/empresa', fact: true },
    ],
  },
  {
    id: 'publico',
    title: 'Público e objetivo',
    hint: 'Para quem a IA escreve e o que o visitante deve fazer no site. Em branco, a IA decide pelo segmento.',
    fields: [
      { id: 'cliente', label: 'Cliente ideal', type: 'textarea', example: 'Proprietários de casas de médio e alto padrão; pequenas empresas…' },
      { id: 'acao', label: 'Ação principal do site', type: 'select', options: ['Pedir orçamento', 'Ligar', 'Chamar no WhatsApp', 'Agendar visita', 'Outra'] },
      { id: 'tom', label: 'Tom de voz dos textos', type: 'select', options: ['Profissional e próximo', 'Formal', 'Descontraído', 'Técnico'] },
    ],
  },
  {
    id: 'conteudo',
    title: 'Conteúdo',
    hint: 'Fatos (números, depoimentos, equipe) em branco = o bloco não aparece. Textos (serviços, processo, perguntas) em branco = a IA escreve.',
    fields: [
      {
        id: 'servicos', label: 'Serviços / produtos', type: 'list', addLabel: 'Adicionar serviço', max: 8,
        hint: 'Em branco = a IA define os serviços típicos do segmento.',
        item: [
          { id: 'nome', label: 'Nome do serviço', type: 'text', example: 'Reforma de cozinha' },
          { id: 'descricao', label: 'Descrição curta', type: 'textarea', example: 'O que é e para quem é' },
          { id: 'inclui', label: 'O que inclui (um por linha)', type: 'lines', example: 'Projeto\nDemolição\nAcabamento' },
        ],
      },
      {
        id: 'numeros', label: 'Números da empresa', type: 'list', addLabel: 'Adicionar número', max: 4, fact: true,
        hint: 'Em branco = o site não mostra números.', blocks: 'os números (Home › Sobre e About › Nossa história)',
        item: [
          { id: 'valor', label: 'Número', type: 'text', example: '15+' },
          { id: 'descricao', label: 'Descrição', type: 'text', example: 'anos de experiência' },
        ],
      },
      {
        id: 'depoimentos', label: 'Depoimentos reais (com autorização)', type: 'list', addLabel: 'Adicionar depoimento', max: 6, fact: true,
        hint: 'Em branco = o site não tem bloco de depoimentos.', blocks: 'o bloco Depoimentos (Home)',
        item: [
          { id: 'texto', label: 'Depoimento', type: 'textarea' },
          { id: 'nome', label: 'Nome do cliente', type: 'text' },
          { id: 'identificacao', label: 'Identificação', type: 'text', example: 'Proprietário · Katy, TX' },
        ],
      },
      {
        id: 'equipe', label: 'Equipe', type: 'list', addLabel: 'Adicionar pessoa', max: 8, fact: true,
        hint: 'Em branco = o site não tem bloco de equipe.', blocks: 'o bloco Equipe (About)',
        item: [
          { id: 'nome', label: 'Nome', type: 'text' },
          { id: 'cargo', label: 'Cargo', type: 'text', example: 'Gerente de projetos' },
        ],
      },
      {
        id: 'processo', label: 'Processo de trabalho (etapas)', type: 'list', addLabel: 'Adicionar etapa', max: 6,
        hint: 'Em branco = a IA descreve o processo típico do segmento.',
        item: [
          { id: 'etapa', label: 'Etapa', type: 'text', example: 'Visita técnica' },
          { id: 'descricao', label: 'Descrição', type: 'text' },
        ],
      },
      {
        id: 'faq', label: 'Perguntas frequentes', type: 'list', addLabel: 'Adicionar pergunta', max: 10,
        hint: 'Em branco = a IA escreve as melhores perguntas e respostas para o segmento.',
        item: [
          { id: 'pergunta', label: 'Pergunta', type: 'text' },
          { id: 'resposta', label: 'Resposta', type: 'textarea' },
        ],
      },
    ],
  },
  {
    id: 'seo',
    title: 'SEO local',
    hint: 'Como os clientes procuram a empresa no Google. Em branco, a IA decide pelo segmento e pelas cidades.',
    fields: [
      { id: 'palavras', label: 'Palavras-chave (uma por linha)', type: 'lines', example: 'reforma de cozinha em Houston\nconstrutora em Katy' },
      { id: 'cidadesAlvo', label: 'Cidades-alvo (uma por linha)', type: 'lines', hint: 'Vazio = usa as cidades atendidas.' },
      { id: 'concorrentes', label: 'Concorrentes (sites, um por linha)', type: 'lines' },
    ],
  },
  {
    id: 'tecnico',
    title: 'Técnico',
    hint: 'Informativo: não muda o site.',
    fields: [
      { id: 'dominio', label: 'Domínio', type: 'text', example: 'empresa.com', fact: true },
      { id: 'emailContatos', label: 'E-mail que recebe os contatos', type: 'text', example: 'orcamentos@empresa.com', fact: true },
    ],
  },
  {
    id: 'paginas',
    title: 'Páginas',
    hint: 'Opcional. Em branco, a IA decide as páginas, os blocos ativos e os nomes do menu para o segmento — só entre o que o sistema já tem.',
    emptyText: 'A IA decide',
    fields: [{ id: 'escolha', label: 'Páginas e blocos ativos', type: 'pages' }],
  },
];

/** O campo tem resposta? */
export function filled(field, value) {
  if (field.type === 'list') return Array.isArray(value) && value.some((it) => Object.values(it ?? {}).some((v) => String(v ?? '').trim()));
  if (field.type === 'pages') return Boolean(value && Object.values(value).some((p) => p.on));
  return String(value ?? '').trim() !== '';
}

/** Situação da seção: 'ok' (completa) · 'missing' (obrigatória faltando) · 'empty' (pendente). */
export function sectionStatus(section, answers) {
  const a = answers[section.id] ?? {};
  const visible = section.fields.filter((f) => !f.showIf || f.showIf(answers));
  if (visible.some((f) => f.required && !filled(f, a[f.id]))) {
    return visible.some((f) => filled(f, a[f.id])) ? 'missing' : 'empty';
  }
  return visible.some((f) => filled(f, a[f.id])) ? 'ok' : 'empty';
}
