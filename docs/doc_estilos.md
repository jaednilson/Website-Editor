# Documentação de Estilos
> Esta documentação de estilos, para criar a mesma identidade visual, padronizando sistemas e interfaces;
> Além de padronizar, a objetivo desta documentação é também componenentizar estilos facilitando assim a reutilização de interfaces;


## 1. Componentes de Uso Padrão;
> Classes que são sendo usadas em mais de um componente;
.edweb_rotulo
.edweb_viewer
.edweb_placeholder
.edweb_input
.edweb_counter
.edweb_error
.edweb_hint
.edweb_meta


## 2. Preview Padrão;
> Estrutura html:
.edweb_preview
    .edweb_rotulo
    .edweb_viewer
        .edweb_viewer_wrap
            .edweb_viewer_loaded                    (imagem, quando já existe)
            ou .edweb_placeholder                   (espaço vazio, quando não há imagem)
                span                                (medida "1920 × 1080", sem classe)
            ou span                                 (texto, quando não há imagem nem medida; ex.: logo em texto, "Edweb" em branco)
    .edweb_upload_button                            (+ is-busy enquanto envia)
        span                                        (sem classe)
            .edweb_upload_icon
        .edweb_upload_texto
        input                                       (campo de arquivo invisível, sem classe)
    ou .edweb_upload_botoes                         (opcional: 2 botões na mesma linha, metade cada; sozinho, ocupa a linha)
        .edweb_upload_button                        (envio, com ícone; ex.: "Enviar logo" / "Trocar logo")
        .edweb_upload_button                        (sem ícone; ex.: "Usar texto"; só quando há imagem)
            .edweb_upload_texto
    .edweb_error                                    (só quando o envio falha)
    .edweb_recommend                                (só quando há resolução recomendada)
        .edweb_recommend_strong

## Preview 90px
> Header › Logotipo > Logo Image
.edweb_preview_90px
    .edweb_rotulo                                   ("Logo atual")
    .edweb_viewer
        .edweb_viewer_wrap
            .edweb_viewer_loaded                    (imagem do logo, quando já existe)
            ou span                                 (texto do logotipo, quando não há logo; em branco: "Edweb")
    .edweb_buttons                                  (mesma linha, metade cada; sozinho, ocupa a linha)
        .edweb_btn                                  ("Enviar logo" / "Trocar logo"; + is-busy enquanto envia)
            .edweb_icon
            .edweb_texto
            input                                   (campo de arquivo invisível, sem classe)
        .edweb_btn                                  ("Usar texto"; só quando há logo)
            .edweb_texto
    .edweb_error                                    (só quando o envio falha)
    .edweb_recommend                                (só quando há resolução recomendada)
        .edweb_recommend_strong
    .edweb_meta                                     ("Publicada em N tamanhos…"; só quando há logo)

## Preview 90px
> Header › Logotipo > Logo Image
.edweb_preview_90px
    .edweb_rotulo                                   ("Logo atual")
    .edweb_viewer
        .edweb_viewer_wrap
            .edweb_viewer_loaded                    (imagem do logo, quando já existe)
            ou span                                 (texto do logotipo, quando não há logo; em branco: "Edweb")
    .edweb_buttons                                  (mesma linha, metade cada; sozinho, ocupa a linha)
        .edweb_btn                                  ("Enviar logo" / "Trocar logo"; + is-busy enquanto envia)
            .edweb_icon
            .edweb_texto
            input                                   (campo de arquivo invisível, sem classe)
        .edweb_btn                                  ("Usar texto"; só quando há logo)
            .edweb_texto
    .edweb_error                                    (só quando o envio falha)
    .edweb_recommend                                (só quando há resolução recomendada)
        .edweb_recommend_strong
    .edweb_meta                                     ("Publicada em N tamanhos…"; só quando há logo)    


## 3. CSS Padrão;
> Estrutura html:
.edweb_css
    .edweb_rotulo                                   ("CSS")
    .edweb_counter                                  ("0/3000"; na mesma linha do .edweb_rotulo)
    .edweb_input                                    (textarea, fonte de código; vermelha com erro)
    .edweb_error                                    (só quando o CSS é recusado ao salvar)
    .edweb_hint                                     ("Aplicado somente no logotipo, somente no desktop…")

