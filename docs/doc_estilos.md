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


## 2. Preview Padrão;
> Estrutura html:
.edweb_preview
    .edweb_rotulo
    .edweb_viewer
        .edweb_viewer_wrap
            .edweb_viewer_loaded                    (imagem, quando já existe)
            ou .edweb_placeholder                   (espaço vazio, quando não há imagem)
                span                                (medida "1920 × 1080", sem classe)
    .edweb_upload_button                            (+ is-busy enquanto envia)
        span                                        (sem classe)
            .edweb_upload_icon
        .edweb_upload_texto
        input                                       (campo de arquivo invisível, sem classe)
    .edweb_recommend                                (só quando há resolução recomendada)
        .edweb_recommend_strong


## 3. CSS Padrão;
> Estrutura html:
.edweb_css
    .edweb_rotulo
        "CSS"
    .edweb_css_area
    .edweb_css_caracter_limit
    .edweb_css_hint


## 4.0 Seleção de Cores de Fundo (Sem hover);
> Paleta de amostra de cores / Sem paleta hover
.edweb_cores_nohover                                (+ edweb_cores_nohover--invalid quando a cor é inválida)
    .edweb_rotulo
    .edweb_cores_wrap                               (grade de 2 colunas, com linha divisória)
        .edweb_cores_group                          (Cor 1 do logotipo, Cor 2 do logotipo, …, Cores da marca)
            .edweb_cores_group_label
            .edweb_cores_amostras
                .edweb_cores_swatch                 (+ --low / --original)
        .edweb_cores_group                          ("Cor personalizada")
            .edweb_cores_group_label
            .edweb_cores
                .edweb_cores_selector
                .edweb_input
    .edweb_error                                    (só quando há erro)
    .edweb_hint

## 4.1 Seleção de Cores de Fundo (Hover integrado);
> Paleta de amostra de cores / Com paleta hover
.edweb_cores_hover                                  (role="group", aria-label="Cor de fundo do botão")
    .edweb_rotulo                                   ("Cor de fundo do botão")
    .edweb_cores_estados                            (grade de 2 colunas: Normal | Hover)
        .edweb_cores_estado                         ("Normal"; + --invalid quando a cor é inválida)
            .edweb_cores_estado_label               ("Normal")
            .edweb_cores_wrap                       (a paleta, em 1 coluna)
                .edweb_cores_amostras               (linha própria)
                    .edweb_btn_automatico           ("Automático")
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
                .edweb_cores_group                  (Cor 1 do logotipo, Cor 2 do logotipo, …, Cores da marca)
                    .edweb_cores_group_label
                    .edweb_cores_amostras
                        .edweb_cores_swatch         (+ --low / --original)
                .edweb_cores_group                  ("Cor personalizada")
                    .edweb_cores_group_label
                    .edweb_cores
                        .edweb_cores_selector
                        .edweb_input


## 5. Seletor de posição do texto
> Seletor para configurar o posicionamento de uma Texto(s) na tela
.edweb_posicao_texto
    .edweb_rotulo
    .edweb_viewer
        .edweb_placeholder
            .edweb_posicao_ponto                    (×5; data-position: top-left, top-right, center, bottom-left, bottom-right)
                input                               (escolha invisível, sem classe)
                .edweb_posicao_bolinha
    

## 6. Alinhamento de Texto
> Ajuste de alinhamento de texto: Left, Center e Right
.edweb_alinhamento_texto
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