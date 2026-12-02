# REA-101 — Rebranding do Hub Community: identidade, navegações e página /marca

**Card:** REA-101 · **Data:** 2026-12-01 · **Status:** aguardando aprovação do Pedro (nada implementado)
**Opções de marca apresentadas:** https://claude.ai/artifact/Ds9EyCf2km2FV8AC2C4kme. O Pedro escolheu a **B, "Ponto de encontro"**.

## 1. Objetivo

Fazer do Hub Community **a casa brasileira, aberta e gratuita das comunidades de tecnologia**. A referência de
experiência é o meetup.com, o principal concorrente: aproveitamos o que funciona nele e fazemos melhor onde ele
cobra ou erra. A marca, as cores, o logo e o visual do Meetup ficam de fora, e nada dele é copiado.

Entregas:
1. Uma nova identidade: símbolo, logotipo, paleta, tipografia, tom de voz e componentes-chave.
2. Os tokens de tema aplicados ao front, no lugar das cores soltas.
3. As navegações principais redesenhadas, em etapas e em PRs separados.
4. Uma página pública `/marca` com os assets para download e o guia de uso.

## 2. Decisões tomadas

O Pedro pediu para seguir sempre a opção recomendada nas perguntas. A exceção foi a marca, que ele escolheu entre
3 opções.

| Pergunta | Decisão | Quem decidiu |
|---|---|---|
| Objetivo e público | Ser a casa aberta e gratuita das comunidades tech do Brasil. Público principal: quem participa dos eventos, pelo celular. Público secundário: quem organiza. | Recomendado |
| Logo: evolução ou novo? | Evolução ousada. A ideia de conversa e o verde ficam; os dois balões viram o símbolo "Ponto de encontro". | Pedro (opção B) |
| Personalidade e tom | Direto e animado, com fatos primeiro e o convite no fim. Acolhedor, de comunidade, tratando por "você". | Recomendado (o tom da opção B) |
| Paleta e tipografia | Jade, Sol e Tinta; Sora nos títulos e no logo, Inter no texto. O roxo sai da marca. | Pedro (opção B) |
| Claro e escuro | Os dois temas são de primeira classe. Tokens, contraste AA, logo e assets, a `/marca` e as telas aplicadas existem e são conferidos nos dois (§5, §6, §7, §8, §9). O padrão do app continua escuro. | Pedro (complemento) |
| Navegações a priorizar | 1) página do evento e inscrição; 2) home e descoberta; 3) comunidade; 4) perfil e "Minhas inscrições". A página `/marca` vem logo depois da identidade. | Recomendado |

## 3. Levantamento

### 3.1 O Hub hoje (main em `d620407`)

**Identidade**
- O logo atual são dois balões sobrepostos, um verde e um roxo, seguidos de "Hub" em verde e "Community" em roxo.
- Ele só existe em PNG: `public/images/logo-horizontal-raw.png` (503×88) e `logo-square.png`. Não há SVG.
- A fonte é a Inter, carregada pelo `next/font`.
- Os tokens são os do shadcn, em `globals.css`: o primário é `#10B981` e o secundário é `#8B5CF6`.
- **Contraste:** `#10B981` com texto branco dá 2,5:1, abaixo do mínimo AA (4,5:1). Os botões primários de hoje
  reprovam no WCAG.
- **Cores fora dos tokens:** 29 arquivos usam classes do Tailwind direto (`emerald-500` em 41 lugares,
  `green-600`, `violet-500`, `purple-*`…).
- **Assets do app desalinhados:**
  - o `manifest.json` usa `theme_color: #7c3aed`, que não é nenhuma cor do tema;
  - o mesmo valor está fixo no `<meta theme-color>` do `layout.tsx`;
  - `icon-192x192.png` e `icon-512x512.png` são, na verdade, JPEG de 1024×1024;
  - o favicon é o `logo-square.png`, um PNG de 394×372 com fundo preto.
- **Slogan:** a home diz "A plataforma para comunidades. Onde interesses se tornam conexões.", quase uma tradução
  do slogan do Meetup ("Where interests become friendships"). **Precisa sair.** A descrição "A casa open source
  da sua comunidade" é nossa e continua.

**Navegações** (detalhes por arquivo no relatório do levantamento):
- **Navegação global:** uma barra flutuante **embaixo**, também no desktop. Não há cabeçalho no topo.
  - No celular, a barra só tem ícones, sem rótulos.
  - O rodapé aponta para `/help` e `/contact`, que não existem (404).
- **Home:**
  - A busca procura só no título dos eventos.
  - As seções aparecem nesta ordem: Em andamento, Próximos, Comunidades, Passados.
  - Os cards não mostram preço, se o evento é online ou presencial, nem quantas pessoas vão.
  - Não há paginação.
  - Não há filtro de cidade, data, online/presencial ou gratuito em lugar nenhum.
  - `hero-section.tsx`, `search-and-filters.tsx` e `event-registration-form.tsx` não são usados.
- **`/communities`:** a busca e as tags **não filtram nada**. O `community-grid.tsx` usa um filtro fixo
  `title contains 'over'` e ignora `selectedTags`.
