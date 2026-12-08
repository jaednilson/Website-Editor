a# Fase: Questionário de briefing → prompt (sem IA)

> Especificação combinada com o usuário em 2026-12-04, antes da implementação.
> Objetivo: usar este projeto como base para criar sites de clientes mais rápido.

## 1. O que é

Um questionário dentro do editor, respondido **em português** pelo usuário master. Ele reúne as **informações da empresa** de que a IA precisa para **escrever os textos** do site.

Com as respostas, o sistema **monta um prompt pronto**, sem IA, a partir de um modelo fixo com lacunas. O usuário envia esse prompt ao Claude.

## 2. O que a IA faz com o prompt (e o que NÃO faz)

**Faz:** cria o **conteúdo (textos) de todas as páginas** do site, seção por seção. São títulos, subtítulos, parágrafos, serviços, números, perguntas frequentes, textos de botão e SEO (título e descrição de cada página). Tudo vai para os campos que o editor **já tem**.

**Não faz:**
- **Não altera o sistema do editor**: nem código, nem templates, nem componentes, nem a forma como o editor está montado.
- **Não cria páginas, blocos ou campos novos.** Usa só as páginas e os blocos que o sistema já oferece. Se o cliente precisar de algo que o sistema não tem, a IA apenas **avisa**, sem implementar.
- **Não decide estilo nem cores.** Estilos, cores, modelos e "Estilos prontos" são ajustados **individualmente e à mão** no editor.
- **Não trata imagens**: logo, fotos, vídeos e ícones são sempre manuais em "editar site".

## 3. Quando aparece

- **Automaticamente só no primeiro login de uma instalação nova.** Uma instalação nova é um site ainda vazio, sem conteúdo salvo em `storage/content/`.
- Nos logins seguintes, o login vai **direto para a edição**, como hoje.
- Fica sempre disponível por um botão **"Briefing"** na barra do editor (AdminBar).
- Só o usuário master logado tem acesso. Visitantes nunca veem.

## 4. Idioma

- O questionário e o prompt são **sempre em português**.
- O questionário tem a pergunta **"Local de atuação"** (país, estado e cidades).
- **O idioma dos textos do site é decidido pela IA a partir do local**: EUA → inglês, Brasil → português, e assim por diante.
- Há um campo opcional **"Idioma diferente?"**, para exceções (ex.: empresa nos EUA com público brasileiro). Normalmente fica vazio.

## 5. Nada é salvo no servidor

- As respostas existem **só enquanto a página está aberta**.
- **Não** são gravadas no servidor nem "na nuvem", por segurança.
- O usuário guarda os arquivos no próprio servidor local, por conta própria.

## 6. Botões do questionário

| Botão | O que faz |
|---|---|
| **Baixar .md** | Gera e baixa o arquivo `.md` com o prompt completo e as respostas. Nome: `AAAA-MM-DD_vNN_empresa.md` (data primeiro = ordem cronológica; v01 no primeiro, +1 a cada reabrir e baixar). O usuário guarda em `bio_pageweb/` (fora do Git e do servidor). |
| **Abrir .md** | Carrega um `.md` baixado antes. As respostas voltam ao questionário para corrigir e baixar de novo, sem responder tudo outra vez. |
| **Copiar** | Copia o prompt para a área de transferência. |
| **Site atual** | Carrega a **última atualização**: o `.md` mais recente da `bio_pageweb/` (salvo pelo "Aplicar no site"), de preferência da mesma empresa, substituindo as respostas da tela (com confirmação). Sem nenhum `.md` salvo, ou fora do computador local, completa os campos vazios com o site publicado e ignora dados de exemplo. |
| **Aplicar no site** | **Salva o `.md` em `bio_pageweb/`** (próxima versão da empresa: `AAAA-MM-DD_vNN_empresa.md`, nunca sobrescreve; só no computador local) e coloca as informações básicas nos lugares certos do site (ver seção 9). Muda só o **rascunho** do editor: o usuário confere e só vai ao ar com "Salvar e publicar". |

## 7. Formato do `.md` gerado

O modelo é fixo e sempre igual. **Não** é tudo concatenado numa frase, nem só respostas soltas linha a linha.

