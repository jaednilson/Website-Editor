# Resumo técnico do projeto (para IAs que vão trabalhar aqui)

> Leia inteiro antes de mexer no código. Atualizado em 2026-12-09.
> O usuário escreve em **português (PT-BR)**; responda e escreva textos da interface em PT-BR.

## 1. O que é

Site institucional + **editor visual no próprio site** (estilo Wix). Usado como base para criar
sites de clientes (o primeiro foi advcgroup.com; o atual é a Caseart).

- **Visitante:** recebe HTML pronto do PHP, CSS crítico inline, **zero JS de framework**.
- **Usuário logado (master/editor):** o mesmo HTML + o app React do editor por cima, que edita
  textos, cores, imagens, modelos e CSS, com prévia ao vivo, e salva em JSON.

## 2. Stack e ambiente

| Parte | Tecnologia |
|---|---|
| Servidor | PHP 8 puro (sem framework), `public/index.php` = roteador |
| Editor | React 19 + Vite 8 (sem TypeScript, sem biblioteca de UI) |
| CSS | CSS puro com variáveis (`frontend/site/tokens.css`), sem Tailwind/SASS |
| Dados | Arquivos JSON em `storage/` (sem banco de dados) |
| Hospedagem | cPanel (deploy pelo próprio editor, via API do cPanel) |

Máquina do usuário: **Windows**, PHP em `C:/php/php.exe`, Node 20. **Não há Python.**

```bash
npm run dev     # vite build --watch + PHP embutido em http://127.0.0.1:8000 (scripts/dev.mjs)
npm run build   # compila uma vez
```

- O `npm run dev` **não usa o servidor do Vite**: recompila arquivos em `public/build/` (com hash e
  `manifest.json`), e o PHP lê o manifest (`app/Core/Assets.php`).
- Conferir se compila sem atrapalhar o `npm run dev` do usuário:
  `node node_modules/vite/bin/vite.js build --bypass-lock --emptyOutDir --outDir <pasta temporária>`
- Conferir sintaxe PHP: `C:/php/php.exe -l arquivo.php`.
- No Bash do Windows, `node -e`/heredocs costumam **perder barras invertidas** (`\s`, `\\`) e
  template literals. Para editar código, prefira a ferramenta de edição de arquivo.

## 3. Pastas

| Pasta | O que tem |
|---|---|
| `public/` | Raiz web: `index.php` (rotas), `router.php` (só dev), `build/` (Vite), `uploads/` |
| `app/Core` | Router, Http, Session, Auth, Csrf, JsonStore, Assets, View, RateLimiter |
| `app/Content` | **Schemas** de cada componente (defaults, normalize, LIMITS) + helpers (BannerSlider, SocialIcons, SvgPathBox, CssSanitizer…) |
| `app/Controllers` | Páginas, login, API do editor, deploy, e-mail, usuários, captcha, briefing, CSS do Inspector |
| `app/Media` | Upload e presets de imagem (WebP, larguras): `ImagePresets.php` |
| `app/Deploy` | Envio para o cPanel (`Deployer.php`) |
| `app/Dev` | Ferramentas **só do computador local** (popup de CSS, desfazer/refazer, git) |
| `templates/` | Templates PHP: **fonte única do HTML** (site e editor usam o mesmo) |
| `frontend/site` | CSS do site: `tokens.css`, `base.css`, `components/*.css` → vira `site.css` inline |
| `frontend/editor` | App React do editor |
| `frontend/briefing` | Questionário de briefing (gera prompt para IA escrever os textos) |
| `storage/` | `content/*.json` (conteúdo), `media`, `revisions`, `users.json`, `sessions`, `css-backups`… |
| `bio_pageweb/` | Briefings dos clientes em Markdown (fonte dos textos) |

## 4. Modelo de conteúdo

Componentes (um JSON cada em `storage/content/`): `header`, `footer`, `site`, `cookies` (globais) e
`home`, `about`, `services`, `contact` (páginas).

Cada componente tem um **Schema PHP** em `app/Content/<Nome>Schema.php`:
- `defaults()` — valores padrão; `normalize($data)` — limpa/valida tudo que chega do editor;
- `LIMITS` (ou `editorLimits()`) — limites e opções enviados ao editor (máximos, listas de modelos…).
- `ContentService` lê/grava, guarda revisões (30) e gera a prévia.

**Regra:** todo campo novo precisa existir no schema (default + normalize + limite), senão o servidor descarta.

## 5. Fluxo do editor

1. `PageController` renderiza a página; com usuário logado, injeta o app (`frontend/editor/main.jsx`)
   e um JSON de boot (conteúdo, limites, imagens, `cssEdit` etc.).
2. `useEditing.js` liga o modo edição ao HTML real: elementos marcados com
   `data-ed-component`, `data-ed-type="<tipo>"` (área clicável) e `data-ed-text="<caminho>"` (texto editável na página).
3. Clicar numa área abre a **janela de edição** (`.window_edit`) registrada em
   `frontend/editor/panels/index.js`: `PANELS[componente][tipo]`.
4. Cada alteração vai para o **rascunho** (`state.js`, reducer); o editor pede ao PHP a prévia
   (`/api/content/preview`) e troca o HTML do componente. **A prévia é sempre o PHP de verdade.**
5. Salvar → `/api/content/save` (normalize + revisão). Toda chamada de API usa token CSRF.

### Convenções das janelas de edição
- Aplique os componentes de `docs/doc_estilos.md` apenas nos caminhos indicados pelo usuário.
  A estrutura `.edweb_css` está habilitada em **Banner → Estilo → CSS** (bloco inteiro) e
  **Banner → Slider rotativo → CSS** (aba ao lado de Media). O slider salva em `banner.css.slider`
  e aplica o CSS em `.site-banner .site-banner__slider`.
- O padrão de prévia e botão de envio está em `docs/doc_estilos.md`. A aba de mídia do slider usa
  `PreviewPadrao` e `PreviewUploadButton` de `frontend/editor/ui/PreviewPadrao.jsx`.
- `.window_edit__head`: título + trilha de navegação (pai › filho).
- `.abas_mae`: abas principais; **"Estilo" é sempre a última**. `.abas_filhos`: sub-abas.
- Elementos com várias aparências têm aba **"Modelos"** (ex.: cards de serviço 5 modelos, Cards Parallax 8).
- Elementos podem ser ligados/desligados na aba "Elementos" (`path` booleano no schema).
- Desktop e Mobile podem ter valores próprios (o editor mostra os do dispositivo selecionado).

### Como criar uma área editável nova
1. Marque o HTML no template (`data-ed-type` / `data-ed-text`).
2. Campos no schema PHP (default, normalize, LIMITS).
3. Painel em `frontend/editor/panels/...` e registro em `panels/index.js` (ou no `index.js` da página).
4. CSS em `frontend/site/components/*.css`.

## 6. Ferramentas de desenvolvimento (só no computador local)

Ativas apenas com `APP_ENV=development` **e** acesso pela própria máquina (`App::isLocalDev()`);
no site publicado as rotas respondem 404. Todas exigem login + CSRF.

- **Inspector Classes** (`.inspector_classes`, canto inferior esquerdo): botão direito em qualquer
  lugar mostra 3 classes (pai › própria › filho); clicar copia; Ctrl+C copia a própria.
  Pula classes genéricas (`container`, `btn`, `is-*`…: `frontend/editor/lib/mainClass.js`);
  clique no vazio de um `.container` vale o pai.
- **Popup de CSS** (`.ed-css-popup`, duplo clique com o botão direito): mostra as regras do elemento
  nos CSS de origem (`frontend/site/**`, `frontend/editor/*.css`), edita **ao vivo** (CSSOM), OK grava
  no arquivo (`app/Dev/CssSource.php`). Autocomplete estilo VS Code; clique num número seleciona-o;
  Shift+↑/↓ = ±10, Ctrl+↑/↓ = ±100 (sem unidade → `px`, exceto propriedades sem unidade).
- **Desfazer / Refazer** de gravações de CSS: histórico em disco (`storage/css-backups/history.json`
  e `redo.json`), vale em outro dia; sem confirmação; antes de mexer, o estado atual vira `.bak`.
  A bolinha do Refazer **descarta** o que estava para refazer. Depois de desfazer, o CSS é trocado
  sem recarregar a página (`frontend/editor/lib/cssReload.js`).
- **Commit**: popup com comentário obrigatório → `git add -A`, `git commit` e (opcional) `git push`.
  Um commit zera o Desfazer/Refazer.

## 7. Deploy (botão "Subir projeto" no editor)

- Sempre envia o **código** (app, templates, bin, public com build).
- **Conteúdo** (textos/imagens em `storage/content`, media, uploads) só no primeiro envio ou com a
  caixa "Substituir também o conteúdo" — para não apagar o que o cliente editou no servidor.
- **Nunca** envia usuários, sessões, revisões, `node_modules`, `frontend/`.
- Faz backup da pasta no servidor antes (mantém 5).

## 8. Regras e decisões já combinadas com o usuário

- **Não modificar "Caseart Documents"** (pasta de referência fora do projeto); a chave universal
  Caseart que o site lê vem de lá.
- Ao escrever conteúdo de cliente nos JSON: **mudar só texto**, sem mexer em estilo/estrutura.
- **Largura máxima do conteúdo: 1200px** por padrão, ajustável em Configurações → Layout.
  A classe `.container` centraliza o conteúdo usando `--container` e preserva as margens laterais
  (`--gutter`) em telas menores. Os fundos podem ocupar toda a largura do bloco.
- Elementos soltos por cima (ex.: `.site-banner__down`) **não podem influenciar a posição** de outras tags.
- Não copiar código de terceiros (ex.: CodePen): ver o conceito e reescrever.
- Visitante sem JS de framework; desempenho (PageSpeed) importa: CSS inline, imagens WebP com
  `width`/`height`, cache por hash.
- Acessibilidade: botões reais, `aria-*`, foco visível, `prefers-reduced-motion`.
- Comentários no código em **português**, explicando o porquê.

## 9. Como trabalhar com o usuário

- O projeto é trabalhado por duas IAs: **Claude** (Claude Code) e **Codex**. Este resumo é o contexto
  compartilhado: leia antes de começar e registre aqui (seção 10) toda alteração importante ou decisão
  técnica duradoura que a outra IA precise conhecer. Detalhes pequenos não precisam entrar.