- **Página do evento:**
  - O título fica sobre a capa.
  - Há uma faixa com data, local e contadores.
  - O botão "Participar do Evento" aparece só no topo. Não há barra fixa no celular, e o botão não se repete
    depois da descrição.
  - A página não mostra preço nem lote, nem quantas pessoas vão. Não há mapa embutido, só um link.
  - "Compartilhar" só usa `navigator.share`, que não existe no desktop.
- **Inscrição** (`events/[id]/signup`, cerca de 1450 linhas):
  - As etapas são: seleção do lote, confirmação, processamento e sucesso. Eventos pagos ganham uma etapa de
    pagamento com Pix ou cartão.
  - A inscrição funciona sem login.
  - A tela de sucesso traz o QR de credenciamento, o botão de adicionar à agenda e a arte "eu vou".
  - Não há indicador de progresso.
- **Comunidade:**
  - "Participar da comunidade" só abre um link externo, normalmente de WhatsApp. Não dá para seguir nem ser
    membro dentro do Hub.
  - A contagem de membros é um campo estático.
- **Perfil:**
  - "Meus Eventos" lista a **agenda salva**, não as inscrições.
  - Não há lugar com ingresso, QR, pagamento ou certificados; o QR só aparece reabrindo `/signup` de cada evento.
  - A query `MY_SIGNUPS` existe no front, mas **o BFF ainda não tem `mySignups`**. Também não existe no BFF
    nenhuma contagem pública de inscritos.

### 3.2 O Meetup (dez/2026)

Fontes: páginas públicas abertas sem login e a ajuda e o blog do Meetup. O Meetup monta parte da página do evento
no navegador, então itens marcados com * vêm de fontes secundárias.

| Fluxo | O que funciona | Onde dá para fazer melhor |
|---|---|---|
| Descoberta | Cards com prova social (avatares, "407 attendees", nota da comunidade). Selos de Online/Híbrido, recorrência e lista de espera. Busca começa na cidade da pessoa. | A busca não fica visível na home. Distância em milhas. Não dá para ordenar. A home repete os mesmos eventos. |
| Página do evento | Quem organiza aparece logo abaixo do título. Híbrido aparece com clareza. O link online só aparece para quem se inscreveu. Sugere eventos parecidos. Barra fixa com "Attend"*. | Sem JavaScript não aparece nem o botão nem a prova social. "Adicionar à agenda" só chega pelo e-mail. A lista de participantes é paga (Meetup+). A programação vira texto solto. |
| Inscrição (RSVP) | Um clique para se inscrever. A lista de espera anda sozinha*. A agenda é sincronizada pelo e-mail*. | Membros pagos passam na frente na lista de espera. Perguntas na inscrição só no plano Pro. QR de credenciamento só em 2026. |
| Comunidade (grupo) | Nota, avaliações e selo "Super Organizer" geram confiança. Mostra eventos passados e uma prévia dos membros. | A lista de membros e as mensagens são pagas. |
| Perfil e "Your events" | Abas Próximos e Passados. | O perfil é raso; o próprio Meetup prometeu melhorá-lo em 2026. |
| Modelo | — | Organizador paga até cerca de US$ 215/ano. O plano grátis aceita no máximo 10 participantes. Há anúncios. Trustpilot 3,7, com 54% de notas 1. |

**Onde o Hub ganha:**
- busca na home;
- botão de inscrição e prova social prontos já na página que vem do servidor;
- lista de participantes e lista de espera por ordem de chegada, de graça;
- QR de credenciamento, arte "eu vou" e certificados, que o Hub **já tem**;
- programação e palestrantes como dados estruturados;
- português, datas brasileiras e km;
- sem anúncios e sem cobrança de quem participa.

## 4. Identidade

### 4.1 Posicionamento e slogan

- **Promessa:** "A casa open source da sua comunidade". É a descrição atual, mantida como slogan oficial.
- **Título da home** (substitui o texto copiado): "Encontre sua comunidade. Apareça no próximo encontro."
- **Princípios de experiência:** fatos antes de adjetivos; o próximo passo sempre visível; nada pago para quem
  participa; português do Brasil de verdade (datas, moeda, distância).

### 4.2 Símbolo "Ponto de encontro"

- **Desenho:** dois arcos grossos voltados um para o outro, como dois balões de conversa vistos de lado, com um
  ponto amarelo no centro. A ideia é de pessoas reunidas em volta de algo.
- **Geometria base** (viewBox 84×84, a mesma do conceito aprovado):
  - cada arco tem raio 28 e traço 11 com pontas arredondadas;
  - cada arco termina numa "cauda" de balão, o arco esquerdo embaixo e o direito em cima;
  - o ponto central tem raio 9;
  - o arquivo-fonte guarda os traços **convertidos em contorno** (paths preenchidos), para não depender do
    renderizador.
- Antes de exportar há uma rodada de **ajuste óptico**: equilibrar a espessura das caudas e centralizar
  visualmente o ponto. A geometria e a proporção não mudam.
- **Cores do símbolo:**
  - Arcos em Jade (`#00875A`) em fundo claro, ou em Jade vivo (`#00C27C`) em fundo escuro.
  - Ponto sempre em Sol (`#FFB800`).
  - Versão monocromática: tudo Tinta, tudo branco ou tudo Jade. Serve para impressão de uma cor, carimbos,
    bordado e camisetas.
