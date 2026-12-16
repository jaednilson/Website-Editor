# Plano — Elementos globais e elementos únicos dos blocos

Situação em 2026-12-15: **Fases 0 a 5 feitas** (falta só publicar a versão, quando o usuário pedir). As decisões do usuário estão na seção 6.

## 1. Objetivo

Cada bloco passa a ser declarado como **elementos globais + elementos únicos**.

- **Global:** o mesmo componente em todos os blocos, com as mesmas opções, a mesma janela no editor e o mesmo HTML.
  São Container, Epígrafe (menos no Footer), Título, Subtítulo, Botão CTA, Imagem absoluta e Imagem relativa
  (seção 7, feitas em 2026-12-15).
- **Único:** só existe naquele bloco (ex.: Slider Rotativo do Banner, Botão de cada serviço, Campos do formulário).
  Mantém o seu código e a sua janela.

Um bloco novo declara os globais em uma linha e escreve só o que é dele.

### Regras que não mudam

- **Conteúdo salvo intacto.** Nenhum campo é renomeado. Quando um bloco guarda um global com outro nome, o
  registro aponta para ele. Ex.: o Subtítulo do Sobre fica em `about.text`.
- **CSS personalizado intacto.** As classes antigas (ex.: `.home-services__title`) continuam no HTML, ao lado da
  classe global nova. O CSS já salvo pelo usuário continua funcionando.
- **Visual intacto.** Cada fase é conferida comparando o HTML de todas as páginas antes e depois.
- **Uma fase por vez,** com aprovação do usuário antes da próxima.

## 2. Os elementos globais hoje

| Global | Servidor | Editor | Observação |
|---|---|---|---|
| Container | `ContainerElement` | `ContainerPanels.jsx`, `containerWindow` em `panels/index.js` | Dois modos: **área** (Banner, Sobre, Topo da página, Footer) e **linha** acima/abaixo do conteúdo (demais) |
| Título | `BlockText` (quase todos); variáveis próprias no Banner e no Sobre | `textElement.js` (`titleComponent`) | h1 no Banner e no Topo da página (sempre visível); h2 nos demais (`titleVisible`) |
| Subtítulo | `BlockText`; validação repetida em cada schema | `textElement.js` (`subtitleComponent`) | Campo `subtitle` + `subtitleVisible`. Exceções: Sobre e Footer usam `text` + `textVisible` |
| Botão CTA | `BlockAddons::cta`; HTML próprio no Banner, no Sobre, em Projetos e no Footer | `ctaElement.js` | Campo `button` + `buttonStyle`. Exceções: `cta` + `ctaStyle` em Serviços em detalhe e Formulário |
| Imagem absoluta (antes "Imagem") | `BlockAddons::image`; HTML próprio no Banner e no Sobre | `floatImage.js` | Imagem solta, posicionada no bloco (fora do Container). Campos `image`, `imageVisible`, `imageMobile`, `imageScale/Aspect/Position(+Mobile)`, `imageAlt` |

### O que está espalhado hoje

1. **HTML de Título, Subtítulo e Botão escrito em 6 lugares,** com classes diferentes:
   - `templates/components/home.php`: 5 blocos, cada um com classes próprias (`home-services__title`,
     `home-about__text`...);
   - os `$head()` de `about.php` e `services.php`;
   - o cabeçalho do Formulário em `contact.php`;
   - o Topo da página, copiado nas 3 páginas;
   - `footer.php`.
2. **Validação de Título e Subtítulo repetida:**
   - em `HomeSchema` (uma vez por bloco);
   - em `PageSchemaTools::head()`;
   - no Topo da página (copiado nos 3 schemas);
   - em `FooterSchema`.
3. **A lista de Elementos de cada bloco é escrita à mão** em `panels/home/index.js`, `about/index.js`,
   `services/index.js`, `contact/index.js` e `footer.js`. O `blockAddons.js` acrescenta os globais por cima.
4. **O Topo da página (`hero`) é o mesmo bloco nas 3 páginas,** mas o HTML e a validação estão copiados 3 vezes.

## 3. Inventário bloco por bloco

Legenda:
- ✔ = já usa o componente global;
- ◐ = tem o elemento, mas com código próprio;
- — = não tem;
- **h1** = sempre visível.

### Home (`home`)

#### Banner (`banner`, `.site-banner`)
- **Globais:**
  - Container ✔ (área).
  - Título ◐ **h1**: variáveis `--banner-title*`.
  - Subtítulo ◐: `subtitleVisible`.
  - Botão CTA ◐: HTML próprio, `.site-banner__btn`.
  - Imagem ◐: HTML próprio, mesmos campos.
