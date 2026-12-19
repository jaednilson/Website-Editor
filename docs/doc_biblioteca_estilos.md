## Nome dos controles
.edweb_rotulo 

Esta classe é onde fica os nomes dos controles, exemplo: "Imagem de fundo Desktop";
Para qualquer controle os tilulos ficam sempre em: .edweb_rotulo; 

## Botões
.edweb_buttons
    .edweb_btn
        .edweb_icon
        .edweb_texto
    .edweb_btn
        .edweb_texto

## Botoes Segmentados
.edweb_botoes_segmentados
    .edweb_rotulo
    .edweb_segmented
        .edweb_segmented_btn        


## Cores de fundo sem hover

Em Header › Theme, cada cor do logotipo gera um grupo de quatro amostras. O exemplo mostra um logotipo com duas cores, seguido das cinco cores da marca e do seletor personalizado.

```text
.edweb_cores_nohover.edweb-control
    .edweb_rotulo
    .edweb_btn_wrap
        .edweb_btn_automatico
    .edweb_cores_wrap
        .edweb_cores_amostras
        .edweb_cores_group
            .edweb_cores_group_label
            .edweb_cores_amostras
                .edweb_cores_swatch
                .edweb_cores_swatch
                .edweb_cores_swatch
                .edweb_cores_swatch
        .edweb_cores_group
            .edweb_cores_group_label
            .edweb_cores_amostras
                .edweb_cores_swatch
                .edweb_cores_swatch
                .edweb_cores_swatch
                .edweb_cores_swatch
        .edweb_cores_group
            .edweb_cores_group_label
            .edweb_cores_amostras
                .edweb_cores_swatch
                .edweb_cores_swatch
                .edweb_cores_swatch
                .edweb_cores_swatch
                .edweb_cores_swatch
        .edweb_cores_group
            .edweb_cores_group_label
            .edweb_cores
                .edweb_cores_selector
                .edweb_input
    .edweb_hint
```

Quando há erro de validação, o controle exibe também um filho direto `.edweb_error`.

## Erro em vermelho
.edweb_error            

## Texto de recomendações
.edweb_recommend
    .edweb_recommend_strong

"Resolução ideal
PNG com fundo transparente, 192 px de altura ou mais (mínimo 88 px)."    


## Texto informativo
.edweb_meta

"Publicada em 4 tamanhos (WebP): de 2 KB no celular a 10 KB na tela grande."    

## Texto ajusda
.edweb_hint

"O botão da página aberta recebe um sublinhado (no editor, o “Home”). Não é borda: é ajustado aqui." 

## Preview 
.edweb_preview_header    - será para ajuste de fundo de header;
.edweb_preview_16x9     - será para ajuste de fundo dos blocos (e slider por exemplo);
.edweb_preview_logo     - será o que ira tratar de preview da logo;
.edweb_preview_position - é o que iremos para posicionar elemetos na tela;
.edweb_preview_image    - para qualquer imagem, para criação de conteudo;

.edweb_preview_16x9
    .edweb_rotulo
    .edweb_viewer
        .edweb_viewer_wrap
            .edweb_placeholder
                span

.edweb_preview_header
    .edweb_rotulo
    .edweb_viewer
        .edweb_viewer_wrap
            .edweb_placeholder
                span
    .edweb_buttons
        .edweb_btn
            .edweb_icon
            .edweb_texto
        .edweb_btn
            .edweb_texto  
    .edweb_recommend
        .edweb_recommend_strong

## Input Select
.edweb_input_select
    .edweb_rotulo
    .edweb_label
    .edweb_select
        option  

## Input Select com hover
.edweb_input_select_with_hover
    .edweb_rotulo
    .edweb_wrap
        .edweb_group
            .edweb_label
            .edweb_select
                option
        ..edweb_group
            .edweb_label
            .edweb_select
                option


## Toggle Switch em linha
.edweb_toggle_switch
    .edweb_rotulo 
    .edweb_input_switch
    .edweb_label

## Input Range
.edweb_input_range
    .edweb_rotulo
    .edweb_range

## Input de texto
.edweb_texto_input
    .edweb_rotulo
    .edweb_input

## Ícones múltiplos
.edweb_icones_multiplos
    .edweb_rotulo
    .edweb_icones_grid
        .edweb_icone_btn
            .edweb_icone_ordem
    .edweb_hint

Escolher vários ícones numa grade (ex.: Values › Locks, até 5). O botão escolhido recebe .is-active e aria-pressed="true"; .edweb_icone_ordem mostra a ordem (1, 2, 3...). Atingido o máximo, os outros botões ficam desativados.

## Local dos controles na janela de edição

Quando um pedido indicar um controle com `##`, consulte a seção correspondente nesta biblioteca e siga a estrutura e as classes documentadas. Se faltar a referência, pergunte ao solicitante como padronizar os nomes das classes antes de implementar o controle.

Na janela do Header, adicione `.edweb-control` ao próprio elemento raiz de cada controle. Por exemplo, use `class="edweb_toggle_switch edweb-control"` no switch. Coloque a dica `.edweb_hint` como filha direta do controle que ela explica. Todo novo input deve ficar dentro de `.window_edit__body`. Reserve a região de `.abas_filhos` exclusivamente para a navegação entre abas.

Em Header › Estilo › Imagem de fundo, ficam os ajustes da imagem e da cor de fundo. Na engrenagem, Altura reúne os ajustes de altura do header. Configuração reúne o switch **Header rola junto com a página** e os ajustes de transparência de rolagem. Com o switch desativado, o header fica fixo no topo.