- **Ícone do app, versão escura** (para lojas, telas e materiais de fundo escuro): arcos Jade vivo e ponto Sol
  sobre um quadrado Noite.
- **Ícone do app, versão principal:** os arcos brancos e o ponto Sol sobre um quadrado Jade (`#00875A`) com
  cantos de 22,5%. Na
  versão *maskable*, o símbolo ocupa no máximo 60% do lado, dentro da zona segura.

### 4.3 Logotipo

- "hub community", tudo em minúsculas, em **Sora SemiBold**. O espaçamento entre letras é −0,03em e a cor é Tinta
  (ou branco em fundo escuro).
- No arquivo-fonte, o texto é convertido em contorno.
- **Assinaturas:**
  - horizontal: o símbolo à esquerda, com espaço de ¼ da altura do símbolo entre ele e o texto;
  - vertical: o símbolo em cima e o texto embaixo, centralizado;
  - o símbolo sozinho.
- **Área de proteção:** em volta da assinatura, um espaço livre igual ao diâmetro do ponto × 2.
- **Tamanho mínimo:**
  - símbolo: 16 px na tela (favicon) ou 6 mm impresso;
  - assinatura horizontal: 96 px de largura ou 25 mm.
- **Não pode:**
  - esticar ou distorcer;
  - trocar as cores fora das combinações acima, ou pintar o ponto de outra cor que não o Sol (fora das versões
    monocromáticas);
  - recolocar o roxo antigo;
  - aplicar sombra, contorno ou gradiente;
  - colocar sobre foto sem contraste;
  - girar;
  - reescrever o nome em outra fonte ou com maiúsculas ("Hub Community" segue certo **no texto corrido**; o
    logotipo é que fica em minúsculas).

### 4.4 Paleta

**Cores da marca.** São as mesmas nos dois temas; o que muda de um tema para o outro é o papel de cada uma (§5).

| Nome | HEX | HSL | Uso |
|---|---|---|---|
| Jade | `#00875A` | `160 100% 26%` | Ação no tema claro: botões com texto branco (4,56:1). Arcos do símbolo em fundo claro. |
| Jade escuro | `#00704B` | `160 100% 22%` | Texto e links na cor da marca no tema claro: 6,1:1 no branco e 5,6:1 na Névoa. |
| Jade vivo | `#00C27C` | `158 100% 38%` | Ação no tema escuro: botões com texto Tinta (8,0:1). Texto e links no escuro (8,0:1 na Noite). Arcos do símbolo em fundo escuro. **Nunca** com texto branco. |
| Sol | `#FFB800` | `43 100% 50%` | O ponto do símbolo, selos e realces. No tema claro, **nunca é cor de texto**. No escuro pode ser texto (10,8:1 na Noite). Texto sobre Sol é sempre Tinta (10:1). |
| Tinta | `#0E1A2B` | `215 51% 11%` | Texto no tema claro. Texto sobre Jade vivo e sobre Sol. |
| Névoa | `#EEF6F2` | `150 31% 95%` | Superfície suave no tema claro e texto principal opcional no escuro. |
| Noite | `#0B1220` | `220 49% 8%` | Fundo do tema escuro e fundo do símbolo em versão escura. |
| Céu | `#5AB4E8` | `202 75% 63%` | Só em gráficos e ilustrações. |

O vermelho de erro (`destructive`) continua o do shadcn no escuro e fica um pouco mais escuro no claro, para passar no AA (§5.1). O roxo `#8B5CF6` sai da marca. Os
gráficos (`--chart-1..5`) usam Jade, Sol, Céu, Jade vivo e Tinta no claro, e Jade vivo, Sol, Céu, Névoa e Jade no
escuro.

> **Por que existe o Jade escuro.** O Jade como texto sobre a Névoa dá 4,1:1, abaixo do AA. Botões continuam
> Jade com texto branco (4,56:1). Texto na cor da marca, no tema claro, é sempre o Jade escuro. O token
> `--primary-text` (§5) cuida disso, e ninguém escolhe a cor na mão.

### 4.5 Tipografia

- **Sora** (600 e 700): títulos, números grandes (data, preço) e o logotipo.
- **Inter** (400, 500 e 600): todo o texto corrido e a interface.
- As duas vêm do `next/font/google`, expostas como `--font-display` e `--font-sans`, e viram `font-display` e
  `font-sans` no Tailwind.
- **Escala:**
  - títulos: 40 px na página e 28 px na seção (Sora 700, espaçamento −0,02em);
  - card: 18 px (Sora 600);
  - texto: 16 px; meta: 14 px; legenda: 13 px. Nada abaixo de 13 px.
- As fontes cursivas de assinatura do certificado continuam como estão.

### 4.6 Tom de voz

**Direto e animado.** Fatos primeiro (data, lugar, quanto custa, quantos vão), convite no fim. Tratamento por
"você".

| Faça | Evite |
|---|---|
| "13 de dezembro, Anápolis. 42 pessoas já vão. Você vem?" | "Venha participar deste incrível evento!" |
| "Inscrição confirmada. Seu QR está em Minhas inscrições." | "Sucesso! Operação realizada." |
| "Não achamos eventos em Goiânia esta semana. Veja os online." | "Nenhum resultado encontrado." |
| "Gratuito · 18 vagas" | "GRÁTIS!!! CORRE!!!" |