1. **Instruções fixas para a IA**, sempre as mesmas, refletindo a seção 2:
   - "Escreva o conteúdo (textos) de todas as páginas e seções do site a partir deste projeto."
   - "Não altere o sistema do editor (código, templates, componentes); não crie páginas, blocos ou campos novos; use apenas os campos que o editor já tem."
   - "Não defina estilos, cores nem imagens: isso é feito manualmente no editor."
   - "Decida o idioma dos textos pelo local de atuação."
   - "Textos e decisões em branco: decida a melhor resposta para o segmento, o local e o público."
   - "FATOS em branco não existem: nunca invente; desative o bloco correspondente (vira Faixa Fina) ou não mencione."
   - "Páginas e menu em branco: escolha as páginas, os blocos ativos, a ordem e os nomes do menu mais adequados ao segmento, usando só o que o sistema já tem."
   - Logo depois das instruções vem a **lista das páginas e blocos que o sistema tem hoje**, gerada automaticamente.
2. **Respostas organizadas por seção**, uma por linha, no formato `Campo: valor`.
3. **Pergunta em branco**, conforme o tipo (regra de 2026-12-05):
   - **Fatos** (números, depoimentos, equipe, certificações, ano de fundação, contatos) → `(em branco — fato inexistente: não invente; desative <bloco>)`. **O bloco sai do site.** Ex.: Depoimentos em branco = sem bloco de depoimentos.
   - **Textos e decisões** (slogan, descrições, serviços, processo, **perguntas frequentes**, tom, ação principal, SEO) → `(em branco — decida a melhor resposta)`. **A IA escreve.** As perguntas frequentes continuam sendo escritas pela IA quando ficam em branco.
   - **Páginas** → `(em branco — decida as páginas, os blocos ativos e os nomes do menu…)`.
4. **No fim, um bloco JSON** com todas as respostas. Serve para a IA ler sem ambiguidade e para o botão "Abrir arquivo .md" recarregar o questionário.

## 8. Perguntas (por seção)

Cada pergunta tem um exemplo e uma dica curta, e as obrigatórias ficam marcadas. **Não há perguntas de estilo, cores ou imagens.**