## 4.0 Seleção de Cores de Fundo (Sem hover);
> Paleta de amostra de cores / Sem paleta hover
.edweb_cores_nohover                                (+ --invalid quando a cor é inválida)
    .edweb_rotulo                                   ("Fundo Social")
    .edweb_cores_wrap
        .edweb_cores_amostras
            .edweb_btn_automatico                   ("Automático")
            .edweb_btn_automatico                   ("Transparente")
        .edweb_cores_group                          (cores do logotipo, da marca)
            .edweb_cores_group_label
            .edweb_cores_amostras
                .edweb_cores_swatch
        .edweb_cores_group                          ("Cor personalizada")
            .edweb_cores_group_label
            .edweb_cores
                .edweb_cores_selector
                .edweb_input
    .edweb_error                                    (só quando há erro)

## 4.1 Seleção de Cores de Fundo (Hover integrado);
> Paleta de amostra de cores / Com paleta hover
.edweb_cores_hover                                  (role="group", aria-label="Cor de fundo")
    .edweb_rotulo                                   ("Cor de fundo")
    .edweb_cores_estados                            (grade de 2 colunas: Normal | Hover)
        .edweb_cores_estado                         ("Normal"; + --invalid quando a cor é inválida)
            .edweb_cores_estado_label               ("Normal")
            .edweb_cores_wrap                       (a paleta, em 1 coluna)
                .edweb_cores_amostras               (linha própria)
                    .edweb_btn_automatico           ("Automático")
                    .edweb_btn_automatico           ("Transparente")
                .edweb_cores_group                  (Cor 1 do logotipo, Cor 2 do logotipo, …, Cores da marca)
                    .edweb_cores_group_label
                    .edweb_cores_amostras
                        .edweb_cores_swatch         (+ --low / --original)
                .edweb_cores_group                  ("Cor personalizada")
                    .edweb_cores_group_label
                    .edweb_cores
                        .edweb_cores_selector
                        .edweb_input
            .edweb_error                            (só quando a cor é inválida)
            .edweb_hint                             (só se houver ajuda; hoje não há)
        .edweb_cores_estado                         ("Hover"; mesma estrutura do "Normal")
            .edweb_cores_estado_label               ("Hover")
            .edweb_cores_wrap                       (a paleta, em 1 coluna)
                .edweb_cores_amostras               (linha própria)
                    .edweb_btn_automatico           ("Automático")
                    .edweb_btn_automatico           ("Transparente")
                .edweb_cores_group                  (Cor 1 do logotipo, Cor 2 do logotipo, …, Cores da marca)
                    .edweb_cores_group_label
                    .edweb_cores_amostras
                        .edweb_cores_swatch         (+ --low / --original)
                .edweb_cores_group                  ("Cor personalizada")
                    .edweb_cores_group_label
                    .edweb_cores
                        .edweb_cores_selector
                        .edweb_input
            .edweb_error                            (só quando a cor é inválida)
            .edweb_hint                             (só se houver ajuda; hoje não há)


## 5. Seletor de posição do texto
> Seletor para configurar o posicionamento de uma Texto(s) na tela
.edweb_preview_points
    .edweb_rotulo
    .edweb_viewer
        .edweb_viewer_wrap
            .edweb_posicao_ponto                    (×5; data-position: top-left, top-right, center, bottom-left, bottom-right)
                input.sr-only                      (escolha invisível)
                .edweb_posicao_bolinha
    

## 6. Alinhamento de Texto
> Ajuste de alinhamento de texto: Left, Center e Right
.edweb_botoes_segmentados
    .edweb_rotulo
    .edweb_segmented
        .edweb_segmented_btn                        (×3: Esquerda, Centralizado, Direita; a apertada tem aria-selected="true")


## 7. Tipografia Título/Sub titulo/Texto com Seleção de Cores
> Tipografia de Titulo, Sub Titulo e Texto com paleta de amostra de cores / Sem paleta hover
.edweb_tipografia                                   (+ --invalid quando há erro no texto; + --cor-invalid quando a cor é inválida)
    .edweb_rotulo                                   ("Título" / "Subtítulo" / "Texto")
        .edweb_status                               (bolinha do contraste: --ok verde / --low vermelha)
    .edweb_input                                    (textarea; vermelha com --invalid)
    .edweb_counter                                  (contador "12/80"; na mesma linha do .edweb_rotulo)
    .edweb_error                                    (só quando há erro no texto)
    .edweb_cores_wrap                               (grade de 2 colunas, com linha divisória)
        .edweb_cores_amostras                       (linha própria, ocupa as 2 colunas)
            .edweb_btn_automatico                   ("Automático")
        .edweb_cores_group                          (Cor 1 do logotipo, Cor 2 do logotipo, …, Cores da marca)
            .edweb_cores_group_label
            .edweb_cores_amostras
                .edweb_cores_swatch                 (+ --low / --original)
        .edweb_cores_group                          ("Cor personalizada")
            .edweb_cores_group_label
            .edweb_cores
                .edweb_cores_selector
                .edweb_input
    .edweb_error                                    (só quando a cor é inválida)
    .edweb_hint                                     (só quando o contraste reprova; --low vermelho)