Erros técnicos não aparecem para quem participa. "Não foi possível conectar ao servidor GraphQL" vira "Não
conseguimos carregar os eventos agora. Tente de novo em instantes.", com um botão "Tentar de novo".

### 4.7 Componentes-chave

- **Botão primário:** formato pílula (`rounded-full`), 44 px de altura, `bg-primary` (Jade no claro, Jade vivo com
  texto Tinta no escuro). Há um botão secundário com
  contorno Tinta e um "fantasma" para ações de baixo peso.
- **Bloco de data:** dia em Sora 700 grande, mês e dia da semana em versalete. Aparece sobre a capa no card e na
  página do evento.
- **Selos:** "Gratuito" (Sol), "Online", "Presencial" e "Híbrido" (Névoa com Tinta), "Últimas vagas" (Sol) e
  "Acontecendo agora" (Jade vivo, com ponto pulsando).
- **Bloco "Organizado por":** avatar da comunidade, nome, número de eventos e uma ação ("Ver comunidade" agora,
  "Seguir" quando existir).
- **Barra de inscrição fixa (celular):** preço ou "Gratuito", vagas e o botão primário. Ela fica **acima** da
  barra de navegação inferior e respeita a área segura.
- **Iconografia:** Lucide, como hoje, com traço 2 e 16 ou 20 px. Sem emoji na interface; emoji só em texto livre
  escrito por quem organiza.
- **Raio:** `--radius` passa para `0.75rem` nos cards. Os botões usam pílula.

## 5. Tokens e tema: claro e escuro

Os dois temas são de primeira classe. Todo token tem valor nos dois, todo par de texto e fundo passa no AA nos
dois, e toda tela é conferida nos dois. O padrão do site continua escuro (`defaultTheme="dark"`, com
`enableSystem`), e o seletor de tema continua no perfil.

### 5.1 Tokens

Valores em HSL, como o shadcn usa, em `:root` (claro) e `.dark` (escuro).

| Token | Claro | Escuro |
|---|---|---|
| `--background` | branco `0 0% 100%` | Noite `220 49% 8%` |
| `--foreground` | Tinta `215 51% 11%` | `213 35% 95%` (`#EEF2F7`) |
| `--card` / `--popover` | branco `0 0% 100%` | `219 42% 12%` (`#121B2C`) |
| `--card-foreground` | Tinta | `213 35% 95%` |
| `--primary` (fundo do botão) | Jade `160 100% 26%` | Jade vivo `158 100% 38%` |
| `--primary-foreground` | branco `0 0% 100%` | Tinta `215 51% 11%` |
| `--primary-text` (**novo**: texto e link na cor da marca) | Jade escuro `160 100% 22%` | Jade vivo `158 100% 38%` |
| `--secondary` / `--muted` / `--accent` | Névoa `150 31% 95%` | `214 45% 15%` (`#152238`) |
| `--secondary-foreground` / `--accent-foreground` | Tinta | `213 35% 95%` |
| `--muted-foreground` | `212 15% 38%` (`#526070`) | `214 19% 67%` (`#9AA8BA`) |
| `--highlight` (**novo**: Sol) | `43 100% 50%` | `43 100% 50%` |
| `--highlight-foreground` (**novo**) | Tinta | Tinta |
| `--border` / `--input` | `212 24% 91%` (`#E3E8EE`) | `218 33% 18%` (`#1F2A3D`) |
| `--ring` | Jade | Jade vivo |
| `--destructive` / `-foreground` | `0 72% 45%` / `210 40% 98%` (o vermelho padrão do shadcn dá 3,8:1 e reprova) | o do shadcn de hoje: `0 62.8% 30.6%` / `210 40% 98%` |
| `--sidebar-*` (admin) | `--sidebar-background` `150 20% 97%`; o resto segue os tokens acima | `--sidebar-background` `220 45% 10%`; o resto segue os tokens acima |

### 5.2 Contraste (WCAG 2.1 AA: 4,5:1 para texto, 3:1 para texto grande e ícones)

| Par | Claro | Escuro |
|---|---|---|
| texto / fundo | Tinta / branco: 17,6 | `#EEF2F7` / Noite: 16,6 |
| texto / card | Tinta / branco: 17,6 | `#EEF2F7` / `#121B2C`: 15,2 |
| texto secundário / fundo | `#526070` / branco: 6,4 | `#9AA8BA` / Noite: 7,8 |
| texto secundário / superfície | `#526070` / Névoa: 5,8 | `#9AA8BA` / `#152238`: 6,6 |
| botão primário | branco / Jade: 4,56 | Tinta / Jade vivo: 8,0 |
| texto da marca / fundo | Jade escuro / branco: 6,1 | Jade vivo / Noite: 8,0 |
| texto da marca / superfície | Jade escuro / Névoa: 5,6 | Jade vivo / `#152238`: 6,8 |
| selo Sol | Tinta / Sol: 10,1 | Tinta / Sol: 10,1 |
| erro | texto claro / `0 72% 45%`: 5,6 | texto claro / `0 62.8% 30.6%`: 8,1 |
| anel de foco / fundo (3:1) | Jade / branco: 4,56 | Jade vivo / Noite: 8,0 |

