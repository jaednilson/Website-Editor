# Briefing — Lock's Construction, LLC

> **Versão v01 · 15/12/2026** — gerado pelo questionário de briefing do editor. Sem IA: modelo fixo com as respostas.

## Instruções para a IA

- MODO: CRIAR DO ZERO. Escreva todos os textos novos a partir deste questionário; não é preciso aproveitar os textos que estão hoje no site (dados reais das respostas continuam valendo).
- IDIOMA: o site inteiro fica em Inglês (EUA) (escolhido no questionário, vale mesmo que o país sugira outro). As respostas deste questionário estão em PORTUGUÊS: traduza e adapte TODAS antes de usar — cidades e país, horários, nomes de serviços, textos de contato, botões e SEO. Nunca copie uma resposta em português para o site (ex. em inglês: "Georgia, Estados Unidos" → "Serving all of Georgia"; "Seg–Sex 8h–18h" → "Mon–Fri · 8 AM – 6 PM"). Revise também os textos que já estão no site (storage/content/*.json) — menu, botões, rótulos e mensagens do formulário, footer, Cookie Banner e SEO — e reescreva qualquer trecho em outro idioma. Em storage/content/site.json, defina "lang" com o código do idioma do site (BCP 47: "en-US") — usado no <html lang> pelo Google e pelos leitores de tela; é o ÚNICO campo de site.json que você altera.
- PÁGINA CONTACT (/contact): JÁ EXISTE no sistema (componente "contact" — topo "hero" e bloco "form", com formulário seguro e captcha). NÃO crie nem altere a página ou o código: preencha e revise os textos em contact.json:
  · "form.recipient" (e-mail que recebe as mensagens): contact@locksconstruction.net. Nunca escreva esse e-mail em textos da página.
  · "form.info": telefone (value só com números e +, ex.: +14045550123), e-mail, área atendida e horário; "form.social": links completos (https://) das redes sociais — só dados reais, no idioma do site.
  · "form.labels" (rótulos dos campos, botão e instrução do captcha), "form.services" (opções do campo serviço = os serviços do site), mensagens de sucesso e erro, título e subtítulo do topo e do formulário.
  · Menu: "Contact" → /contact; botões de orçamento/contato podem apontar para /contact quando fizer sentido. SEO próprio para a página (regras abaixo).
  · Não mexa em "form.captcha" (imagem e forma do captcha são escolhidas à mão no editor).
- Escreva o conteúdo (textos) de todas as páginas e seções do site a partir do projeto Website-Editor (https://github.com/jaednilson/Website-Editor), seguindo o MODO acima.
- NÃO altere o sistema do editor: nada de código, templates, componentes ou da forma como o editor está montado.
- NÃO crie páginas, blocos ou campos novos (nem a Contact: ela já existe): use apenas os campos que o editor já tem. Se o cliente precisar de algo que o sistema não oferece, apenas avise.
- NÃO defina estilos, cores, fontes nem imagens: isso é feito manualmente no editor.
- Textos e decisões em branco (slogan, descrições, serviços, processo, perguntas frequentes, tom, ação principal, SEO, páginas e menu): decida a melhor resposta para o segmento, o local e o público.
- FATOS em branco (nome da empresa, país, cidades, contatos, domínio, números, depoimentos, equipe, certificações, ano de fundação): use o dado REAL que já está no site (storage/content/*.json) — nunca apague um dado real. Se o site também não tiver (ou só tiver texto de exemplo), o fato não existe: nunca invente; desative o bloco correspondente (ele vira Faixa Fina no editor) ou simplesmente não mencione.
- Páginas e menu: o sistema serve a qualquer segmento. Se "Páginas" estiver em branco, escolha as páginas, os blocos ativos, a ordem e os nomes do menu mais adequados ao segmento, usando apenas as páginas e os blocos existentes.
- SEO de TODAS as páginas ativas, inclusive a Home — campos "seo.title" e "seo.description" de home.json (Banner › SEO), about.json, services.json e contact.json. Regras obrigatórias:
  · Título: de 50 a 60 caracteres (nunca mais de 60), único por página. Palavra-chave principal primeiro, depois a cidade/região, e o nome da empresa no fim após " | ". Ex. (52 caracteres): "Roofing & Siding Contractor in Atlanta, GA | Empresa".
  · Home: os serviços principais + a região + o nome da empresa (nunca só o nome da empresa).
  · Descrição: de 140 a 160 caracteres (nunca menos de 120 nem mais de 160), única por página. Diga o que a página oferece, onde (cidade/região), um diferencial real do questionário e termine com uma chamada para ação (com o telefone, se houver). Ex. (149 caracteres): "Roofing, siding, windows, doors and exterior painting across Georgia. Free, no-obligation estimates and quality materials. Call (404) 447-5196 today."
  · Use as palavras-chave e as cidades-alvo da seção SEO local (em branco: as do segmento e das cidades atendidas), de forma natural, sem repetir palavras. Não cite fatos que não estão no questionário.
  · CONTE os caracteres de cada título e descrição antes de entregar e ajuste até ficarem dentro dos limites. Mesmo no modo Manter e melhorar, reescreva o SEO atual que estiver fora desses limites ou genérico.
  · No fim da entrega, liste o SEO de cada página com a contagem de caracteres (ex.: "Home — título 58 · descrição 152").
- Entregue o conteúdo no formato dos arquivos storage/content/<componente>.json do projeto (mesmos campos que o editor já tem).

### Páginas e blocos que o sistema tem hoje

- Home (/): banner, services, about, projects, testimonials
- About (/about): hero, story, values, process, team
- Services (/services): hero, list, why, areas, faq
- Contact (/contact): hero, form
- Footer (global, em todas as páginas): chamada final + contatos
- Configurações do site (global, storage/content/site.json): cores, fontes e largura — NÃO alterar (feito à mão no editor); só o "lang" (idioma), como explicado acima

## 1. Empresa

- Modo dos textos: Criar do zero
- Nome da empresa: Lock's Construction, LLC
- Nome curto (como o cliente chama): Lock's
- Slogan ou frase de efeito: Building dreams
- Ramo / segmento: Specialists in residential and commercial remodeling
- Ano de fundação: 2020
- História curta: Lock's Construction is building dreams across Georgia, Tennessee and Alabama. We specialize in residential and commercial remodeling, transforming homes and businesses with quality craftsmanship and attention to detail. From kitchens and bathrooms to additions and full renovations for homes, offices and retail spaces, we handle every project from start to finish. We believe in honest communication, fair pricing and clean, organized job sites. Whether you're updating one room or reimagining your entire property, our team is ready to bring your vision to life. Call Lock's Construction today to schedule your estimate.
- Diferenciais (um por linha): (em branco — decida a melhor resposta)
- Licenças e certificações (uma por linha): (em branco — mantenha o dado real que já está no site; se não houver, não invente e não mencione)

## 2. Local de atuação

- País: Estados Unidos
- Idioma do site: Inglês (EUA)
- Estado / região: Georgia
- Cidade-sede: Marietta
- Cidades / regiões atendidas (uma por linha): Geórgia; Tennessee; Alabama

## 3. Contato

- Telefone (como deve aparecer): (404) 661 1692
- WhatsApp: (404) 661 1692
- E-mail: contact@locksconstruction.net
- Endereço: 726 Blackwell circle Marietta GA 30066
- Horário de atendimento: seg-sab 7am 5pm
- Formulário de contato no site: Sim
- E-mail que recebe as mensagens do formulário: contact@locksconstruction.net
- Redes sociais (uma por linha): https://www.instagram.com/locksconstruction/; https://www.facebook.com/locksconstruction/
- Perfil no Google (link): https://share.google/LYDFrrpZvXw8stIdo

## 4. Público e objetivo

- Cliente ideal: (em branco — decida a melhor resposta)
- Ação principal do site: Pedir orçamento
- Tom de voz dos textos: Profissional e próximo

## 5. Conteúdo

- Serviços / produtos: (em branco — decida a melhor resposta)
- Números da empresa: (em branco — mantenha o dado real que já está no site; se não houver ou for de exemplo, não invente: desative os números (Home › Sobre e About › Nossa história))
- Depoimentos reais (com autorização): (em branco — mantenha o dado real que já está no site; se não houver ou for de exemplo, não invente: desative o bloco Depoimentos (Home))
- Equipe: (em branco — mantenha o dado real que já está no site; se não houver ou for de exemplo, não invente: desative o bloco Equipe (About))
- Processo de trabalho (etapas): (em branco — decida a melhor resposta)
- Perguntas frequentes: (em branco — decida a melhor resposta)

## 6. SEO local

- Palavras-chave (uma por linha): (em branco — decida a melhor resposta)
- Cidades-alvo (uma por linha): (em branco — decida a melhor resposta)
- Concorrentes (sites, um por linha): (em branco — decida a melhor resposta)

## 7. Técnico

- Domínio: locksconstruction.net
- E-mail que recebe os contatos: contact@locksconstruction.net

## 8. Páginas

- Páginas e blocos ativos: (em branco — decida as páginas, os blocos ativos e os nomes do menu, só entre os que o sistema já tem)

## Respostas (JSON)

Bloco para leitura exata e para o botão "Abrir arquivo .md" do questionário.

<!-- briefing-json -->
```json
{
  "briefing": 1,
  "versao": 1,
  "answers": {
    "empresa": {
      "modo": "Criar do zero",
      "nome": "Lock's Construction, LLC",
      "nomeCurto": "Lock's",
      "slogan": "Building dreams",
      "ramo": "Specialists in residential and commercial remodeling",
      "fundacao": "2020",
      "historia": "Lock's Construction is building dreams across Georgia, Tennessee and Alabama. We specialize in residential and commercial remodeling, transforming homes and businesses with quality craftsmanship and attention to detail. From kitchens and bathrooms to additions and full renovations for homes, offices and retail spaces, we handle every project from start to finish. We believe in honest communication, fair pricing and clean, organized job sites. Whether you're updating one room or reimagining your entire property, our team is ready to bring your vision to life. Call Lock's Construction today to schedule your estimate."
    },
    "paginas": {},
    "local": {
      "pais": "Estados Unidos",
      "idiomaSite": "Inglês (EUA)",
      "estado": "Georgia",
      "cidade": "Marietta",
      "cidades": "Geórgia\nTennessee \nAlabama"
    },
    "contato": {
      "telefone": "(404) 661 1692",
      "whatsapp": "(404) 661 1692",
      "email": "contact@locksconstruction.net",
      "endereco": "726 Blackwell circle Marietta GA 30066",
      "horario": "seg-sab 7am 5pm",
      "formulario": "Sim",
      "emailFormulario": "contact@locksconstruction.net",
      "redes": "https://www.instagram.com/locksconstruction/\nhttps://www.facebook.com/locksconstruction/",
      "google": "https://share.google/LYDFrrpZvXw8stIdo"
    },
    "publico": {
      "acao": "Pedir orçamento",
      "tom": "Profissional e próximo"
    },
    "conteudo": {
      "numeros": [],
      "servicos": []
    },
    "tecnico": {
      "dominio": "locksconstruction.net",
      "emailContatos": "contact@locksconstruction.net"
    }
  }
}
```
