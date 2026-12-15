# Edweb — Site + Editor visual

Site e editor no mesmo lugar (estilo Wix). O PHP renderiza todas as páginas; o React
só é carregado quando o usuário master está logado.

## Rodar localmente

```bash
npm install
npm run build      # compila CSS do site e o editor
npm run dev        # Vite em modo watch + PHP em http://127.0.0.1:8000
```

Login do editor: `http://127.0.0.1:8000/login`

### Instalador (projeto novo)

`npm run instalador` gera `Edweb-Setup-<versão>.exe` em `OneDrive › Caseart Sync › Edweb` (só o mais recente fica lá; outra pasta: `EDWEB_INSTALLER_DIR`; sem ela: `installer/dist`) (Inno Setup 6) com o sistema da versão marcada no Git
(`v<VERSION>`, já enviada ao GitHub) e o build pronto. Nada de dados de empresa, tokens ou senhas vai no .exe.
O instalador: confere PHP, Node e Git → pede a pasta do projeto (recusa pasta que já tem Edweb) → copia o sistema →
liga a pasta ao GitHub na versão instalada (atualizações) → `npm install` → cria o atalho "Edweb - <pasta>" na Área de Trabalho
→ abre o Edweb, que leva à Configuração do projeto. O atalho (`Edweb.cmd`) roda `npm run dev -- --open`
(abre o navegador; se a porta estiver ocupada, usa a próxima livre). Para remover um projeto, apague a pasta.

### Configuração do projeto (/setup)

Em `http://127.0.0.1:<porta>/setup` (só no computador local; também pela coluna do editor › "Configuração do projeto"):
1. Projeto: nome da empresa, domínio, idioma padrão e porta local (cada projeto a sua, para abrir vários juntos);
2. E-mails: quem recebe o formulário de contato e o SMTP (com "Enviar e-mail de teste");
3. Subir projeto (cPanel): endereço, usuário, pastas, token e senha de upload (com "Testar conexão");
4. Concluir: resumo.

Projeto novo (sem `storage/project.json`): qualquer página leva ao `/setup`. Os dados ficam em `storage/` (fora do Git);
senha do e-mail e token do cPanel ficam criptografados, como no editor.

### Versão e atualizações do Edweb

- O Git guarda só o sistema; os dados de cada empresa (`storage/content`, `storage/media`, `public/uploads`...) ficam fora dele.
- A versão fica no arquivo `VERSION` (aparece no editor, na coluna da esquerda: "Edweb x.y.z").
- Publicar uma versão: troque o número em `VERSION` (ex.: 1.0.0 → 1.1.0), faça commit e push.
- Ao abrir qualquer projeto com `npm run dev`, o Edweb confere o GitHub e pergunta "Atualizar agora? (s/n)".
  Só o código é atualizado; se a pasta tiver mudanças do sistema ainda sem envio, ele avisa e não atualiza.
  Para pular a verificação: `npm run dev -- --no-update`.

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