Os números acima foram calculados à mão para esta spec. A fonte de verdade é o teste da §9, que recalcula todos os
pares a partir de `src/lib/brand.ts` e falha abaixo do limite. Um token novo só entra junto com o seu par na
tabela do teste.

**Regras que nascem do contraste:**
- No tema claro, o Sol nunca é cor de texto. Ele é sempre fundo, com texto Tinta.
- Jade vivo nunca leva texto branco.
- Texto na cor da marca usa sempre `text-primary-text`, e nunca `text-primary`. Um teste do Vitest
  procura a classe `text-primary` sem sufixo em `src/` e falha se achar (§9).

### 5.3 Para conectar ao tema

- `globals.css` troca os valores de `:root` e `.dark` pelos da §5.1.
  - Entra também uma classe `.light` com os mesmos valores do `:root`. Ela permite mostrar um bloco claro dentro
    da página escura, e a `/marca` usa isso para mostrar os dois temas lado a lado (§7).
- `tailwind.config.ts`:
  - `colors.primary.text` passa a ler `--primary-text`.
  - `colors.highlight`;
  - `colors.brand.{jade, 'jade-vivo', sol, tinta, nevoa, noite}`, para os raros usos de cor da marca que não são
    papel de tema (ilustração, arte);
  - `fontFamily.sans` e `fontFamily.display` apontando para as variáveis das fontes.
- **Fonte única de verdade:** um novo `src/lib/brand.ts`, puro e sem React, com a paleta (hex, hsl, rgb, nome e
  uso), a lista de assets para download e a função `contrastRatio(hexA, hexB)`. A página `/marca` e os testes leem
  daí.
- **Migração:** os 29 arquivos com `emerald-*`, `green-*`, `violet-*` e `purple-*` passam a usar tokens
  (`bg-primary`, `text-primary-text`, `bg-highlight`…). Cada troca é conferida nos dois temas, porque uma classe
  fixa como `text-emerald-600` hoje pode estar "funcionando" só num deles.
  - Estados semânticos de sucesso e erro que não são marca, como o verde de "pago" no admin, ficam com
    `text-green-700`/`text-red-…` e levam um comentário.
  - Fica um teste que falha se aparecer `emerald-`, `violet-` ou `purple-` em `src/` (fora de
    `components/ui/chart`, se precisar).
- `theme-color`:
  - no layout vêm duas tags `<meta name="theme-color">` com `media`: branco com `(prefers-color-scheme: light)` e
    Noite `#0B1220` com `(prefers-color-scheme: dark)`;
  - o `manifest.json` usa Noite (`theme_color` e `background_color`), porque o padrão do app é escuro.
- A barra de status do PWA no iOS (`statusBarStyle: 'black-translucent'`) continua, e é conferida nos dois temas.

## 6. Assets

**Onde ficam e como são gerados**
- **Fontes:** SVGs escritos à mão e revisados, em `brand/source/`, na raiz do repositório e fora de `public/`.
  - `simbolo.svg` traz os traços originais.
  - A fonte Sora, sob a licença SIL OFL, fica em `brand/fonts/` junto com o `OFL.txt`.
- **Gerador:** um script, `scripts/brand/export.mjs`, que roda com `pnpm brand:export` e grava os arquivos
  gerados em `public/brand/`. Ele:
  1. converte o texto do logotipo em contorno, com `opentype.js` e a Sora SemiBold;
  2. converte em contorno os traços do símbolo;
  3. grava os SVGs finais;
  4. gera os PNGs com `@resvg/resvg-js`;
  5. monta `public/brand/hub-community-marca.zip` com `jszip` (já é dependência) e um `LEIA-ME.txt` com o resumo
     do guia.
- `opentype.js` e `@resvg/resvg-js` entram como **devDependencies**. Os arquivos gerados são commitados; o build
  não roda o script.

**Arquivos em `public/brand/`.** Toda peça colorida existe em duas versões:
- **`-claro`**, para usar sobre fundo claro: arcos Jade, texto Tinta;
- **`-escuro`**, para usar sobre fundo escuro: arcos Jade vivo, texto branco.

Em todas, o fundo é transparente e o ponto é Sol.

| Peça | Versões | Formatos |
|---|---|---|
| `hub-simbolo` | `-claro`, `-escuro`, `-mono-tinta`, `-mono-branco` | SVG, PNG 512, PNG 1024 |
| `hub-logo-horizontal` | `-claro`, `-escuro`, `-mono-tinta`, `-mono-branco` | SVG, PNG com 2000 px de largura |
| `hub-logo-vertical` | `-claro`, `-escuro` | SVG, PNG com 1200 px de largura |
| `hub-icone-app` | `-claro` (quadrado Jade, arcos brancos), `-escuro` (quadrado Noite, arcos Jade vivo) | SVG, PNG 1024 |
| `hub-og-padrao` | `-claro` (fundo branco), `-escuro` (fundo Noite) | PNG 1200×630 |
| `hub-cores` | os tokens dos dois temas (§5.1), com nome, HEX, RGB e HSL | `hub-cores.json` e `hub-cores.css` (`:root` e `.dark`) |
| `hub-community-marca.zip` | tudo o que está acima, separado nas pastas `claro/`, `escuro/` e `mono/`, mais o `LEIA-ME.txt` | ZIP |