## 8. Tipografia Texto do Botão
> Tipografia de texto de botão, com paleta de amostra de cores / Sem paleta hover
.edweb_tipografia                                   (+ --cor-invalid quando a cor é inválida)
    .edweb_rotulo                                   ("Texto do botão")
        .edweb_status                               (bolinha do contraste com o fundo do botão: --ok verde / --low vermelha)
    .edweb_input                                    (caixa de texto; vermelha com aria-invalid="true")
    .edweb_counter                                  (contador "12/40"; na mesma linha do .edweb_rotulo)
    .edweb_error                                    (só quando há erro no texto)
    .edweb_cores_wrap                               (grade de 2 colunas, com linha divisória)
        .edweb_cores_amostras                       (linha própria, ocupa as 2 colunas)
            .edweb_btn_automatico                   ("Automático")
        .edweb_cores_group                          (Cor 1 do logotipo, Cor 2 do logotipo, …, Cores da marca)
            .edweb_cores_group_label
            .edweb_cores_amostras
                .edweb_cores_swatch                 (+ --low / --original)
        .edweb_cores_group                          ("Cor personalizada")
            .edweb_cores_group_label
            .edweb_cores
                .edweb_cores_selector
                .edweb_input
    .edweb_error                                    (só quando a cor é inválida)
    .edweb_hint                                     (só quando o contraste reprova; --low vermelho)

## 9. Tipografia Texto do Link Botão
.edweb_tipografia
    .edweb_rotulo                                   ("Link do Botão")
    .edweb_input                                    ("caixa de texto")

## 10. Tipografia Link do Slide (opcional)
.edweb_tipografia
    .edweb_rotulo                                   ("Link do Botão")
    .edweb_input                                    ("caixa de texto")
    .edweb_hint                                     (O link abre ao clicar...)

## 11. Preview da Guia do Navegador (Favicon)
> Prévia do favicon: ícone do atalho no celular (esquerda) e aba do navegador (direita); abaixo, enviar/trocar e remover
.edweb_favicon
    .edweb_rotulo                                   ("Preview da guia navegador")
    .edweb_viewer                                   (moldura da prévia; aqui em linha: ícone | navegador)
        .edweb_favicon_app                          (ícone 56×56 do atalho no celular; só quando há favicon)
        .edweb_favicon_browser                      (a "janela" do navegador)
            .edweb_favicon_tab                      (a aba; title = título da página)
                img                                 (ícone 16×16, sem classe; quando há favicon ou ícone atual)
                ou .edweb_favicon_none              (círculo tracejado, quando não há ícone)
                .edweb_favicon_title                (título da página)
                .edweb_favicon_x                    ("×" de fechar, decorativo)
            .edweb_favicon_url                      (barra de endereço)
                svg                                 (cadeado, sem classe)
                texto                               (Domínio do projeto + caminho da página)
    .edweb_favicon_botoes                           (mesma linha, metade cada; sozinho, ocupa a linha)
        .edweb_upload_button                        ("Enviar favicon" / "Trocar favicon"; o mesmo do Preview Padrão, com ícone)
            span                                    (sem classe)
                .edweb_upload_icon
            .edweb_upload_texto
            input                                   (campo de arquivo invisível, sem classe)
        .edweb_upload_button                        ("Remover favicon", sem ícone; só quando há favicon)
            .edweb_upload_texto
    .edweb_error                                    (só quando o envio falha)
    .edweb_recommend                                (só quando há resolução recomendada)
        .edweb_recommend_strong
    .edweb_meta                                     ("Publicada em N tamanhos…"; só quando há favicon)
    .edweb_hint                                     ("Aparece na aba do navegador…")