- **Únicos:** Slider Rotativo, Scroll Down, atalho para o Cookie Banner.
- **Fazer:**
  - Título, Subtítulo, Botão e Imagem passam a sair das funções globais.
  - Ficam as classes `site-banner__*` e o estilo próprio do Banner (largura do conteúdo, alinhamento vertical).
- **Risco:** alto. É o bloco com mais regras próprias e é a primeira coisa do site. Fica por último na Home.

#### Serviços (`services`, `.home-services`)
- **Globais:**
  - Container ✔ (linha).
  - Título ✔ (h2, `titleVisible`).
  - Subtítulo ✔.
  - Botão CTA ✔ (novo).
  - Imagem ✔ (nova).
- **Únicos:** Cards, Cards Parallax.
- **Fazer:** cabeçalho `home-services__head` → cabeçalho global, mantendo as classes antigas.
- **Risco:** baixo.

#### Sobre (`about`, `.home-about`) — modelo dos `.site-block`
- **Globais:**
  - Container ✔ (área).
  - Título ◐: `--about-title*`.
  - Subtítulo ◐: campo `text` / `textVisible`.
  - Botão CTA ◐: HTML próprio, `.home-about__btn`.
  - Imagem ◐: HTML próprio.
- **Únicos:** Números (`stats`).
- **Fazer:**
  - O registro mapeia Subtítulo → `text`.
  - Botão e Imagem passam a sair das funções globais.
  - As variáveis `--about-*` continuam.
- **Risco:** médio. É o modelo: qualquer diferença aparece nos outros.

#### Projetos (`projects`, `.home-projects`)
- **Globais:**
  - Container ✔ (linha).
  - Título ✔.
  - Subtítulo ✔.
  - Botão CTA ◐: HTML próprio no fim do bloco, `.home-projects__btn`. Já usa a janela do Botão CTA.
  - Imagem ✔.
- **Únicos:** Projetos (lista).
- **Fazer:**
  - Botão → global, e **sobe para o cabeçalho** (depois do Subtítulo, arrastável para o Container), como nos outros
    blocos. Os campos continuam `projects.button` / `buttonStyle`. Decisão do usuário.
- **Risco:** baixo.

#### Depoimentos (`testimonials`, `.home-testimonials`)
- **Globais:**
  - Container ✔ (linha).
  - Título ✔.
  - Subtítulo ✔.
  - Botão CTA ✔.
  - Imagem ✔.
- **Únicos:** Depoimentos (lista), Estrelas.
- **Fazer:** cabeçalho → global.
- **Risco:** baixo.

### Topo da página (`hero`, `.site-banner-small`) — o mesmo em About, Services e Contact
- **Globais:**
  - Container ✔ (área).
  - Título ◐ **h1** (`BlockText::heroAttrs`).
  - Subtítulo ◐.
  - Botão CTA ✔.
  - Imagem ✔.
- **Únicos:** Navegação (Home › Página), SEO da página.
- **Fazer:**
  - Um template só (`templates/components/partials/hero.php`), usado pelas 3 páginas.
  - Uma validação só (`PageSchemaTools::hero()`).
  - Remove 3 cópias.
- **Risco:** médio. São 3 páginas de uma vez, mas o HTML é idêntico nas três.

### About (`about`)

#### Nossa história (`story`, `.page-story`)
- **Globais (depois do plano):**
  - Container ✔ (linha).
  - Título (h2, com liga/desliga).
  - Subtítulo = o atual "Texto" (parágrafos). Continua salvo em `story.text`; o registro mapeia Subtítulo → `text`
    e permite parágrafos. Ganha liga/desliga (hoje é fixo).
  - Botão CTA ✔.
  - Imagem absoluta = a foto atual (decisão do usuário).
- **Únicos:** Números, **Epígrafe** (a atual "Chamada", frase curta acima do título; só muda o nome no editor, o
  campo continua `story.eyebrow`).
- **Fazer:**
  - Renomear "Chamada" → "Epígrafe" no editor.
  - "Texto" → Subtítulo global (janela do Subtítulo, com parágrafos).
  - Foto → Imagem absoluta: o mesmo arquivo (`story.image`, preset `about-img` aceito, como no Sobre), o
    `imageAlt` e o liga/desliga. Sem posição salva, começa do lado onde está hoje (`imageSide` direita → x 78;
    esquerda → x 22), no meio da altura. O layout "foto ao lado" sai; o texto passa a ocupar a largura do bloco.
  - Conferir no editor se a foto não cobre o texto; se cobrir, ajustar tamanho/posição ou a Altura do bloco.