- Arquivos podem ter sido mudados pela outra IA desde a sua última leitura: releia antes de editar e
  não desfaça mudanças alheias sem perguntar.
- Pedidos chegam curtos, em listas com "- "; faça exatamente o pedido, sem extras não pedidos
  (se fizer algo além, diga).
- Depois de mudar: rode o build de conferência (e `php -l` no PHP) e diga com honestidade o que
  **não** foi testado no navegador.
- Respostas curtas em PT-BR: o que mudou, onde (arquivo), e qualquer decisão em aberto.
- Commit/push só quando o usuário pedir.

## 10. Registro de alterações importantes

Mais novo em cima. Formato: `AAAA-MM-DD · IA · o que mudou (arquivos principais)`.

- 2026-12-12 · Claude · Container › Alinhamento de Texto independente no Mobile: campo `alignMobile` (null = segue o Desktop) em `ContainerElement::normalize`; classe `container-element--m-{left|center|right}` + CSS no padrão `:root[data-ed-device="mobile"]` / media query; no painel Mobile o `.edweb_botoes_segmentados` grava `alignMobile` e mostra `.edweb_hint` (ContainerElement.php, home.css, ContainerPanels.jsx).
- 2026-12-12 · Claude · Banner › Container › Posição: a dica entrou no `.edweb_preview_position` como `.edweb_hint` (PosicaoTexto ganhou `hint`); Alinhamento de Texto virou `.edweb_botoes_segmentados > .edweb_rotulo + .edweb_segmented > .edweb_segmented_btn` (vale onde o TextAlign aparece: Desktop, Mobile e Containers com alinhamento) (ContainerPanels.jsx, PosicaoTexto.jsx).
- 2026-12-12 · Claude · Banner › Container › Posição (Desktop): os 9 pontos (3 × 3) viraram a grade 5 × 3 do `.edweb_preview_position` (como a Imagem do Banner). Colunas x 0/25/50/75/100 (pontas encostam; meio `ax: center`, proporcional na área), linhas topo/meio/base; grava `{x, y, ax, ay}`. Posições antigas seguem marcadas pelo encaixe efetivo (igual a `ContainerElement::anchors`). Mobile e o Container do Sobre sem mudança (ContainerPanels.jsx).
- 2026-12-12 · Claude · **Bug corrigido**: selecionar o Container derrubava o editor (React #62, parecia "sair da edição"): o PosicaoTexto passou a usar o 3º item da posição como `style`, e os pontos do Container guardam ali um número (coordenada). Agora só usa `style` quando é objeto (PosicaoTexto.jsx).
- 2026-12-12 · Claude · Banner › Imagem do Banner › Posição (e Sobre › Imagem, mesmo componente): as 5 grades (1x1, 2x2, 4 x 4, 5 x 5, 10 x 10) saíram; no lugar, uma grade 5 × 3 no componente de posição em uso (PosicaoTexto) com raiz `.edweb_preview_position` (prévia 1200 × 675, bolinhas em medidas exatas). Cada ponto grava `{x, y, ax, ay}` (x 10/30/50/70/90, y 17/50/83; pontas encostam nas bordas, meio centralizado). Posição salva fora dos 15 pontos fica sem marcação até escolher. PosicaoTexto ganhou `component`, `points` e estilo por ponto. `BannerImagePositionPanel` continua só para o container (ImagePositionPanel em BannerImagePanel.jsx, floatImage.js, PosicaoTexto.jsx, editor.css).
- 2026-12-12 · Claude · Site (modo edição), Imagem do Banner/Sobre sem foto: a área do retângulo "falta imagem" usava tamanho fixo (Banner 1600 × 900, Sobre 1280 × 1280) e só o texto seguia o preset; agora a área usa o placeholder do preset (400 × 500 × Tamanho/Aspecto, ex.: 75% = 300 × 375) (home.php).
- 2026-12-12 · Claude · `.edweb_preview_image`: moldura 4:5 com a mesma altura dos previews `.edweb_preview_16x9` (150 px → 120 × 150); texto do placeholder no tamanho padrão. A referência continua 400 × 500 (editor.css, BannerImagePanel.jsx).
- 2026-12-12 · Claude · Banner › Imagem do Banner › Imagem (e Sobre › Imagem, mesmo painel) na ordem: novo `.edweb_preview_image` (moldura 4:5, referência 400 × 500; Original = foto inteira/contain; com Aspecto, recortada nele/cover via `data-fit` + `--ed-aspect`; sem foto, `.edweb_placeholder` "400 × 500"), `.edweb_meta`, `.edweb_buttons` (Enviar/Trocar + Remover), `.edweb_error`, `.edweb_recommend`, Texto alternativo (sem mudança), `.edweb_input_range` Tamanho (+ `.edweb_hint`), `.edweb_buttons` "Voltar para 100%" (só fora de 100%), `.edweb_botoes_segmentados` Aspecto. Presets `banner-image` e `block-image`: placeholder 1600 × 900 → 400 × 500 (o retângulo "falta imagem" no site também) e nova recomendação (referência 400 × 500; outras resoluções valem, até 1600 × 900). Os h3 "Personalizar tamanho" e "Aspecto" saíram (viraram os rótulos) (BannerImagePanel.jsx, ImagePresets.php, editor.css).
- 2026-12-12 · Claude · Banner e Sobre › Estilo › Imagem de fundo: a Película de cor só aparece quando há imagem de fundo (Desktop ou Mobile), como no Header (BannerBgPanels.jsx).
- 2026-12-12 · Claude · Header › Estilo › Cor de fundo passou para Estilo › Imagem de fundo, antes da Película de cor, que fica por último (`.edweb_cores_nohover`, Desktop e Mobile, + aviso do logotipo); o botão Estilo › Cor de fundo saiu; os erros da cor contam em Imagem de fundo (BackgroundPanel.jsx, header.js).
- 2026-12-12 · Claude · Header › Estilo › Imagem de fundo (Desktop e Mobile) na ordem: `.edweb_preview_header > .edweb_rotulo + .edweb_viewer > .edweb_viewer_wrap > .edweb_viewer_loaded | .edweb_placeholder > span` (faixa de 56 px, imagem com o foco ↑ ↓; sem imagem, cinza com a resolução; no Mobile sem imagem própria mostra a do Desktop + `.edweb_hint`), `.edweb_meta`, `.edweb_buttons`, `.edweb_error`, `.edweb_recommend`, Posicionamento da imagem (sem mudança) e `.edweb_input_range` (a dica entrou como `.edweb_hint`). O painel usa `useImageUpload` direto (sem `ImageUpload`); `.ed-bg-preview` ficou sem uso (BackgroundPanel.jsx, editor.css).
- 2026-12-12 · Claude · Banner › Slider rotativo › Media › Slide: nova **Película de cor (Desktop e Mobile)** por slide (última opção da aba, `.edweb_input_range > .edweb_rotulo + .edweb_range + .edweb_hint`). Campo `slides[i].overlay` (0–100, um valor para os dois dispositivos; `null` = segue `banner.background.overlay`, que era o que todos os slides usavam). Site: `--slider-overlay` no style do slide; CSS `opacity: var(--slider-overlay, var(--banner-overlay, .55))`; o filtro das variáveis do slide passou a descartar só `''` (0% vale) (BannerSlider.php, banner-slider.php, home.css, BannerSliderPanel.jsx).
- 2026-12-12 · Claude · Banner › Slider rotativo › Media › Slide na mesma árvore do Estilo › Imagem de fundo: `.edweb_preview_16x9` (rótulo + viewer; sem `.edweb_preview`/`.ed-row`), `.edweb_meta`, `.edweb_buttons > .edweb_btn(.edweb_icon + .edweb_texto)` [Enviar imagem ou vídeo] + `.edweb_btn > .edweb_texto` [Remover/Usar a do Desktop], `.edweb_error`, `.edweb_recommend > .edweb_recommend_strong`, `.edweb_cores_nohover` "Cor de Fundo". O slide não tem Película de cor (sem `.edweb_input_range`) (BannerSliderPanel.jsx).
- 2026-12-12 · Claude · Estilo › Imagem de fundo (Banner e Sobre) › Película de cor em `.edweb_input_range > .edweb_rotulo + .edweb_range + .edweb_hint` (a dica que ficava solta abaixo entrou no componente) (BannerBgPanels.jsx).
- 2026-12-12 · Claude · Estilo › Imagem de fundo (Banner e Sobre) › Cor de fundo agora no componente `.edweb_cores_nohover` (rótulo "Cor de Fundo"; `.edweb_cores_wrap` com grupos de amostras + seletor/input; `.edweb_error`; a dica vira `.edweb_hint`), igual ao header. Película de cor sem mudança (BannerBgPanels.jsx).
- 2026-12-12 · Claude · Estilo › Imagem de fundo **Desktop** (Banner e Sobre) na árvore edweb_ completa: `.edweb_preview_16x9 > .edweb_rotulo + .edweb_viewer > .edweb_viewer_wrap > .edweb_placeholder > span` (sem imagem: cinza com a resolução; com imagem: `.edweb_viewer_loaded`), depois `.edweb_meta` (se houver imagem), `.edweb_buttons > .edweb_btn(.edweb_icon + .edweb_texto)` [Enviar/Trocar] + `.edweb_btn > .edweb_texto` [Remover], `.edweb_error` (se houver) e `.edweb_recommend > .edweb_recommend_strong`. O Desktop usa `useImageUpload` direto; o Mobile continua no `ImageUpload`. O Slider › Imagem ou capa do vídeo voltou ao `.edweb_placeholder` (mesma regra) (BannerBgPanels.jsx, BannerSliderPanel.jsx, editor.css).
- 2026-12-12 · Claude · **Regra de prévias (usuário)**: `.edweb_preview_header` (fundo do header), `.edweb_preview_16x9` (fundo de blocos e slider), `.edweb_preview_logo` (logo), `.edweb_preview_position` (posicionar elementos); estrutura básica `.edweb_preview_* > .edweb_rotulo + .edweb_viewer > .edweb_viewer_wrap > .edweb_viewer_loaded`; o que for criado a mais leva o prefixo `placeholder_`. Aplicada primeiro em Estilo › Imagem de fundo **Desktop** (Banner e Sobre): o painel desenha a prévia `.edweb_preview_16x9` (rótulo "Imagem de fundo Desktop" no lugar do h3; foco por `--ed-image-focus` no wrap; sem imagem, o próprio `.edweb_viewer_loaded` é o cinza com a resolução recomendada escrita no meio — também no Slider › Imagem ou capa do vídeo); `ImageUpload` ganhou `preview={false}` (só os detalhes); a `.ed-banner-preview--16x9` saiu. O Mobile continua como antes (BannerBgPanels.jsx, ImageUpload.jsx, editor.css).
- 2026-12-12 · Claude · Estilo › Imagem de fundo › **Desktop** (Banner e Sobre, mesmo componente): prévia em moldura 16:9 (1600 × 900) cinza #b3b3b3, como as do Slider; a imagem cobre a moldura com o foco escolhido; sem imagem, só o cinza (sem texto). Classe `.ed-banner-preview--16x9` (só Desktop; o Mobile continua em retrato) (BannerBgPanels.jsx, editor.css).
- 2026-12-12 · Claude · Banner › Slider rotativo › Media › Slide › Imagem ou capa do vídeo: prévia em moldura 16:9 (1600 × 900) cinza #b3b3b3, do tamanho das prévias de Posição; a imagem cobre a moldura (object-fit: cover); sem imagem, só o cinza (o placeholder com a resolução fica escondido; a Resolução ideal continua embaixo). Classe `.edweb_preview_16x9` no PreviewPadrao (BannerSliderPanel.jsx, editor.css).
- 2026-12-12 · Claude · Banner › Slider rotativo › Navegação › Controles: a prévia "Posição e preview de controles" passou de 765×578 para 1600×900 (16:9) com bolinhas em medidas exatas: prop nova `exactPoints` do PosicaoTexto (`data-points="exact"`: Ø 100 a 80 das bordas, centro no meio, em %, sem a grade 3×3); também em Media › Textos › Posição do texto (SliderNavPanel.jsx, PosicaoTexto.jsx, editor.css).
- 2026-12-12 · Claude · Estilo › **Cor de fundo entrou em Imagem de fundo** (Banner e Sobre — componente Estilo de bloco): a aba filha "Cor de fundo" saiu; a Cor de fundo e a Película de cor aparecem embaixo da imagem (e do Posicionamento, que continua — o usuário vai rever depois), valendo para Desktop e Mobile. `BannerBgImagePanel` renderiza o `BannerBgColorPanel` no fim; a aba image ganhou `errorPrefixes` da cor e da película (BannerBgPanels.jsx, blockStyle.js, home/index.js).
- 2026-12-12 · Claude · **Banner › Slider rotativo › Media com versão Mobile**: cada slide guarda em `mobile` só o que o celular muda — exibir (`visible`), imagem/vídeo, cor de fundo, posição, alinhamento, cores do Título/Subtítulo/Texto e do texto do botão; textos, links, cores de fundo do botão e ordem valem para os dois. PHP: `BannerSlider::slideMobile()` (normalize; cor vazia = segue o Desktop), `slideForMobile()`, `visibleSlides()` (ligado no Desktop e/ou Mobile), `firstSlides()` (preload do 1º slide de cada dispositivo no PageController). Template: `data-slide`, `data-slide-device` (slide e bolinha só de um dispositivo), mídia: igual = uma; só imagens = `<picture>` com `<source>` do celular; com vídeo = camadas `.banner-slider__media[data-media-device]`; `data-position-mobile`/`data-align-mobile`; cores do Mobile num `<style>` do slider (variáveis com !important, só o que mudou). Script: `pickSlides()` escolhe os slides do dispositivo (data-ed-device no editor, senão a largura 767.98px), bolinhas pela ordem completa, `data-single` esconde setas/bolinhas com 1 slide, vídeo/imagem da camada visível. CSS no fim de home.css. Editor: `slideFor()` (efetivo) no BannerSliderPanel (Mobile grava em `<slide>.mobile.*`, "Mesma do Desktop", "Usar a imagem/vídeo do Desktop"); deviceSync: par object por slide (`SLIDE_RE`), Reset limpa o `mobile` de cada slide, `deleteIn` também em listas; aba Media com `errorPrefixesByDevice` (BannerSlider.php, PageController.php, banner-slider.php, scripts/banner-slider.php, home.css, BannerSliderPanel.jsx, deviceSync.js, home/index.js).
- 2026-12-12 · Claude · Banner › Slider rotativo › Media (ajuste): slide em edição → o `.ed-elements__item` vai para dentro do `.abas_filhos` (Slide | Textos), que fica fixo no topo sem se mover (`.abas_filhos--fixa`, sticky top 0, na largura toda da janela; o padding de cima do `.window_edit__body` e do `.ed-card-item__body--fixa` sai). `Abas` ganhou a prop `lead` (conteúdo antes das abas; teclas fora dos `role="tab"` não trocam de aba; a classe das abas usa só a classe principal do className, `abas_filhos__tab`). "Remover slide" agora usa o popup novo `ui/ConfirmDialog.jsx`, no padrão visual do popup do Deploy (`.ed-uploading--confirm`: Cancelar + Remover slide em vermelho; Esc/clique fora cancelam), no lugar do window.confirm (BannerSliderPanel.jsx, WindowEdit.jsx, ConfirmDialog.jsx, editor.css).
- 2026-12-12 · Claude · Banner › Slider rotativo › Media: sem o botão Editar; clicar no `.ed-elements__item` abre o slide e clicar de novo recolhe (a alça ⠿ e a chave não abrem; teclado: Enter/Espaço no nome, `role="button"` + `aria-expanded`). Com um slide aberto, somem a dica "Arraste os slides…", o "Adicionar slide" e os outros slides (`li hidden`). "Remover slide" pede confirmação (window.confirm). Slide em edição: o item (`.is-open`) fica fixo no topo da janela (`position: sticky; top: 0`: parado onde está, sem se mover ao rolar). Classe `.ed-elements__item--open-toggle` (cursor de clique) (BannerSliderPanel.jsx, editor.css).
- 2026-12-12 · Claude · `.cssview`: ícone **Árvore** ao lado do cadeado (`.ed-css-popup__tree`, ícone `tree`). Clique: a árvore de classes da tag selecionada (e das de dentro) aparece no `.ed-css-popup__field` (somente leitura, sem o cinza do bloqueado) e já vai para a área de transferência; clicar de novo volta ao CSS; com a árvore aberta, escolher outra tag mostra a árvore dela. Formato: recuo de 4 espaços, a classe principal de cada tag (a primeira, sem `--` e `is-`), sem classe = nome da tag; textos e conteúdo de `<svg>` ficam de fora (`classTree()` em CssRulePopup.jsx; Icon.jsx, editor.css).
- 2026-12-12 · Claude · **`.edweb_tipografia` passou a se chamar `.edweb_texto_input`** (pedido do usuário: o projeto todo; ver docs/doc_biblioteca_estilos "Input de texto"). Só o nome: classes, modificadores (`--invalid`, `--cor-invalid`) e todos os seletores do editor.css trocados 1:1, regras iguais (amostras de cores, contador na linha do rótulo, borda de erro). Vale para todo uso: slider (Título, Subtítulo, Texto, Texto/Link do botão, Link), Logo (TipografiaCampos). O componente React continua `TipografiaCampos`. Entradas antigas deste registro citam o nome antigo; backups em storage/css-backups não foram alterados (editor.css, BannerSliderPanel.jsx, TextPanel.jsx, ColorField.jsx, Field.jsx, TipografiaCampos.jsx, doc_estilos.md).
- 2026-12-12 · Claude · Banner › Slider rotativo › Textos: Título, Subtítulo e Texto do slide sem a div `.ed-slide-field` — agora `.ed-slide-texts > .edweb_tipografia` direto, como o Texto do botão (que já estava assim). Só estrutura; classes e visual iguais (BannerSliderPanel.jsx).
- 2026-12-12 · Claude · **Versão Mobile dos componentes Título / Subtítulo / Texto** (Banner › Título e Subtítulo; Sobre › Título e Texto — mesmo componente, regra de 08/12): Largura, Espessura e Tamanho da fonte com Mobile; o **texto é o mesmo** nos dois (SEO). Campos `<field>SizeMobile`, `<field>WeightMobile`, `<field>WidthMobile` (null = segue o Desktop), normalizados em `HomeSchema::textElement()`. Tamanho do Mobile: vazio = automático (diminui sozinho, como antes); com valor = **exato** no celular. Site: `HomeSchema::textElementMobile()` gera `--<var>-m-size/-m-weight/-m-f` + classes `<cls>-m-size/-m-weight/-m-width` (só o que o Mobile mudou) em `home.php`; regras no fim de `home.css` (`:root[data-ed-device="mobile"]` e `@media (max-width:767.98px)`; no Banner valem também para o título/subtítulo do slider). Editor: `TextElementPanel` lê o efetivo e grava em `*Mobile` quando device = mobile; `errorPrefixesByDevice` na aba (seletor e Reset); deviceSync com pares `follow` (peso/largura) e o tipo novo `auto` (tamanho: no modo Desktop não congela o Mobile, porque o automático não é cópia do Desktop) (HomeSchema.php, home.php, home.css, textElement.js, TextElementPanel.jsx, deviceSync.js).
- 2026-12-12 · Claude · Header › Estilo › Cor de fundo: o Mobile usa o mesmo controle "Cor de Fundo" do Desktop (`ColorField component="edweb_cores_nohover"`), sem o `h3.ed-subtitle` "Cor de fundo Mobile" e sem a dica solta `ed-field__hint`; uma `.edweb_hint` própria para Desktop e outra para Mobile. Só visual: regras iguais (`background.colorMobile`, amostra "Mesma do Desktop", aviso da logo) (BackgroundPanel.jsx).
- 2026-12-12 · Claude · **Versão Mobile das Bordas do Menu** (Header › Menu › Estilo › Bordas): Borda (Normal), Cantos e Borda da Página Atual agora têm Mobile, no padrão de diferenças do Scrow Down: `navStyle.mobile` = `{radius?, normal:{border?}}` e `navCurrent.mobile` = `{width?, color?}` (só o que o Mobile mudou; o resto herda o Desktop). PHP: `HeaderSchema::navStyleMobile()` + normalize de `navCurrent.mobile`; `HeaderStyles::navMobile()` gera cantos/bordas/página atual do Mobile dentro de `@media (max-width:bp-0.02)`; `ButtonStyle::bordersCss()` (laço de bordas extraído para `borders()`; um lado com borda no Desktop e sem borda no Mobile volta a 0, com a compensação `--nav-cmp-*`). Borda do hover continua uma só. Editor: `ButtonStylePanel` prop `deviceBorders` (lê o efetivo e grava em `<path>.mobile` quando device = mobile), `CurrentPage` idem; deviceSync com pares object `navStyle`(campos `radius`, `normal.border`) e `navCurrent`; `fields` do deviceSync aceita sub-caminho; aba Bordas com `errorPrefixesByDevice` (seletor e Reset funcionam). Escolher um Modelo do menu substitui o `navStyle` inteiro e zera o Mobile das bordas (HeaderSchema.php, HeaderStyles.php, ButtonStyle.php, ButtonStylePanel.jsx, NavButtonsPanel.jsx, deviceSync.js, header.js, changeLabel.js).
- 2026-12-12 · Claude · **Seletor All | Desktop | Mobile + Reset** nas janelas de edição. Estado novo `deviceMode` (padrão `all`; All e Desktop mostram o Desktop na prévia/painéis via `device`). Regras em `lib/deviceSync.js`, aplicadas no `update` do reducer (um passo do Ctrl+Z; entram no Restaurar): **All** = o Mobile volta a seguir o Desktop (ou recebe o mesmo valor nos campos independentes); **Desktop** = só o Desktop muda e o Mobile que seguia o Desktop fica com o valor de antes (exceto imagens: o corte é por dispositivo, não dá para copiar); **Mobile** = como antes. Pares: header (colorMobile, posYMobile, heightMobile, logo.displayHeightMobile, imagens), objetos de diferenças (`banner.down.mobile`, `banner.slider.nav.mobile` só os campos de Controles, `colors.mobile`), fontes (`fonts.mobile.*` = 'desktop'), por nome (`*.desktop`↔`*.mobile`, `image/focus`↔`imageMobile/focusMobile`, `imageScale/imageAspect/imagePosition`↔`*Mobile`) e visibilidade dos Elementos (path/mobilePath). **Reset** (`device:reset`, com confirmação): o Mobile do elemento da janela aberta volta a ficar igual ao Desktop (escopo pelos `errorPrefixesByDevice`/abas Desktop da janela). Abas sem campo por dispositivo: All fixo (Desktop/Mobile desabilitados). Ícones `all` e `reset`; o recarregamento automático guarda o modo. Declarados: `background.posY(Mobile)` na Imagem de fundo do header e `errorPrefixesByDevice` em Navegação › Controles (deviceSync.js, state.js, WindowEdit.jsx, Inspector.jsx, EditorApp.jsx, Icon.jsx, editor.css, header.js, home/index.js).
- 2026-12-12 · Claude · Header › Menu › Bordas › Borda: título e chave "Mesma borda nos 4 lados" no padrão `.edweb_toggle_switch > .edweb_rotulo ("Borda") > .edweb_input_switch + .edweb_label`. `BorderEditor` ganhou a prop opcional `title` (sem ela, segue o Toggle antigo); só o Menu (`pair && coresHover`) usa — CTA e botões dos blocos sem mudança. Linhas de largura/estilo/cor iguais (BorderEditor.jsx, ButtonStylePanel.jsx).
- 2026-12-12 · Claude · Recarregamento automático volta onde estava: antes de recarregar, `saveResume` grava em sessionStorage (`ed-resume`, vale 2 min e só na mesma página; apagado ao ler) o modo, a janela (selected/tab/child), o dispositivo, a rolagem da página e o .cssview (posição da tag atual `cssLive.el` por índices dentro de .window_edit/#ed-root/body, cadeado, arquivo `data-file`, cursor, rolagem do texto e pesquisa). Ao carregar, o EditorApp restaura tudo (`takeResume`/`findLocated`) e reabre o .cssview com `resume` (cadeado aberto, mesmo cursor/rolagem, `initialQuery` no .htmlview). F5 normal não restaura (EditorApp.jsx, CssRulePopup.jsx, HtmlSourceButton.jsx, TemplateEditor.jsx).
- 2026-12-12 · Claude · Recarregar automático depois de salvar .jsx no .htmlview: antes de gravar, o .cssview guarda o build atual do editor (`/api/template/build` → arquivo do `frontend/editor/main.jsx` no manifest do Vite + mtime); depois, o EditorApp (`reloadWhenEditorBuilt`) consulta a cada 0,7 s até o npm run dev gerar o editor novo (arquivo diferente do script carregado ou manifest mais novo) e recarrega a página. Com alterações do editor não salvas, não recarrega (aviso para salvar); sem build novo em 40 s, aviso para olhar o terminal (CssInspectController.php, public/index.php, api.js, CssRulePopup.jsx, EditorApp.jsx).
- 2026-12-12 · Claude · Pesquisa no .htmlview (`.ed-html-search`: input + contador "2 de 5" + ↑/↓), nos dois modos, sem diferenciar maiúsculas, a cada letra. Árvore: só ficam as linhas que combinam (texto da tag com atributos, sem `data-ed-src`, ou o texto), a atual com `.is-search-active` no meio da janela. Edição: todos os resultados destacados por uma camada `.ed-html-edit__marks` atrás do textarea (mesma fonte/rolagem, texto invisível, `mark` / `mark.is-active`), o atual selecionado e no meio (vertical e horizontal) sem tirar o foco da pesquisa. Enter = próximo, Shift+Enter = anterior, Esc limpa a pesquisa (HtmlSourceButton.jsx, TemplateEditor.jsx, editor.css).
- 2026-12-12 · Claude · .htmlview editável também nos **.jsx do editor** (`frontend/editor/**.jsx`). Origem: plugin do Vite `editorSourceMarks` (scripts/jsx-source.mjs, parser `rolldown/utils`) põe `data-ed-src="frontend/editor/....jsx:linha"` em cada tag HTML minúscula dos .jsx; ligado só com `CASEART_SRC_MARKS=1`, que o `scripts/dev.mjs` passa ao `vite build --watch` no computador local (o Deployer tira essa variável do build: o editor publicado sai sem marcas). A tag do editor abre o .jsx na linha marcada; a árvore esconde `data-ed-src`. Salvar de .jsx confere a sintaxe com `node scripts/jsx-source.mjs <arquivo>` (erro = não grava, mostra a linha) e pede recarregar a página depois que o watch gerar o editor. Título do .htmlview em edição: "Arquivo de origem (edição)". É preciso reiniciar o `npm run dev` uma vez para as marcas entrarem (vite.config.js, scripts/dev.mjs, scripts/jsx-source.mjs, CssSource.php, Deployer.php, TemplateEditor.jsx, CssRulePopup.jsx, HtmlSourceButton.jsx).
- 2026-12-12 · Claude · .htmlview editável: correção — tag aberta pela prévia do celular (iframe .ed-phone) era tratada como do editor (instanceof Element é de outra janela); agora o teste é por nodeType e as marcas são buscadas no documento da própria tag. A mensagem de tag do editor diz qual tag foi (TemplateEditor.jsx, CssRulePopup.jsx).
- 2026-12-12 · Claude · .htmlview editável (só npm run dev local): com o cadeado do .cssview aberto, o .htmlview troca a árvore pelo **template PHP inteiro** de onde veio a tag (`TemplateEditor.jsx`, textarea com cursor livre; Tab = 2 espaços; Ctrl+S/Ctrl+Enter salvam) e acompanha o clique no site (troca de arquivo e põe o cursor na classe da tag). Origem: `View` (com `isLocalDev()`) envolve cada template em `<!--ed-src:templates/....php-->…<!--/ed-src-->` (não marca `.css` nem o documento com `<!DOCTYPE>`; fora de marca = `templates/layouts/base.php`; tag do editor/React = não editável); a árvore esconde essas marcas. Só `templates/**.php`. Botão do .cssview: com alteração (CSS ou template) vira **Salvar** verde, grava tudo num lote e fica aberto; sem alteração volta a **OK** (fecha). Servidor: `/api/template/read` e `/api/template/save` (CssInspectController) → `CssSource::readTemplate/saveTemplate`: confere o hash (arquivo mudou fora = não grava), roda `php -l` antes (erro = não grava e mostra a linha), mantém o fim de linha, guarda cópia e entra no Desfazer/Refazer (`resolveAny`). Depois de salvar, os componentes da página são renderizados de novo; templates fora de `templates/components/` pedem recarregar a página (View.php, App.php, CssSource.php, CssInspectController.php, public/index.php, api.js, EditorApp.jsx, CssRulePopup.jsx, HtmlSourceButton.jsx, TemplateEditor.jsx, editor.css).
- 2026-12-12 · Claude · Slider › Navegação › Controles por dispositivo (como o Scrow Down): todos os campos de Controles (`BannerSlider::NAV_DEVICE_FIELDS`) têm valor próprio no Mobile; `nav.mobile` guarda só o que o Mobile mudou e o resto herda o Desktop (`normalizeNav` + `navForMobile`). Transição e tempo continuam únicos (sempre em `banner.slider.nav`). No site, se Desktop ≠ Mobile, setas e bolinhas saem duas vezes com `data-nav-device` e o CSS mostra um conjunto (mesmas regras do Scrow Down: `data-ed-device` e max-width 767.98px); `--slider-arrow-size`/`--slider-bullet-size` saíram do `<banner-slider>` para cada seta/faixa de bolinhas; o script marca `aria-current` pelo `data-slider-go` (não pela ordem). Editor: `navSettings(draft, device)` e gravação por campo (`banner.slider.nav[.mobile].campo`) (BannerSlider.php, banner-slider.php, scripts/banner-slider.php, home.css, SliderNavPanel.jsx).
- 2026-12-12 · Claude · Slider › Navegação › Controles: animações separadas. "Animação das setas" (Normal | Hover) só com "Mostrar setas" ligado (junto de Modelo/Tamanho); nova "Animação das bolinhas" (Normal: Nenhuma/Flutuar/Quicar/Pulsar; Hover: Nenhuma/Quicar/Ampliar) só com "Mostrar bolinhas" ligado, após Tamanho das bolinhas. Normal anima só a bolinha do slide atual (recomeça a cada troca), Hover a bolinha sob o mouse; movimento na vertical (keyframes `bullet-float`/`bullet-bounce`, Pulsar/Ampliar reusam `arrow-pulse`). Novos `nav.bulletNormalAnimation`/`bulletHoverAnimation` (`BannerSlider::BULLET_ANIMATIONS`, limite `sliderBulletAnimations`), `data-bullet-normal/hover` em `.banner-slider__bullets` (BannerSlider.php, HomeSchema.php, banner-slider.php, home.css, SliderNavPanel.jsx).
- 2026-12-12 · Claude · Slider › Navegação › Controles: "Tamanho das bolinhas" (`.edweb_input_range > .edweb_rotulo + .edweb_range + .edweb_hint`) logo após "Exibição de controles", só com "Mostrar bolinhas" ligado; 10 a 50 px (padrão 10). Novo `nav.bulletSize` (`BannerSlider::BULLET_SIZE_MIN/MAX`, limites `sliderBulletSizeMin/Max`), `--slider-bullet-size` no `<banner-slider>`; no site a bolinha usa a variável e a área de toque cresce junto (bolinha + 14 px), mantendo o alinhamento com a margem do container (BannerSlider.php, HomeSchema.php, banner-slider.php, home.css, SliderNavPanel.jsx).
- 2026-12-12 · Claude · Slider › Navegação › Controles: com "Mostrar setas" ligado aparecem "Modelo das setas" e "Tamanho das setas" e o preview "Posição e preview de controles" mostra as setas (modelo Normal, anterior espelhada, só ilustrativas: `.edweb_posicao_overlay` aria-hidden e sem clique); desligado, os três somem. "Animação" continua sempre visível. `PosicaoTexto` ganhou a prop opcional `overlay` (SliderNavPanel.jsx, ui/PosicaoTexto.jsx, editor.css).
- 2026-12-12 · Claude · Slider › Navegação: "Animação" (Normal | Hover) também vai para "Controles", abaixo do Modelo das setas (SliderNavPanel.jsx).
- 2026-12-12 · Claude · `.edweb_toggle_switch`: título "Exibição de controles" alinhado à esquerda e switches alinhados embaixo; sem float (o float recuava o título): `.edweb_label` no fluxo com padding-left 46px e `.edweb_input_switch` em position absolute (top 30px / 60px, linhas de 20px) (editor.css).
- 2026-12-12 · Claude · Slider › Navegação: "Mostrar setas" e "Mostrar bolinhas" saem de "Setas e bolinhas" e vão para "Controles" (no fim) como `.edweb_toggle_switch > .edweb_rotulo ("Exibição de controles") > (.edweb_input_switch + .edweb_label) ×2` (input role="switch" + label for; CSS: switch em float, cada par na sua linha) (SliderNavPanel.jsx, editor.css).
- 2026-12-12 · Claude · Slider › Navegação: "Tamanho das setas" também vai para "Controles" (abaixo do Modelo) e a faixa passa a 50–150 px (`ARROW_SIZE_MIN/MAX`; padrão 32 → 50; valores salvos abaixo de 50 sobem para 50 no site; fallback CSS `--slider-arrow-size` 50px) (SliderNavPanel.jsx, BannerSlider.php, home.css).
- 2026-12-12 · Claude · Slider › Navegação: "Modelo das setas" (Normal | Hover) sai de "Setas e bolinhas" e vai para "Controles", abaixo de "Posição e preview de controles" (SliderNavPanel.jsx).
- 2026-12-12 · Claude · Slider › Navegação › Controles: bolinhas (`.banner-slider__bullets`) passam a usar a caixa do `.container` (max-width `--container` + 2×`--gutter`, centralizada, margem `--gutter` descontando os 7 px de sobra da área de toque de 24 px); inferior esquerdo/direito alinham com a margem dos textos do slide em vez dos 16 px fixos; a faixa tem `pointer-events: none` (só as bolinhas clicam) (home.css).
- 2026-12-11 · Claude · Slider › Transição dos slides com prévia imediata: ao escolher, o painel grava com `update(path, value, { rerender: false })` (novo 3º parâmetro do `updateIn`, EditorApp.jsx) e aplica `data-transition` direto no `.site-banner__slider` da página, chamando `show()` para uma troca na hora (a prévia do PHP recriaria o slider e voltaria ao 1º slide) (EditorApp.jsx, SliderNavPanel.jsx).
- 2026-12-11 · Claude · Slider rotativo › Navegação v4: select "Transição dos slides" com 23 tipos (`BannerSlider::TRANSITIONS`, `transition`, padrão "slide" = a original; `data-transition` no `<banner-slider>`). CSS: a entrada/saída da `.banner-slider__surface` vem de `--slider-in`/`--slider-out`/`--slider-time` por `[data-transition]`, keyframes `bs-*`; direção pelo `--dir` (1, ou -1 com `[data-back]`), que substituiu os keyframes `*-back`; "Revelar" põe o slide que sai por cima. Script: o `animationend` limpa `is-entering`/`is-leaving` por estado (não mais pelo nome da animação). Editor: `.edweb_transicao > .edweb_rotulo + .edweb_select` (BannerSlider.php, HomeSchema.php, banner-slider.php, scripts/banner-slider.php, home.css, SliderNavPanel.jsx, editor.css).
- 2026-12-11 · Claude · Slider rotativo › Navegação v3: "Animação" Normal | Hover das setas (as do Scrow Down na horizontal: Normal Nenhuma/Flutuar/Quicar/Pulsar, Hover Nenhuma/Avançar/Quicar/Ampliar/Inclinar; padrão Nenhuma/Nenhuma; `BannerSlider::ARROW_ANIMATIONS`, `normalAnimation`/`hoverAnimation`; no site `data-arrow-normal/hover` + keyframes `arrow-*` só sem reduzir movimento; a "anterior" anima espelhada) e "Tamanho das setas" (`size` 24–64 px, padrão 32; `--slider-arrow-size` no `<banner-slider>`, área de clique +16 px). A prévia do editor anima com as mesmas regras do site (`data-arrow-preview-hover`) (BannerSlider.php, HomeSchema.php, banner-slider.php, home.css, SliderNavPanel.jsx).
- 2026-12-11 · Claude · Slider rotativo › Navegação v2: modelo das setas por select Normal | Hover (igual ao Scrow Down; `hoverArrowModel`, '' = Mesmo do Normal; no site, 2 svgs `.banner-slider__arrow-icon--normal/--hover` trocados com `[data-arrow-swap]:is(:hover,:focus-visible)`), sem os cards; novo "Tempo de cada slide" (`interval` 2–15 s, padrão 3, um só para todos; `data-interval` no `<banner-slider>`; `.edweb_tempo > .edweb_rotulo + .edweb_range`). `EstadosSelect` virou componente compartilhado (ui/EstadosSelect.jsx), usado também no Scrow Down (BannerSlider.php, HomeSchema.php, banner-slider.php, scripts/banner-slider.php, home.css, SliderNavPanel.jsx, BannerDownPanels.jsx, editor.css).
- 2026-12-11 · Claude · Slider rotativo › Navegação: setas anterior/próximo (4 modelos: chevron, seta com haste, chevron no círculo, chevron no quadrado; a "anterior" é a "próximo" espelhada) e bolinhas, ligadas por padrão, cor automática (branca com sombra), só com 2+ slides. Dados `banner.slider.nav {arrows, bullets, arrowModel}` (`BannerSlider::NAV_DEFAULTS/ARROW_MODELS/normalizeNav`; limite `sliderArrowModels`). Site: botões `.banner-slider__arrow(--prev/--next)` e `.banner-slider__bullets > .banner-slider__bullet[aria-current]` dentro do `<banner-slider>`; o script conta só `.banner-slider__slide`, ganhou `show(index, back)` (seta anterior anima ao contrário via `[data-back]`, respeitando reduzir movimento) e a pausa passou de `:focus-within` para foco de teclado (`:focus-visible`), para o clique do mouse não travar a troca. Editor: `SliderNavPanel` (prévia `.edweb_preview_90px`, modelos `.edweb_modelos > .edweb_modelo`, toggles) no lugar da aba em branco (BannerSlider.php, HomeSchema.php, banner-slider.php, scripts/banner-slider.php, home.php, home.css, SliderNavPanel.jsx, panels/home/index.js, changeLabel.js, editor.css).
- 2026-12-11 · Claude · Scrow Down › Estilo › Icone SVG: classes edweb_ (mesmo funcionamento). Tudo dentro de `.edweb_preview_90px`: `.edweb_rotulo` + `.edweb_viewer > .edweb_viewer_wrap (superfície com a cor do Banner) > .edweb_viewer_loaded.site-banner__down > svg.site-banner__down-icon` + `.edweb_hint`; Modelo e Animação em `.edweb_estados_campo > .edweb_rotulo + .edweb_estados > .edweb_estado > .edweb_estado_label + .edweb_select`; Tamanho `.edweb_tamanho > .edweb_rotulo + .edweb_range`; `.edweb_hint`. `LivePreview` ganha `edweb` (a aba Cores segue com `.ed-down-preview`). CSS: novas classes nas regras das ed- equivalentes + ajustes da superfície/botão no viewer (BannerDownPanels.jsx, editor.css).
- 2026-12-11 · Claude · Slider rotativo: nova aba "Navegação" entre Media e CSS, em branco por enquanto (sub-aba com `EmptyPanel`, que não renderiza nada) (panels/home/index.js).
- 2026-12-11 · Claude · Header › Estilo › Cor de fundo (Desktop): sai o subtítulo "Cor de fundo Desktop"; campo vira `.edweb_cores_nohover` com rótulo "Cor de Fundo"; amostras = cores do logotipo + "Cores da marca" sempre (antes a marca só aparecia sem logo; vale também no Mobile, que segue no formato antigo) (BackgroundPanel.jsx).
- 2026-12-11 · Claude · Divisória vertical da paleta (`.edweb_cores_wrap::before` em `.edweb_cores_nohover`/`.edweb_tipografia`) começa abaixo da linha do "Automático" (top 40px quando há `.edweb_cores_amostras`), em vez de atravessá-la (editor.css).
- 2026-12-11 · Claude · Slider › Media › Cor de fundo (`.edweb_cores_nohover`) ganha o chip "Transparente" (PHP já aceitava; no site o slide mostra o fundo do Banner por trás); dica mantida (BannerSliderPanel.jsx).
- 2026-12-11 · Claude · Campos de CSS sem dica `.ed-recommend` ("Dica …"): `CssPanel` perde a prop `tip` e o Social perde a sua; a única orientação é o `.edweb_hint` (CssPanel.jsx, header.js).
- 2026-12-11 · Claude · TODOS os campos de CSS do editor viram `.edweb_css > .edweb_rotulo + .edweb_counter (mesma linha) + .edweb_input + .edweb_error + .edweb_hint`: `CssField` é sempre essa árvore; `CssPadrao` virou apelido dele (somem `.edweb_css_area`/`.edweb_css_hint` e o `.ed-field` em volta no Banner/Slider); sai a opção `edweb` (CssField.jsx, CssPanel.jsx, LogoStylePanel.jsx, header.js). Dica `.ed-recommend` do Social mantida.
- 2026-12-11 · Claude · Social › Ícones: nova ordem Cor do Ícone → Cor dos botões → Cor de Fundo ("Fundo Social" renomeado para "Cor de Fundo") (SocialPanels.jsx).
- 2026-12-11 · Claude · Social › Ícones: "Cor do Ícone" também vira `.edweb_cores_hover` (Normal | Hover; só o chip "Automático") (SocialPanels.jsx).
- 2026-12-11 · Claude · Social › Ícones: "Fundo Botões" passa a "Cor dos botões" em `.edweb_cores_hover` (Normal | Hover; chips "Automático" + "Transparente" nos dois, sem "Do modelo"/"Mesmo do Normal"; valores salvos iguais) (SocialPanels.jsx).
- 2026-12-11 · Claude · Social › Ícones › "Fundo Social" vira `.edweb_cores_nohover`; o chip "Do modelo" passa a se chamar "Automático" (mesmo valor ''), "Transparente" mantido (SocialPanels.jsx).
- 2026-12-11 · Claude · Menu › Estilo › CSS vira `.edweb_css` e perde a dica `.ed-recommend` ("& a { … }"); o placeholder com `& a` continua (header.js).
- 2026-12-11 · Claude · Header › Estilo › CSS (header inteiro) vira `.edweb_css` (mesma árvore do Logo › Estilo): `CssPanel` ganha `edweb`, ligado só em `cssTab('header', …)` (CssPanel.jsx, header.js).
- 2026-12-11 · Claude · Menu › Cor da fonte: a mensagem de contraste (`.edweb_hint--low`) sai de dentro do `.edweb_cores_estado` e vai para o `.edweb_cores_hover`, depois dos estados (largura toda), prefixada "Normal:" / "Hover:". `CoresHover` ganha `hints` (ButtonStylePanel.jsx, CoresHover.jsx).
- 2026-12-11 · Claude · Menu › Cores: nova ordem Cor da fonte → Cor de fundo (só com `coresHover`; CTA igual) (ButtonStylePanel.jsx).
- 2026-12-11 · Claude · Menu › Cores › Cor da fonte: `.edweb_status` no rótulo (vermelha se Normal ou Hover < 4,5:1, verde se os dois passam) e `.edweb_hint--low` dentro do `.edweb_cores_estado` que reprova; sai a linha "Contraste texto/fundo…" (só com `coresHover`; CTA igual). `CoresHover` ganha `labelBefore` e `hintTone` por estado (ButtonStylePanel.jsx, CoresHover.jsx).
- 2026-12-11 · Claude · Menu › Cores: "Cor da fonte" também vira `.edweb_cores_hover` (Normal | Hover, só o chip "Automático"); helper `coresHoverField` no ButtonStylePanel (só com `coresHover`; CTA sem mudança) (ButtonStylePanel.jsx).
- 2026-12-11 · Claude · Slider › Textos: "Cor de fundo do botão" passa a ter rótulo "Cor de fundo" e o chip "Transparente" em Normal e Hover (o PHP já aceitava `transparent`; com ele, a bolinha de contraste do Texto do botão não aparece) (BannerSliderPanel.jsx).
- 2026-12-11 · Claude · Menu › Cor de fundo: o chip passa a ser só "Automático" em Normal e Hover (sem "Padrão" nem "(cor da logo)") (ButtonStylePanel.jsx).
- 2026-12-11 · Claude · Menu › Estilo › Cores: "Cor de fundo" vira `.edweb_cores_hover` (Normal | Hover; chips Automático + Transparente por estado). `ButtonStylePanel` ganha `coresHover` (só o Menu usa; o CTA segue `.ed-field`/`.ed-color-pair`); `CoresHover` aceita `specials` por estado (ButtonStylePanel.jsx, NavButtonsPanel.jsx, CoresHover.jsx).
- 2026-12-11 · Claude · Slider › Textos: sai o `.ed-field` (role group "Botão") que envolvia Texto do botão / Link do Botão / `.edweb_cores_hover` / dica; viram irmãos dos outros campos (BannerSliderPanel.jsx).
- 2026-12-11 · Claude · Logo › Estilo › CSS (Desktop e Mobile) vira `.edweb_css > .edweb_rotulo + .edweb_counter (mesma linha) + .edweb_input + .edweb_error + .edweb_hint`: `CssField` ganha `edweb` (sem ele, segue `.ed-field`); CSS: grid de 2 colunas no `.edweb_css` (só o contador logo após o rótulo sobe; o CssPadrão do Banner/Slider não muda), fonte de código no `.edweb_css > .edweb_input` (CssField.jsx, LogoStylePanel.jsx, editor.css).
- 2026-12-11 · Claude · Logo image (desktop): nova ordem Logo atual → Texto alternativo (ou Texto do logotipo, sem logo) → Altura (LogoPanel.jsx).
- 2026-12-11 · Claude · Logo › Altura vira `.edweb_altura > .edweb_rotulo + .edweb_range`: `RangeField` aceita `classes {root,label,range}` (sem elas, segue `.ed-field`/`.ed-range` nos outros 21 painéis); CSS: `.edweb_altura` nas regras do `.ed-field` e `.edweb_range` na do `.ed-range` (Field.jsx, LogoPanel.jsx, editor.css).
- 2026-12-11 · Claude · Logo atual (Header › Logotipo › Desktop): raiz `.edweb_preview_90px`; botões `.edweb_buttons` > `.edweb_btn` (> `.edweb_icon` sem span em volta, `.edweb_texto`); `.edweb_meta` dentro da raiz. `PreviewPadrao` aceita `className`/`after` e `PreviewUploadButton` aceita `classes` (o Slider segue com `.edweb_preview`/`.edweb_upload_*`). CSS: nomes novos nas mesmas regras; `.edweb_upload_botoes` virou `.edweb_buttons` (só era usado no Logo). doc_estilos §2 ainda cita `.edweb_upload_botoes` (PreviewPadrao.jsx, LogoPanel.jsx, editor.css).
- 2026-12-11 · Claude · .cssview/.htmlview acompanham também o clique direito dentro do editor (`.window_edit`, barras…; antes todo o `#ed-root` era ignorado). No editor o clique esquerdo não atualiza (é para usar os campos); só as próprias janelas de inspeção ficam de fora (CssRulePopup.jsx).
- 2026-12-11 · Claude · Renomeadas só as classes principais: popup de CSS `.ed-css-popup` → **`.cssview`**; "HTML do documento" `.ed-html-dialog` → **`.htmlview`** (partes `__*` mantêm o nome antigo; chaves do localStorage iguais). `.ed-css-popup` segue como base do popup do Commit (`.ed-git-popup`), por isso as regras de base valem para `.cssview, .ed-css-popup`. Um clique com o botão direito no site (com o .cssview aberto) também atualiza: o .cssview mostra o CSS da tag e o .htmlview rola até ela; o esquerdo continua igual (editor.css, CssRulePopup.jsx, HtmlSourceButton.jsx, useEditing.js, MobilePreview.js).
- 2026-12-11 · Claude · Duplo clique com o botão direito abre o popup de CSS e, junto, o "HTML do documento" (`HtmlSourceButton autoOpen`) (HtmlSourceButton.jsx, CssRulePopup.jsx).
- 2026-12-11 · Claude · "HTML do documento" acompanha o popup de CSS: clique no site (ou busca de classe) seleciona a mesma tag na árvore, abre os pais recolhidos e rola até ela, sem reposicionar a janela; se a tag não está na árvore (página mudou), recarrega a árvore. Posição/tamanho agora só são calculados na abertura (HtmlSourceButton.jsx).
- 2026-12-11 · Claude · "HTML do documento" só fecha com Esc, botão Fechar ou ao fechar o popup de CSS: saiu o fechamento por clique fora; o botão da regra com a janela aberta só recarrega a árvore da tag atual (HtmlSourceButton.jsx).
- 2026-12-11 · Claude · Popup de CSS › clique numa tag da árvore HTML: sem regra própria da tag, mostra as regras que citam a classe (saiu o `matchingOnly`, igual ao clique no site) e abre o "+ Nova regra" já preenchido (`.classe`, arquivo da regra que a cita); com regra própria, o formulário fecha. O formulário só aparece com o cadeado aberto (CssRulePopup.jsx).
- 2026-12-11 · Claude · "HTML do documento": botão Fixar (alfinete) ao lado do Fechar; fixada, a janela não move nem redimensiona e reabre na mesma posição/tamanho (`localStorage` `ed-html-dialog-pin`). O `.ed-css-popup` fica sempre na frente da janela (`.ed-html-dialog` z-index 1240, abaixo do popup 1250), mesmo clicando nela. `.inspector_classes` com z-index máximo (sempre por cima) (HtmlSourceButton.jsx, editor.css).
- 2026-12-11 · Codex · O botão de regra do popup de CSS abre a árvore HTML em uma segunda janela. A seta de cada tag recolhe ou expande o ramo. Clicar no código seleciona a regra CSS do elemento no editor de propriedades. A janela é arrastável pelo título e redimensionável pelas bordas. Abre inicialmente em 600 × 400 px e lembra o tamanho ao fechar. O título mostra as dimensões atuais. O HTML usa linhas de 16 px com quebra conforme a largura disponível (`CssRulePopup.jsx`, `HtmlSourceButton.jsx`, `editor.css`).

- 2026-12-10 · Claude · Header › Logotipo › Logo image › Desktop: "Logo atual" passou a `PreviewPadrao` (§2); sem logo a prévia mostra o texto do logotipo (em branco: "Edweb"), sem o retângulo de medida; botões "Enviar/Trocar logo" + "Usar texto" (remove a logo) em `.edweb_upload_botoes` (metade cada; CSS igual ao `.edweb_favicon_botoes`); saiu o título "Carregar Logo"; Texto alternativo / Texto do logotipo em `TipografiaCampos` com `.edweb_hint`. Mobile ainda não mexido (LogoPanel.jsx, editor.css, doc_estilos.md §2).
- 2026-12-10 · Claude · `ImageUploadDetails` aceita `className`; Favicon e Slider rotativo usam `.edweb_meta` (CSS igual ao `.ed-meta`, que continua nos outros envios) (ImageUpload.jsx, FaviconPanel.jsx, BannerSliderPanel.jsx, editor.css, doc_estilos.md §11).
- 2026-12-10 · Claude · Header › Favicon: tudo num componente só `.edweb_favicon` (sem a prévia "Adicionar favicon"/PreviewPadrao). Botões "Enviar/Trocar favicon" + "Remover favicon" em `.edweb_favicon_botoes` (metade cada), depois `.edweb_error`, `.edweb_recommend`, `.ed-meta`, `.edweb_hint` (FaviconPanel.jsx, editor.css, doc_estilos.md §2/§11).
- 2026-12-10 · Claude · Header › Favicon › "Adicionar favicon": passou de `ImageUpload` para `PreviewPadrao` (§2) + `PreviewUploadButton`; "Remover favicon" é um `<button class="edweb_upload_button">` sem ícone; erro `.edweb_error`, dica `.edweb_hint`. A lógica de envio saiu do `ImageUpload` para o hook `useImageUpload` (ImageUpload usa o mesmo) (FaviconPanel.jsx, ImageUpload.jsx).
- 2026-12-10 · Claude · Header › Favicon › Preview da guia: classes `ed-favicon-*` trocadas por `.edweb_favicon` > `.edweb_rotulo` + `.edweb_viewer` > `.edweb_favicon_app` (agora à esquerda), `.edweb_favicon_browser` > `_tab` (`_none`, `_title`, `_x`) e `_url`. O endereço da barra é o "Domínio do projeto" (`api.deploy('status')` → `config.domain`), com `location.host` de reserva. Doc ainda não atualizado (pedido do usuário) (FaviconPanel.jsx, editor.css).
- 2026-12-10 · Claude · `.edweb_cores_nohover` ganhou o chip `.edweb_btn_automatico` (linha própria). Slider › Cor de fundo: o editor agora mostra `slide.background` (vazio = Automático = cor de fundo do Banner, como o site já fazia) em vez de preencher a cor do Banner. Header › Theme › Cor do tema passou a usar `component="edweb_cores_nohover"` (mesmo Automático de antes) (BannerSliderPanel.jsx, ThemePanel.jsx, editor.css, doc_estilos.md §4.0).
- 2026-12-10 · Claude · Renomeado no Slider rotativo (único uso): `.edweb_cores_hint` → `.edweb_hint` (+ `--low`/`--ok`) e `.edweb_cores_error` → `.edweb_error` (ColorField.jsx EDWEB, CoresHover.jsx, editor.css, doc_estilos.md).
- 2026-12-10 · Claude · Slider › "Link (opcional)" (link do fundo do slide) passou de `TextField`/`.ed-field` para `TipografiaCampos` (`.edweb_tipografia` > `.edweb_rotulo`, `.edweb_input`, `.edweb_error`, `.edweb_hint`). `TipografiaCampos` aceita `hint` por campo; `.edweb_hint` entrou na regra do `.ed-field__hint` (BannerSliderPanel.jsx, TipografiaCampos.jsx, editor.css).
- 2026-12-10 · Claude · Status de contraste (bolinha `.edweb_status` + mensagem só quando reprova) estendido do Título para Subtítulo, Texto e Texto do botão. Novo `ui/Status.jsx` (`Status`, `statusHint`); `TipografiaCampos` aceita `labelAfter` por campo (BannerSliderPanel.jsx, doc_estilos.md §7/§8).
- 2026-12-10 · Claude · Teste só no Slider › Título: contraste como bolinha `.edweb_status` (`--ok` verde / `--low` vermelha) dentro do `.edweb_rotulo`; a mensagem do contraste só aparece quando reprova. `Field`/`TextPanel` ganharam `labelAfter` (Field.jsx, TextPanel.jsx, BannerSliderPanel.jsx, editor.css).
- 2026-12-10 · Claude · Novo componente `ui/CoresHover.jsx` (`.edweb_cores_hover` > `.edweb_rotulo` + `.edweb_cores_estados` > `.edweb_cores_estado`(--invalid) > `.edweb_cores_estado_label` + a paleta edweb_ embutida). Usado em Slider › Botão › Cor de fundo do botão (substitui o `colorPair`/`.ed-color-pair`). CSS: os nomes novos entraram nas regras do `.ed-color-pair`/`.ed-field` (visual compacto igual; a paleta de cada estado fica em 1 coluna) (BannerSliderPanel.jsx, editor.css).
- 2026-12-10 · Claude · Contraste das cores de texto do slider sempre visível em `.edweb_cores_hint`: `--low` vermelho (abaixo de 4,5:1) e `--ok` verde (atende); continua só informando. `contrastWarning` virou `contrastStatus` (`{hint, tone}`); ColorField ganhou `hintTone` (colorGroups.js, ColorField.jsx, BannerSliderPanel.jsx, editor.css).
- 2026-12-10 · Claude · Slider › cores de Título, Subtítulo, Texto e Texto do botão: contraste com o fundo (WCAG AA 4,5:1 em todos, o que o PageSpeed verifica). Amostras abaixo ganham `--low` e o contraste no title; cor escolhida abaixo mostra aviso em `.edweb_cores_hint` (só avisa). Fundo: cor do slide (ou do Banner); no botão, `button.color` ou a cor principal do logo. Novos `textColorGroups`, `contrastWarning`, `automaticInk`, `defaultAccent` em `lib/colorGroups.js` (BannerSliderPanel.jsx).
- 2026-12-10 · Claude · `.edweb_tipografia`: `.edweb_counter` na mesma linha do `.edweb_rotulo`, só por CSS (grade de 2 colunas + `grid-auto-flow: dense`; o HTML segue rótulo, caixa, contador) (editor.css).
- 2026-12-10 · Claude · Slider › Título, Subtítulo e Texto: a paleta embutida no `.edweb_tipografia` ganhou o chip `.edweb_btn_automatico` ("Automático" = cor vazia = cor padrão do slider) (BannerSliderPanel.jsx).
- 2026-12-10 · Claude · ColorField com `component`: o chip "Automático" passa de `.ed-chip` para `.edweb_btn_automatico` (CSS do `.ed-chip` copiado: base, `[aria-pressed]`, `:disabled`). Fora do componente o `.ed-chip` continua igual (ColorField.jsx, editor.css).
- 2026-12-10 · Claude · Slider › Botão: a cor do texto do botão entrou dentro do `.edweb_tipografia` "Texto do botão" (paleta do Cor de fundo + chip Automático, contador `.edweb_counter`); saiu o bloco antigo "Cor do texto do botão" (Normal/Hover): `hoverTextColor` não é mais editável, o valor salvo continua valendo no site. `TipografiaCampos` ganhou `counter`, `after` e `extraClass` (BannerSliderPanel.jsx, TipografiaCampos.jsx, editor.css).
- 2026-12-10 · Claude · `frontend/editor/editor.css` tinha voltado a uma versão antiga às 19:55 (perdeu todas as regras `edweb_`); restaurado do backup do Inspector `storage/css-backups/frontend__editor__editor.css.undo-20261210-235558-e3ca0c.bak`, que inclui também `.window_edit__copy`.
- 2026-12-10 · Claude · Componente `ui/TipografiaCampos.jsx`: vários campos de uma linha num só `.edweb_tipografia`
  (pares `.edweb_rotulo` + `.edweb_input`, `.edweb_error` abaixo da caixa com erro; borda vermelha por
  `.edweb_tipografia > .edweb_input[aria-invalid="true"]`). Usado em Slider › Textos › Botão para "Texto do botão"
  e "Link do Botão" (substituiu os dois `TextField`; as cores do botão não mudaram). → Depois, no mesmo dia: viraram
  dois `.edweb_tipografia` separados (Texto | Cor de fundo do botão | Link | Cor do texto do botão) e o rótulo
  visível "Botão" saiu (o grupo mantém `aria-label="Botão"`).

- 2026-12-10 · Claude · Slider › Textos › Título: a "Cor de título" entrou **dentro** do `.edweb_tipografia`
  (depois do `.edweb_error`), com a paleta compacta e as cores do Cor de fundo (`colorGroups(site)`).
  `ColorField embedded` (com `component`) renderiza só `.edweb_cores_wrap`, `.edweb_cores_error`, `.edweb_cores_hint`
  (rótulo só para leitor de tela). `Field`/`TextPanel` ganharam `after` e `extraClass`. Cor inválida:
  `.edweb_tipografia--cor-invalid` (só o código da cor fica vermelho); erro do texto: `--invalid > .edweb_input`.
  Subtítulo e Texto seguem com a "Cor de …" separada e as "Cores sugeridas". → Atualização no mesmo dia: Subtítulo e
  Texto também usam `component: 'edweb_tipografia'` (mesma cor embutida e paleta). `TEXT_COLOR_GROUPS` segue só no botão.

- 2026-12-10 · Claude · Cor de fundo do Slider (`.edweb_cores_nohover`) virou paleta compacta: `.edweb_cores_wrap` em
  grade de 2 colunas com linha divisória; o seletor + código fica no grupo "Cor personalizada" (ColorField, só no
  modo `component`); "Cores da marca" (penúltimo) e "Cor personalizada" (último) sempre juntas na última linha
  (`:nth-last-child(2)` col. 1, `:last-child` col. 2); bolinhas de 20px. CSS preso a `.edweb_cores_nohover`.

- 2026-12-10 · Claude · `TextPanel` ganhou a prop `component` (como o ColorField): com `"edweb_tipografia"` troca as
  ed- por `.edweb_tipografia` (+ `--invalid`), `.edweb_rotulo`, `.edweb_input`, `.edweb_counter`, `.edweb_error`.
  Só o Título do Slider › Textos usa (`TEXT_FIELDS`, BannerSliderPanel). CSS: nomes somados às regras das ed-.

- 2026-12-10 · Claude · `.edweb_css_caracter_limit` renomeada para `.edweb_counter` (contador do CSS Padrão,
  `CssField.jsx`; continua junto de `ed-counter`, que dá o estilo).

- 2026-12-10 · Claude · `.edweb_cores_input` renomeada para `.edweb_input` (ColorField e `editor.css`).

- 2026-12-10 · Claude · `.edweb_titulo` renomeada para `.edweb_rotulo` em todos os componentes edweb_ (ColorField,
  PreviewPadrao, PosicaoTexto, AlinhamentoTexto, CssPadrao) e no `editor.css` (regra global, junto de `.sistema_titulo`).
  As entradas abaixo que citam `.edweb_titulo` referem-se ao nome antigo.

- 2026-12-10 · Claude · Componente `ui/AlinhamentoTexto.jsx` (Slider › Textos › Alinhamento de Texto):
  `.edweb_botoes_segmentados` > `.edweb_titulo`, `.edweb_segmented` > 3× `.edweb_segmented_btn` (escolhida por
  `aria-selected="true"`). `Segmented` ganhou `classes={{ bar, btn }}` (sem elas, igual a antes; usado em 20 lugares).
  CSS: nomes novos somados às regras de `.ed-field` e `.ed-segmented*`. `ALINHAMENTOS_TEXTO` exportado.

- 2026-12-10 · Claude · Componente `ui/PosicaoTexto.jsx` (Slider › Textos › Posição do texto): `.edweb_preview_posistion` >
  `.edweb_rotulo`, `.edweb_viewer` > `.edweb_viewer_wrap` > 5× `.edweb_posicao_ponto[data-position]` >
  input radio `.sr-only` + `.edweb_posicao_bolinha`.
  Substituiu `.ed-slide-positions` (CSS removido; só era usado aqui). `POSICOES_TEXTO` exportado.

- 2026-12-10 · Claude · `.edweb_preview` (Slider › Mídia) só com classes edweb_ (as `ed-` e as `edweb_preview_*`
  antigas saíram): `edweb_viewer` > `edweb_viewer_wrap` > `edweb_viewer_loaded` (img) ou `edweb_placeholder`;
  `edweb_upload_button` (+ `is-busy`) > span sem classe > `edweb_upload_icon`, `edweb_upload_texto`, input;
  `edweb_recommend` > `edweb_recommend_strong`. CSS: nomes novos somados às regras das `ed-` (visual igual).
  Opções novas, sem efeito se não usadas: `Icon className`, `Placeholder base`, `ImageUploadItem classes={{img, placeholder}}`.
  "Planocss" = tabela Parte (hierarquia) | Classe ed- hoje | Também tem, que o usuário usa para planejar renomes.


- 2026-12-10 · Claude · "Cor de fundo" do Banner › Slider rotativo: as classes `ed-` foram **trocadas** (não somadas)
  pelas do componente Cor: raiz `edweb_cores_nohover` (`--invalid`), `edweb_titulo`, `edweb_cores_wrap`,
  `edweb_cores_group`, `edweb_cores_group_label`, `edweb_cores_amostras`, `edweb_cores_swatch` (`--low`, `--original`),
  `edweb_cores`, `edweb_cores_selector`, `edweb_cores_input`, `edweb_cores_error`, `edweb_cores_hint`.
  `ColorField` com `component` usa o mapa `EDWEB` (sem ele, `ED`, igual a antes); `Field` com `classes` troca
  root/label/hint/error. No `editor.css` os nomes novos entraram nas mesmas regras das `ed-` (visual idêntico).
  As `edweb_cores_nohover_label/_swatch/_container/_color/_colorcode/_hint` anteriores deixaram de existir.

- 2026-12-10 · Claude · Componentização por classes (`docs/doc_estilos.md`): o usuário está só **renomeando/acrescentando**
  classes `edweb_*`, sem mudar estilo nem funcionamento; depois vai trocar o que existe pelos componentes.
  `ColorField` ganhou a prop opcional `component` (ex.: `"edweb_cores_nohover"`, §4) que acrescenta, antes das
  classes atuais: raiz, `.edweb_titulo`, `_label`, `_swatch`, `_container`, `_color`, `_colorcode`, `_hint`.
  `Field` ganhou `classes={{ root, label, hint }}`. Por enquanto só o "Cor de fundo" do Banner › Slider rotativo usa.
  Depois: `classes.root` **troca** o `.ed-field` (erro vira `<root>--invalid`); `editor.css` copia para
  `.edweb_cores_nohover` as regras de `.ed-field` (grid/gap, gap 7px em `.window_edit--std`, borda de erro).

- 2026-12-10 · Claude · `.ed-css-popup`: regra deixada em branco é excluída no OK (`POST /api/css/delete`,
  `CssSource::deleteRule()`: tira seletor e chaves, a linha vazia e o @media que ficar sem regras; confere o hash;
  devolve `at`/`length`; entra no Desfazer). Regra nova em branco continua não sendo criada.

- 2026-12-10 · Claude · `.ed-css-popup` cria qualquer regra: botão "+ Nova regra" (só com o cadeado aberto) ao lado
  de `.ed-css-popup__rules` abre `NewRuleForm` (seletor, @media opcional, arquivo). A regra é virtual
  (`rule.create = true`, prévia por cima) até o OK, que chama `POST /api/css/create` com `{file, selector, media,
  body, batch}`. `CssSource::createRule($rel, $selector, $body, $backupDir, $batch, $media)` agora aceita seletor
  livre e @media e devolve `at`/`length` (as regras seguintes do arquivo andam isso). `/api/css/classes` devolve
  também `files`. Regra nova sem nenhuma propriedade não é gravada.

- 2026-12-10 · Codex · Com o popup de CSS aberto, um clique no site abre a lista de regras na classe clicada.
  A navegação conserva o cadeado e os rascunhos de outras regras (`CssRulePopup.jsx`).

- 2026-12-10 · Codex · O popup do Inspector Classes abre em modo de leitura. O cadeado no cabeçalho libera
  a edição e a gravação de CSS. Bloquear novamente conserva o rascunho na prévia (`CssRulePopup.jsx`).

- 2026-12-10 · Codex · A prévia de mídia do slider usa `.edweb_preview`, `.edweb_titulo` e as classes filhas
  de `docs/doc_estilos.md` §2 em `PreviewPadrao.jsx` e `editor.css`.

- 2026-12-10 · Claude · `.sistema_titulo` (global, `editor.css` "Folha CSS global para componentes") é o título
  dos componentes padrão (`docs/doc_estilos.md` §1); substituiu `.preview_titulo` e `.css_titulo` em
  `PreviewPadrao.jsx` e `CssField.jsx`. No `.ed-css-popup`, seta sozinha soma/tira 1 (Shift 10, Ctrl 100).

- 2026-12-10 · Claude · `PreviewPadrao` segue `docs/doc_estilos.md` §1: `.preview_btn` e `.preview_hint` agora ficam
  dentro de `.preview_padrao` (antes eram irmãos, fora dele). `.preview_btn { justify-self: start; }` (`ui/PreviewPadrao.jsx`).

- 2026-12-10 · Claude · `.ed-css-popup` ganhou busca de classe (`ClassSearch`, acima de `.ed-css-popup__rules`):
  `POST /api/css/classes` (`CssSource::classIndex()`) lista todas as classes dos CSS; o filtro roda letra a letra no
  navegador; escolher a classe traz as regras via `/api/css/rules` e abre a regra (`selection.el` pode ser null se a
  classe não está na página). Arquivos: `CssRulePopup.jsx`, `CssInspectController.php`, `public/index.php`, `api.js`.
  A lista abre `position: fixed` (o popup rola e a cortava). Se não há `.classe { }` sozinha, oferece "+ Nova regra":
  regra virtual (`rule.create`) com prévia por cima; no OK, `POST /api/css/create` (`CssSource::createRule()`) a insere
  depois da última regra fora de @media que cita a classe, com backup e passo no Desfazer (gravação em `write()`).

- 2026-12-09 · Claude · `startPopupDrag` lembra a posição: janela com `data-drag-key="<nome>"` grava onde foi
  solta (localStorage) e `restorePopupPosition(el)` a reabre ali. Usado no `.ed-css-popup` (`lib/startPopupDrag.js`).

- 2026-12-09 · Codex · No Inspector Classes, as janelas de CSS e Commit podem ser movidas pelo
  cabeçalho `.ed-css-popup__head` com mouse ou toque. O arraste é compartilhado com a barra da
  prévia Mobile (`frontend/editor/lib/startPopupDrag.js`).
- 2026-12-09 · Codex · As cinco posições do texto do slider usam as bordas internas de `.container`
  na horizontal e a altura de `.site-banner__slider` na vertical. Palavras longas quebram linha
  e o excesso de altura tem rolagem dentro da própria caixa (`templates/components/banner-slider.php`,
  `frontend/site/components/home.css`).
- 2026-12-09 · Claude · `.site-banner__down` não reserva mais espaço no Banner (removido `--banner-down-space`):
  textos do slider e `.cel-area` não sobem por causa do Down (`home.css`, `home.php`).
- 2026-12-09 · Claude · Inspector Classes: Desfazer/Refazer de CSS (bolinha do Refazer descarta), Commit pelo
  editor, troca de CSS sem recarregar; classes genéricas puladas (`app/Dev/CssSource.php`,
  `CssInspectController.php`, `EditorApp.jsx`, `lib/cssReload.js`, `lib/mainClass.js`).
- 2026-12-09 · Claude · `<style id="site-css">` no `base.php` (usado para trocar o CSS do site ao vivo).
