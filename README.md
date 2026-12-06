# advcgroup.com — Site + Editor visual

Site e editor no mesmo lugar (estilo Wix). O PHP renderiza todas as páginas; o React
só é carregado quando o usuário master está logado.

## Rodar localmente

```bash
npm install
npm run build      # compila CSS do site e o editor
npm run dev        # Vite em modo watch + PHP em http://127.0.0.1:8000
```

Login do editor: `http://127.0.0.1:8000/login`

Para acessar pelo celular na mesma rede, mantenha o `npm run dev` e, em outro terminal, execute
`npm run serve -- --host 192.168.1.2`, trocando o IP pelo IPv4 deste computador na rede local.
Abra `http://192.168.1.2:8000/` no celular. Se precisar liberar a porta 8000 no firewall, limite a regra à rede local.

Criar/trocar a senha de um usuário:

```bash
php bin/set-password.php master.caseart             # digita a senha
php bin/set-password.php master.caseart --generate  # gera uma senha forte
```

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `public/` | Raiz do servidor web (`index.php`, `build/`, `uploads/`) |
| `app/Core` | Infra: roteador, sessão, auth, CSRF, store JSON, assets do Vite |
| `app/Content` | Esquema + validação de cada componente editável (`HeaderSchema`) |
| `app/Controllers` | Páginas, login e API do editor |
| `templates/` | Templates PHP: **fonte única do markup** (site e editor) |
| `frontend/site` | CSS público: tokens, base e componentes (injetado inline) |
| `frontend/editor` | App React do editor: `ui/` primitivas, `panels/` painéis, `shell/` barras |
| `storage/` | Conteúdo salvo, usuários, revisões (fora da raiz pública) |

## Como uma área vira editável

1. No template PHP, marque o elemento com `data-ed-type="<tipo>"` (área clicável) e/ou
   `data-ed-text="<caminho>"` (texto editável direto na página).
2. Descreva e valide os campos no esquema PHP (`app/Content/*Schema.php`).
3. Crie o painel em `frontend/editor/panels/` e registre em `panels/index.js`.

## Desempenho (PageSpeed)

- Visitante: HTML pronto do servidor, CSS crítico inline (~1,7 KB gzip), **zero JS de framework**.
- Assets com hash e cache de 1 ano; HTML com ETag (resposta 304 quando nada mudou).
- Visitantes não recebem cookie de sessão, então as páginas podem ficar em cache numa CDN.
- Imagens enviadas são convertidas para WebP e redimensionadas; `width`/`height` evitam CLS.