- **Risco:** médio. Única mudança visual prevista no plano (a foto deixa de ser coluna e vira imagem posicionada).

#### Missão, visão e valores (`values`), Como trabalhamos (`process`), Equipe (`team`) — `.page-*`
- **Globais:**
  - Container ✔ (linha).
  - Título ✔ (h2).
  - Subtítulo ✔.
  - Botão CTA ✔.
  - Imagem ✔.
- **Únicos:**
  - Valores: Cards.
  - Processo: Etapas.
  - Equipe: Pessoas.
- **Fazer:** `$head()` de `about.php` → cabeçalho global.
- **Risco:** baixo. São os blocos mais simples e o lugar certo para começar.

### Services (`services`)

#### Serviços em detalhe (`list`, `.page-services`)
- **Globais:**
  - Container ✔.
  - Título ✔.
  - Subtítulo ✔.
  - Botão CTA ✔ (campo `cta`).
  - Imagem ✔.
- **Únicos:** Serviços (lista), Botão de cada serviço (`button`).
- **Fazer:**
  - `$head()` → global.
  - O registro mapeia Botão CTA → `cta`.
- **Risco:** baixo.

#### Por que nos escolher (`why`), Áreas atendidas (`areas`), Perguntas frequentes (`faq`)
- **Globais:** todos ✔.
- **Únicos:**
  - Por que nos escolher: Cards.
  - Áreas atendidas: Cidades.
  - Perguntas frequentes: Perguntas.
- **Fazer:** `$head()` → global.
- **Risco:** baixo.

### Contact (`contact`)

#### Formulário de contato (`form`, `.page-contact`)
- **Globais:**
  - Container ✔.
  - Título ✔.
  - Subtítulo ✔.
  - Botão CTA ✔ (campo `cta`).
  - Imagem ✔.
- **Únicos:** Campos, Botão de envio, Informações de contato, Envio (destino e mensagens), Captcha.
- **Fazer:** cabeçalho escrito à mão → global.
- **Risco:** baixo. O formulário em si não muda.

### Footer (`footer`, `.site-footer`, bloco `contact`)
- **Entra no plano exatamente como um .site-block** (decisão do usuário).
- **Globais:**
  - Container ✔ (área).
  - Título ◐ (h2, `titleVisible`).
  - Subtítulo ◐: campo `text` / `textVisible` (o registro mapeia).
  - Botão CTA ◐: HTML próprio, `.site-footer__btn`.
  - Imagem absoluta: **nova** (começa desligada).
- **Únicos:** Contatos (telefone, e-mail, área, horário), redes, rodapé legal.
- **Fazer:**
  - Título, Subtítulo e Botão saem das funções globais; ganha a Imagem absoluta.
  - Janela do Footer no padrão dos .site-block: Elementos | Estilo (Imagem de fundo, Layout, CSS) | ⚙.
    Conferir na fase o que o Footer já tem de próprio (ele aparece em todas as páginas e guarda tudo em `footer.json`).
- **Risco:** médio. Aparece em todas as páginas.

### Fora do plano

- **Header (`.site-header`):** fica de fora (decisão do usuário). Tem sistema próprio (logo, menu, telefone, CTA do header).
- **Cookie Banner:** idem.

## 4. Fases

### Fase 0 — Foto do "antes" (sem mudar nada)
- Script de conferência (fora do projeto, na pasta temporária) que salva:
  - o HTML de `/`, `/about`, `/services` e `/contact`, no site e no editor;
  - a lista de Elementos e janelas de cada bloco, pelo bundle do `panels/index.js`, como no teste de hoje.
- Ao fim de cada fase, o mesmo script compara com o "antes". A única diferença permitida é classe nova acrescentada.

### Fase 1 — Registro de blocos (o visual não muda)
- **Novo `app/Content/BlockRegistry.php`.** Para cada componente e bloco:
  - os globais que o bloco tem;
  - os campos de cada global, quando fogem do padrão (`subtitle → text`, `button → cta`);
  - o tipo de título (`h1` ou `h2`);
  - o modo do Container (`área` ou `linha`);
  - a lista de únicos (só os nomes, para a lista de Elementos).