**Ícones do app e do Next**
- `src/app/icon.svg` é o favicon vetorial e se adapta ao tema do sistema. Dentro do SVG, uma regra
  `@media (prefers-color-scheme: dark)` troca os arcos de Jade para Jade vivo. O Sol não muda.
- `src/app/apple-icon.png` tem 180×180 e usa o ícone `-claro`. O iOS não troca o ícone conforme o tema, e o
  quadrado Jade funciona nos dois.
- Os ícones do manifest são PNGs de verdade, todos do ícone `-claro`: 192 e 512 `any`, mais 192 e 512 `maskable`,
  gerados pelo mesmo script.
- `metadata.icons` deixa de apontar para `logo-square.png`.
- A imagem OG padrão usada nos metadados do site é a `-escuro`, a cara do app. A `-claro` vai no kit.

**Componente React**
- `src/components/brand/hub-logo.tsx`: `<HubLogo variant="horizontal" | "symbol" | "vertical" tone="auto" |
  "light" | "dark" | "mono" />`, com SVG inline e `aria-label="Hub Community"`.
- **`tone="auto"`** (padrão) segue o tema ativo, sem JavaScript: arcos em `fill-primary`
  (Jade no claro, Jade vivo no escuro, iguais aos assets `-claro` e `-escuro`), texto em `currentColor` e ponto sempre Sol.
  - Ver o logo no claro exige trocar o tema na tela. A primeira renderização vem certa porque a classe `.dark` é
    aplicada pelo `next-themes` antes de pintar.
- **`tone="light"` / `"dark"`** fixam a versão, para fundos que não seguem o tema (a capa de um evento, a
  `/marca`).
- A navegação, o rodapé e as telas de login passam a usar o componente.

**O que sai**
- `logo-horizontal-raw.png`, `logo-square.png`, `placeholder-logo.*` e as imagens de exemplo não usadas.
- Antes de apagar, um `grep` confirma que ninguém usa os arquivos, incluindo e-mails do BFF, que podem apontar
  para a URL pública do logo. Se o BFF usar algum, o arquivo antigo fica até o BFF ser atualizado.

## 7. Página pública `/marca`