1. **Empresa:** **modo dos textos** (primeira pergunta: "Manter e melhorar", o padrão, também quando fica em branco: a IA lê os textos atuais em storage/content/*.json, mantém o que está bom e reescreve só o fraco, genérico, de exemplo ou em branco, listando o que mudou; ou "Criar do zero"), nome, nome curto, slogan, ramo/segmento, ano de fundação, história curta, diferenciais, licenças/certificações.
2. **Local de atuação:** país, estado, cidade-sede, cidades/regiões atendidas, "idioma diferente?" (opcional).
3. **Contato:** telefone, WhatsApp, e-mail, endereço, horário de atendimento, **formulário de contato no site** (Sim = padrão: a IA cria a página Contact com formulário enviando para o e-mail informado — única exceção autorizada à regra de não criar páginas — e com as informações de contato), **e-mail que recebe as mensagens**, redes sociais, perfil no Google.
4. **Público e objetivo:** cliente ideal, ação principal do site (pedir orçamento, ligar, WhatsApp…), tom de voz dos textos (formal, próximo, técnico…).
5. **Conteúdo:** serviços (nome + o que inclui), números (anos, obras, clientes), depoimentos reais (texto + nome, com autorização), equipe (nome + cargo), processo de trabalho (etapas), perguntas frequentes e respostas.
   - **Fatos em branco (2026-12-05):** nome da empresa, país, estado, cidades, contatos, domínio e e-mail dos contatos também são FATOS. Em branco = a IA usa o dado real que já está no site (nunca apaga); se o site também não tiver, não inventa e desativa/omite.
   - **Página Contact:** já existe (componente `contact`, blocos hero e form, formulário seguro + captcha). O prompt manda só preencher e revisar `contact.json` (destino, contatos, redes, rótulos, serviços, mensagens, SEO), nunca criar a página nem mexer no captcha. Formulário = Não → tirar Contact do menu e desativar o bloco form.
6. **SEO local:** palavras-chave, cidades-alvo, concorrentes.
   - **Regras de SEO no prompt (2026-12-05):** SEO de todas as páginas ativas, inclusive a Home (`home.seo`, Banner › SEO). Título de 50 a 60 caracteres (palavra-chave + cidade/região + " | " + empresa; na Home, serviços principais + região + empresa, nunca só o nome). Descrição de 140 a 160 caracteres (nunca menos de 120 nem mais de 160): o que oferece, onde, um diferencial real e chamada para ação com telefone. A IA conta os caracteres, reescreve o SEO atual fora dos limites mesmo no modo Manter e melhorar e lista as contagens no fim.
7. **Técnico (informativo):** domínio, e-mail que recebe os contatos.
8. **Páginas (última, opcional):** o editor precisa servir a **qualquer segmento**, por isso, **em branco, a IA decide** as páginas, os blocos ativos e os nomes do menu, entre o que o sistema já tem. O botão "Escolher manualmente" liga e desliga cada página e cada bloco; "Deixar a IA decidir" volta ao padrão.

As obrigatórias são só: nome, ramo, país, cidade-sede, telefone e e-mail.

## 9. "Aplicar no site": o que vai para onde

Só as informações básicas e objetivas. Os textos completos ficam para a IA escrever a partir do prompt.

| Resposta | Onde aplica |
|---|---|
| Nome da empresa | Header (texto do logo, quando não houver imagem; texto alternativo do logo) |
| Telefone | Header (telefone) e Footer (contato: telefone) |
| E-mail | Footer (contato: e-mail) |
| Cidades atendidas | Footer (área de atendimento) e Services (Áreas atendidas) — **só em site em português** (a resposta está em português; ex.: "Georgia, Estados Unidos" num site em inglês ficaria errado) |
| Horário | Footer (contato: horário) |
| Serviços (nome + frase) | Home (cards de serviços) e Services (Serviços em detalhe) |
| Perguntas frequentes | Services (Perguntas frequentes) |

- **Idioma:** as respostas são escritas em português. Horário, serviços e perguntas frequentes só entram quando o site for em português (país Brasil ou Portugal, sem "idioma diferente"). Nos outros casos (ex.: EUA) entram apenas dados neutros: nome, telefone (com o código do país), e-mail e cidades. O resto a IA escreve no idioma certo a partir do prompt.
- **Várias páginas:** o editor aplica o que pertence à página aberta (Home: header, footer e cards; Services: áreas, serviços e perguntas). O restante fica pendente só na aba do navegador e é aplicado quando a outra página é aberta. Uma mensagem avisa o que falta.
- O botão altera o **rascunho** do editor e marca "Alterações não salvas". O usuário confere e decide se publica.
- O "Desfazer" funciona normalmente.
- Estilos, cores e imagens **nunca** são alterados por este botão.

## 10. Decisões em aberto (para a implementação)

### Uso e estilo: igual ao Caseart Documents

Referência: https://github.com/jaednilson/Caseart-Documents. Os arquivos-modelo são `src/componentes/DataPanel.jsx`, `src/componentes/dataPanel.css` e `src/index.css`.

O questionário é uma **tela inteira própria**, no layout **Data Panel** do Caseart Documents. Não é uma `.window_edit` flutuante.

> **Escopo:** este estilo vale **somente para a tela do questionário** (o sistema de montagem do prompt). O editor do site, as `.window_edit`, as abas e os painéis **não são alterados**: continuam exatamente como estão.

| Região | Uso no questionário |
|---|---|
| **aside** (esquerda, altura toda) | Lista das seções do questionário (Empresa, Local de atuação, Contato…), com o andamento de cada uma: completa, pendente ou com obrigatória faltando. A seção aberta fica com o **laranja da logo** (`.data_painel_item.ativo`), e as outras têm o hover padrão. |
| **top** (fixo, nunca rola) | Cabeçalho da seção aberta: `h2`, um selo (ex.: "3 de 8") e uma linha de dica (`.data_painel_cabecalho`). Se for preciso, abas horizontais (`.data_painel_abas`): ativa com texto `#c2410c` e sublinhado `#f96300`. |
| **center** (a única região que rola) | As perguntas da seção, com `scrollbar-gutter: stable`, para o conteúdo não "balançar". |
| **botton** (fixo, nunca rola) | Barra de ações (`.data_painel_acoes`): Voltar / Próxima, Abrir arquivo .md, Copiar, Baixar .md e Aplicar no site. |

A página não rola: só o center rola.

**Tokens visuais** (de `src/index.css` do Caseart Documents):

- **fundo** `#f5f6f8`, **superfície** `#ffffff`, **borda** `#e2e4e9`
- **texto** `#3a3f4b`, **texto forte** `#12151c`, **texto suave** `#6b7280`
- **destaque** (laranja da logo Caseart) `#f96300`, **destaque escuro** `#c2410c`, **fundo de destaque** `rgba(249, 99, 0, 0.1)`
- **sombra** `0 8px 24px -8px rgba(15, 23, 42, 0.18)`
- **Fonte Exo.** Ela carrega só no editor, para o usuário master; o site do visitante não é afetado e o PageSpeed continua igual.
- **Modo escuro** (`prefers-color-scheme: dark`) com os mesmos tokens escuros do Caseart Documents.
- **Status em verde**, como no Caseart Documents: seção completa em `#16a34a`, fundo `#f0fdf4`.
- O texto final das instruções fixas do prompt será revisado com o usuário na implementação, seguindo a seção 2.