- **O registro vai para o editor** no mesmo pacote que já leva os `limits` (`PageController`).
- **No editor, um novo `panels/globals.js` gera a partir do registro:**
  - as linhas globais da lista de Elementos;
  - as janelas de Título, Subtítulo, Botão CTA e Imagem absoluta;
  - o arrastar para o Container;
  - o "voltar" das janelas.
- **Renomear** "Imagem" → "Imagem absoluta" em Elementos e no título da janela (o campo continua `image`).
- **Saem:** `ADDON_BLOCKS` de `blockAddons.js`, as linhas de Título e Subtítulo escritas à mão e os `headTexts()`.
- **Os únicos continuam** onde estão.
- **Conferência:** a lista de Elementos de cada bloco fica igual à de hoje, na mesma ordem.

### Fase 2 — Validação global no servidor (dados idênticos) — feita
> Feita em 2026-12-15: `App\Content\BlockGlobals`. Dados idênticos em 225 casos; as mensagens de título/subtítulo
> vazios foram padronizadas ("Escreva o título/subtítulo ou desligue-o em Elementos."). A Imagem do Banner e do
> Sobre continua validada no próprio bloco (preset e padrões próprios; pode entrar no global na Fase 5).

- `BlockGlobals::normalize()`, a evolução do `BlockAddons`, cuida de:
  - Título: texto, liga/desliga e obrigatório só quando ligado;
  - Subtítulo;
  - Botão CTA e Imagem absoluta;
  - `BlockText` (tamanho, espessura, largura, Mobile).
- Usa os campos do registro.
- **Saem:**
  - o pedaço repetido de `PageSchemaTools::head()`;
  - os trechos de título e subtítulo dos `normalize*` da Home;
  - as 3 cópias do Topo da página.
- **Conferência:** o `preview` de todo o conteúdo atual deve gerar dados iguais aos de antes (JSON comparado) e as
  mesmas mensagens de erro.

### Fase 3 — HTML global, bloco por bloco — feita
> Feita em 2026-12-15: `BlockGlobals::title/subtitle/cta/head`, Topo em `templates/components/blocks/page-hero.php`,
> botão de Projetos no cabeçalho, Nossa história (Texto → Subtítulo, foto → Imagem absoluta) e Footer com a Imagem
> absoluta. Falta conferir no navegador (ligar/desligar, arrastar). A Imagem do Banner e do Sobre segue própria.

- `BlockGlobals::head($comp, $block, $b, $editable)` gera Título + Subtítulo + Botão CTA com:
  - a classe global nova (`block-title`, `block-subtitle`, `block-cta`);
  - as classes antigas do bloco;
  - `data-cel` e as marcas do editor.
- Ordem, do mais simples ao mais delicado:
  1. Valores, Processo, Equipe (About). Lista, Por que, Áreas, FAQ (Services).
  2. Formulário (Contact).
  3. Serviços e Depoimentos (Home).
  4. Projetos (Home): o botão sobe para o cabeçalho.
  5. Topo da página: um template só para as 3 páginas.
  6. Sobre (Home).
  7. Nossa história (About): Texto → Subtítulo, foto → Imagem absoluta, Chamada → Epígrafe.
  8. Banner (Home).
  9. Footer: como um .site-block, com a Imagem absoluta.
- **Conferência por bloco:**
  - HTML comparado;
  - abrir a página no editor;
  - ligar e desligar cada global;
  - arrastar para o Container.

### Fase 4 — CSS global (opcional) — feita
> Feita em 2026-12-15: o comum de Título/Subtítulo/Botão em `:where(.block-title|.block-subtitle|.block-cta)`; cabeçalho
> de Serviços/Projetos/Depoimentos numa regra só. Estilos calculados conferidos no Chrome: visual igual.

- Regras comuns nas classes globais (ex.: espaço entre Título e Subtítulo).
- As regras próprias de cada bloco continuam nas classes antigas.
- Só entra se a Fase 3 mostrar regras repetidas que valha a pena juntar.

### Fase 5 — Limpeza e registro — feita (menos a publicação)
> Feita em 2026-12-15: saíram BlockText::normalize, BlockAddons::defaults, PageSchemaTools::paragraphs, os painéis
> AboutImagePanel/AboutImageStylePanel/BannerImageMobilePanel, textWindow, textComponent e imports sem uso. A imagem
> do Banner e do Sobre segue própria (preset/padrões diferentes): passar para a global é uma etapa à parte.