- **Rota:** `src/app/marca/page.tsx`. É um componente de servidor, estático, com `metadata` própria (título "Marca
  Hub Community" e a imagem OG padrão nova).
- **Links para a página:** um item "Marca" no rodapé e um link na página Sobre.
- **Seções, nesta ordem:**
  1. **Topo:**
     - o símbolo grande;
     - "Marca Hub Community";
     - a frase "Assets e regras para falar do Hub nos seus eventos, posts e materiais";
     - o botão primário "Baixar kit completo (.zip)".
  2. **Logo:**
     - um card por assinatura (horizontal, vertical, símbolo e ícone), dividido em duas metades: a versão
       `-claro` sobre fundo branco e a versão `-escuro` sobre Noite;
     - as duas metades aparecem **sempre**, seja qual for o tema do site;
     - em cada metade, botões "SVG" e "PNG", que são links diretos para `/brand/...` com o atributo `download`;
     - as versões mono vêm numa linha à parte.
  3. **Área de proteção e tamanho mínimo:** um desenho com as medidas da §4.3.
  4. **Usos corretos e incorretos:** uma grade de exemplos "Faça" e "Não faça", desenhados em SVG a partir do
     próprio logo.
  5. **Cores:**
     - as cores da marca (§4.4) em amostras com nome, HEX, RGB, HSL e uso;
     - um botão "Copiar" em cada valor, que copia para a área de transferência e mostra um toast;
     - uma tabela de **tokens nos dois temas**, com as colunas "Claro" e "Escuro" (§5.1);
     - a tabela de contraste nos dois temas (§5.2), com os números calculados na hora pela `contrastRatio` e um
       selo AA ou AAA;
     - as regras ("Sol nunca como texto no claro", "Jade vivo nunca com texto branco").
  6. **Tipografia:**
     - um exemplo de Sora e um de Inter, com a escala;
     - links para as duas fontes no Google Fonts;
     - a licença OFL.
  7. **Tom de voz:** os princípios e a tabela "Faça / Evite" da §4.6.
  8. **Aplicações:**
     - os componentes reais renderizados: card de evento, selos, botão e barra de inscrição;
     - um mini topo da página do evento, como no celular;
     - tudo **lado a lado nos dois temas**, um bloco com a classe `.light` e outro com `.dark` (§5.3);
     - os mesmos componentes do app, sem cópia, para que a `/marca` mostre sempre o tema real.
  9. **Como citar:**
     - o nome se escreve "Hub Community" no texto;
     - o logotipo é que vem em minúsculas;
     - "Feito com Hub Community" é opcional;
     - contato para dúvidas.
- **Comportamento:**
  - a página funciona sem login;
  - ela segue o tema do site como qualquer outra página. As seções 2, 5 e 8 mostram os dois temas ao mesmo tempo,
    de propósito;
  - ela lê tudo de `src/lib/brand.ts`, sem duplicar valores.
- **Animações:** só as de entrada que o projeto já usa (`FadeIn`), respeitando `prefers-reduced-motion`.

## 8. Navegações, em etapas

**Critério de pronto de toda etapa:**
- todas as telas que a etapa toca foram conferidas no **claro e no escuro**, no celular (390 px) e no desktop
  (1280 px);
- as capturas estão no PR;
- nenhum texto fica abaixo do AA, em nenhum dos dois temas.

Cada etapa é um PR separado, a partir da `main` atualizada. Nenhuma etapa faz merge nem deploy sem o Pedro
autorizar.

### Etapa 1 — Identidade e tokens (só front)

- Fontes, tokens, `HubLogo`, assets, script de exportação, favicon, manifest e `theme-color`.
- A migração dos 29 arquivos.
- O título da home trocado (§4.1).
- Os links quebrados do rodapé: `/help` e `/contact` viram o e-mail de contato e o link do GitHub. Não serão
  criadas páginas novas.
- Mensagens técnicas de erro trocadas por textos no tom de voz (§4.6).

### Etapa 2 — Página `/marca` (só front)

A página da §7, com teste de renderização.

### Etapa 3 — Página do evento e inscrição

**Página do evento** (`event-details.tsx`):
- **Novo topo:**
  - a capa sem texto por cima, com o bloco de data sobre ela;
  - depois o título, o selo de formato, a data e o horário completos, o local e "Organizado por"
    (as comunidades).
- **Resumo da inscrição** logo abaixo: "Gratuito", ou "A partir de R$ X" com o lote atual (os dados de produtos e
  lotes já existem na página de inscrição), mais as vagas quando houver limite.
- **Botão de inscrição:**
  - o botão primário continua no topo;
  - no celular, há uma **barra fixa**: preço, vagas e "Quero ir" (ou "Ver minha inscrição" para quem já se
    inscreveu);
  - no desktop, um card lateral fixo (`sticky`) com as mesmas informações, numa coluna à direita a partir de
    1024 px;
  - o botão se repete depois da descrição.
- **"Quem vai":**
  - o número de inscritos confirmados, mostrado só a partir de 10;
  - **depende do BFF:** um campo público `signups_count` no evento, contando só inscrições confirmadas. Sem o
    campo, o bloco não aparece.
- **Mapa:**
  - "Ver no mapa" abre um mapa embutido do Google Maps (iframe sem chave) só depois de um clique, porque o
    iframe grava cookies e o consentimento de cookies do Hub vale;
  - o link externo continua.
- **Compartilhar:** `navigator.share` quando existir; senão, um menu com "Copiar link", WhatsApp e LinkedIn.
- **Programação:** sem mudança de estrutura, só o tema novo.
- **Eventos parecidos:** no fim da página, "Mais eventos de \<comunidade\>", usando a query de eventos que já
  existe.

**Inscrição:**
- um indicador "Etapa 1 de 3" (ou "de 4" em evento pago) no topo;
- os mesmos campos de hoje;
- textos no tom de voz;
- a tela de sucesso termina com "Ver em Minhas inscrições" (na Etapa 6) e mantém o QR, o botão da agenda e a arte.
- **Sem reescrever a máquina de estados.** O arquivo de cerca de 1450 linhas ganha só componentes visuais
  extraídos (cabeçalho, indicador de etapa, resumo), com testes.

### Etapa 4 — Home, descoberta e navegação global

**Navegação global:**
- **Desktop (≥ 1024 px):** um cabeçalho fixo no topo com o logo, a busca e os links Eventos, Comunidades e Sobre,
  mais "Entrar" ou o avatar.
- **Celular:** a barra inferior ganha **rótulos**: Início, Eventos, Comunidades, Inscrições (logado) e Perfil ou
  Entrar.
- A barra flutuante de baixo deixa de existir no desktop.

**Home:**
- **Topo:**
  - o título novo;
  - a busca (título, comunidade e cidade);
  - um seletor de cidade (lista vinda das cidades dos eventos, com "Online" como opção);
  - os atalhos "Esta semana", "Gratuitos", "Online" e "Presencial".
- **Depois, nesta ordem:**
  1. "Acontecendo agora";
  2. "Próximos eventos", agrupados por "Esta semana" e "Mais adiante";
  3. "Comunidades em destaque" (6, com link "Ver todas");
  4. "Eventos passados" (6, com "Ver todos").

**Card de evento novo:**
- a capa com o bloco de data;
- os selos de formato e "Gratuito";
- o título em Sora;
- o horário e a cidade;
- "por \<comunidade\>";
- o número de quem vai, quando o BFF tiver o campo.

**`/events`:**
- os filtros acima, guardados na **URL** (`?cidade=&quando=&formato=&preco=&q=`), para que um link com filtro
  possa ser compartilhado;
- a filtragem roda no cliente, sobre a lista que já é baixada inteira hoje;
- "Carregar mais" de 12 em 12 no cliente;
- a paginação no servidor fica para quando o BFF aceitar.

**`/communities`:**
- corrigir o filtro fixo `'over'` e passar a usar a busca e as tags de verdade;
- o card da comunidade fica com o mesmo visual do card de evento.

**Limpeza:** apagar os componentes não usados (`hero-section`, `search-and-filters` e `event-registration-form`).

### Etapa 5 — Página da comunidade

- **Topo:** a capa, o nome, a cidade, o número de membros e de eventos, e os organizadores com avatar.
- **O botão de participação ganha o nome do destino.** "Participar da comunidade" vira "Entrar no grupo do
  WhatsApp" quando o link for de WhatsApp, ou "Acessar a comunidade" nos outros casos.
  - Seguir a comunidade dentro do Hub, com aviso de evento novo, **não entra aqui**. Depende de backend e de BFF
    e vira outro card.
- **Ordem:**
  1. o próximo evento em destaque, com o card grande e o botão de inscrição;
  2. os outros próximos eventos;
  3. "Sobre";
  4. os eventos realizados.
- **Eventos realizados:** cada um mostra o número de presentes e links para os materiais (slides e gravação),
  quando a palestra tiver.
- **Compartilhar:** o mesmo menu com alternativa no desktop da Etapa 3.

### Etapa 6 — Perfil e "Minhas inscrições"

- **Nova rota `/minhas-inscricoes`:**
  - abas "Próximas", "Passadas" e "Pagamentos pendentes";
  - cada inscrição mostra o evento, a data, o lote, o status do pagamento, o botão "Ver QR" (que abre o QR de
    credenciamento já existente num diálogo), "Adicionar à agenda", "Certificado" (quando o evento acabou e
    existe certificado) e "Gerar arte".
- **Depende do BFF:** a query `mySignups`. O front já tem `MY_SIGNUPS`, com `id`, `product_name`,
  `payment_status`, `holds_place` e `event {…}`. Para o QR e o certificado, a query precisa ganhar o `code` da
  inscrição e o código do certificado, se houver. Esse trabalho vira um card do BFF.
  - Sem a query, a rota mostra "Em breve" e não fica na navegação.
- **`/profile`:**
  - "Meus Eventos" passa a se chamar "Agenda salva" e fica abaixo;
  - no topo, um atalho "Minhas inscrições (N)".
- **Navegação:** "Inscrições" entra na barra inferior do celular e no menu do avatar.

### Fora do escopo deste ciclo

- seguir comunidades e ser membro dentro do Hub;
- lista de espera;
- mensagens entre membros;
- avaliações de comunidades;
- recomendação personalizada;
- paginação no servidor;
- mudanças no admin, além dos tokens e do logo, que mudam o admin junto;
- os e-mails do BFF com a marca nova, que ficam num card do BFF depois da Etapa 1;
- a arte "eu vou" e o certificado com a marca nova. Hoje os dois usam as cores e os modelos de cada evento; só o
  logo do Hub, onde aparecer, é trocado na Etapa 1.

### Cards a abrir depois da aprovação

- **BFF:** campo público `signups_count` no evento (inscrições confirmadas), para a Etapa 3 e a Etapa 4.
- **BFF:** query `mySignups`, com o código da inscrição e o do certificado, para a Etapa 6.
- **BFF:** e-mails transacionais com o logo e as cores novos.
- **Backend e BFF:** seguir uma comunidade e receber aviso de evento novo, num ciclo futuro.

## 9. Testes e verificação

- **Vitest:**
  - `contrastRatio` e o teste de que todo par texto/fundo usado nos tokens passa no AA, nos dois temas;
  - `brand.ts` lista só arquivos que existem em `public/brand/`;
  - nenhuma classe `emerald-`, `violet-` ou `purple-` em `src/`, e nenhuma `text-primary` sem sufixo;
  - os tokens de `globals.css` (`:root`, `.light` e `.dark`) batem com `src/lib/brand.ts` (o teste lê o CSS);
  - cada variante do `HubLogo` renderiza com o `aria-label` e com as cores certas nos tons `light`, `dark` e `mono`;
  - a página `/marca` renderiza todas as seções e os links de download;
  - os filtros de `/events` lidos da URL e aplicados (função pura em `src/lib/event-filters.ts`);
  - o filtro de `/communities` corrigido;
  - os componentes extraídos da inscrição (indicador de etapa e resumo);
  - a barra fixa de inscrição: mostra o preço, mostra "Ver minha inscrição" para quem já se inscreveu e some
    quando o evento acabou.
- **Visual:**
  - capturas de antes e depois em `docs/screenshots/REA-101/<etapa>/`, nas quatro combinações:
    `celular-claro`, `celular-escuro`, `desktop-claro` e `desktop-escuro` (padrão do REA-14);
  - o tema é trocado pelo seletor do perfil, e também pelo tema do sistema com o seletor em "Sistema";
  - a `/marca` ganha capturas próprias nos dois temas.
- **Em cada PR:** `pnpm test` e `pnpm build`.
- O deploy de cada etapa só acontece com autorização do Pedro.

## 10. Riscos

- **Tema padrão escuro:** quase toda a interface é vista no escuro, então o Jade vivo com texto Tinta precisa
  ficar bom em todos os botões. O teste de contraste cobre a regra; a revisão visual cobre o resto.
- **Reconhecimento:** quem conhece os balões roxo e verde pode estranhar. A `/marca` explica a mudança, e o
  símbolo mantém o verde e a ideia de conversa.
- **Arquivo de inscrição grande:** mexer nele pode quebrar pagamentos. Por isso a Etapa 3 só extrai componentes
  visuais e mantém os testes que já existem.
- **Barra fixa e barra de navegação disputando o rodapé do celular:** as duas ficam num mesmo contêiner fixo,
  conferido no iPhone (área segura) e no PWA instalado (`pwa-bottom-offset`).
- **Assets antigos usados fora do front:** verificar o BFF e os e-mails antes de apagar (§6).