- Remover o código que ficou sem uso.
- Atualizar `docs/RESUMO-TECNICO-IA.md` §10 e este plano.
- Publicar a versão para Caseart e Advantage, só quando o usuário pedir.

## 5. Como fica um bloco novo depois do plano

```php
// 1) App\Content\BlockRegistry::BLOCKS (limites = chaves do LIMITS do schema)
'gallery' => [
    'container' => 'row',                                // ou 'area'
    'globals'   => self::HOME_TEXTS + ['button' => [], 'image' => []],
    'unique'    => ['gallery-photos'],
],
```

```php
// 2) normalize do bloco: só o que é único + uma linha para os globais
$out = ['background' => …, 'headAlign' => …, 'photos' => …];
BlockGlobals::normalize('home', 'gallery', $g, $out, $d, $L, $this->media, $errors);
```

```php
// 3) template: Título + Subtítulo + Botão CTA numa linha; a Imagem absoluta e as classes do bloco pelo BlockAddons
<section class="site-block home-gallery<?= BlockAddons::cls($g, $editable) ?>"<?= BlockAddons::labelledBy($g, 'gallery-title') ?>>
  <?= BlockAddons::image('gallery', $g, $editable) ?>
  <div class="home-gallery__head"><?= BlockGlobals::head('home', 'gallery', $g, $editable, ['title' => 'home-gallery__title']) ?></div>
  <ul class="home-gallery__grid">…</ul>
</section>
```

O editor monta sozinho as linhas globais da lista de Elementos, as janelas dos globais, o Container e o "voltar"
(frontend/editor/panels/globals.js, pelo registro em #ed-boot). Falta só a janela do bloco (`blockWindow`) e a do
elemento único "Fotos". O CSS comum de Título/Subtítulo/Botão já vem das classes globais (`.block-title` …).

## 6. Decisões do usuário (2026-12-15)

1. **Footer:** entra, exatamente como um .site-block. **Header:** fica de fora.
2. **Nossa história:** o "Texto" (parágrafos) vira o Subtítulo global.
3. **Epígrafe:** novo nome da "Chamada" da Nossa história (frase curta acima do título). Continua elemento único.
4. **Foto da Nossa história:** vira a Imagem absoluta global.
5. **Imagem:** fica global e passa a se chamar **Imagem absoluta**.
6. **Botão de Projetos:** sobe para o cabeçalho, como nos outros blocos.

## 7. Depois deste plano

- **Imagem relativa (feita em 2026-12-15):** elemento global de todo bloco do registro, no fluxo do texto (não
  sobrepõe), logo depois do Botão CTA, e pode ser arrastada para dentro do Container (membro `relImage`). Janela:
  Imagem (envio, texto alternativo, Tamanho e Aspecto, Desktop e Mobile), Posição (alinhamento Esquerda / Centro /
  Direita; Mobile próprio ou igual ao Desktop) e Estilo (arredondamento + CSS, escopo `relImage`). Começa desligada.
  Código: `BlockGlobals::relImageData()` / `relImage()` (chamada em `head()` e nos templates do Sobre, da Nossa
  história e do Footer), CSS `.block-rel-image` (home.css), editor `panels/home/relImage.js` + `globals.js`.
  Um bloco pode recusar com `'relImage' => false` nos globals do registro.
- **Epígrafe global (feita em 2026-12-15):** a antiga Epígrafe única da Nossa história virou elemento global de todo
  bloco, menos o Footer (o Header não tem registro). Frase curta acima do Título, liga/desliga em Elementos
  (`eyebrowVisible`; sem o campo salvo, ligada se já houver texto) e pode ir para o Container (membro `eyebrow`).
  Janela própria: Epígrafe (texto, Espessura e Tamanho, Desktop e Mobile, sem Largura) | Cores | Estilo (CSS, escopo
  `eyebrow`). Visual padrão = `.page-eyebrow` (14 px, 700). Código: `BlockGlobals::eyebrowData()` / `eyebrow()` (primeira
  no `head()`), `eyebrowComponent` (textElement.js) e `globals.js`. `'eyebrow' => false` tira de um bloco.
- **Container › Modelos (feito em 2026-12-15):** aba Modelos (à direita de Estilo) com 4 layouts usando a Imagem
  relativa: Texto | Imagem, Imagem | Texto, Imagem em cima, Texto em cima. Escolher um liga e coloca no Container os
  elementos do modelo; `blocks.container.<bloco>.model` guarda a escolha. Celular: uma coluna, na ordem do modelo.
