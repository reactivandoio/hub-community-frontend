# Autoatendimento de comunidades (REA-111)

**Data:** 2026-12-02
**Status:** Aguardando aprovação do Pedro (PR só com documentos)
**Card:** REA-111, "Autoatendimento de comunidades: qualquer usuário cadastra e gerencia a própria comunidade e convida community managers"
**Repositórios:** `hub-community-backend` (Strapi 5.23.5), `hub-community-bff` (GraphQL), `hub-community-frontend` (Next.js 16). A spec fica no front, como as anteriores; as mudanças dos outros dois estão nas seções próprias.

## Problema

Hoje só o admin cria comunidade, e só ele convida ou remove organizadores. Quem chega ao Hub com uma comunidade precisa pedir a alguém. Além disso:

- Não há tela de edição de comunidade no front: `/admin/communities` é só uma lista. Não existe `UPDATE_COMMUNITY` em `src/lib/queries.ts`, e o `editCommunitySchema` não é usado em lugar nenhum.
- A imagem enviada no diálogo "Nova Comunidade" sobe pelo `/api/upload`, mas nunca vai no `data` do `CREATE_COMMUNITY` (`app/admin/communities/page.tsx`, perto da linha 147), então a comunidade nasce sem imagem.
- Na comunidade não há dono: `organizers` é uma lista plana em que todos podem tudo, inclusive excluir a comunidade (`deleteCommunity` exige só `requireCommunityOrganizer`).
- **Brechas que o autoatendimento amplia:**
  - No Strapi, o papel `authenticated` (e todos os que herdam dele) tem create, update e delete de `api::community.community` sem checar dono (`src/roles/definitions.ts`, perto da linha 126).
  - No BFF, o `updateCommunity` repassa `CommunityInput.organizers` cru ao Strapi, então um organizador inclui ou tira gente sem passar pelo convite.

## O que já existe e será reaproveitado

| Peça | Onde | Uso aqui |
|---|---|---|
| Papéis `admin` > `community-manager` > `event-manager` > `authenticated`, um por conta | Strapi `src/roles/definitions.ts`; BFF `src/utils/auth/index.js` (`ROLES`, `ROLE_RANK`) | Quem cria ou aceita sobe para community-manager |
| Escopo do community-manager: o papel **e** estar em `community.organizers` | BFF `requireCommunityOrganizer` | Continua sendo a regra de "manager"; o dono também fica em `organizers` |
| Convite por e-mail (REA-48): `management-invite` com `kind`, token sha256, 7 dias, 30 por dia por quem convida, aceite pelo link ou no login por código | Strapi `api::management-invite`; BFF `services/management-invite`, `types/Management.graphql`; front `components/admin/management-people.tsx`, `app/convite/page.tsx` | Convite de manager aberto ao dono e aos managers; `kind` novo para transferir a posse |
| Histórico de troca de papel (`role-change`) | Strapi `api::role-change`; BFF `adminCreateRoleChange` | Registra subida e descida de papel |
| Soft delete (`deleted_at`) e slug único gerado no service | Strapi `src/api/community/services/community.ts` | Mantidos; o slug deixa de mudar ao renomear (ver Strapi) |
| `unlisted` e `include_unlisted` dos eventos | BFF `resolvers/Event` | Modelo para `include_hidden` |
| `ADMIN_ACCESS` (`communities`, `events`, flags de papel) e `AdminGuard` | front `lib/admin-access.ts`, `components/admin/admin-guard.tsx` | Decide o que o front mostra; o BFF confere de novo |
| E-mail transacional `sendEmail({kind})`, sem fila, conta na cota diária | BFF `services/email` | Avisos novos |

O BFF fala com o Strapi sempre com `MANAGER_TOKEN_INTEGRATION` (`src/dataSources/index.js:14`), e nenhum outro cliente (front, landings, eventando-manager) chama `/api/communities` direto. Por isso dá para revogar o CRUD de community do papel `authenticated` sem quebrar nada.

## Objetivos

1. Qualquer conta logada com cadastro completo cadastra a própria comunidade, que sai **publicada na hora**.
2. Quem cria vira o **dono**. O dono e os **managers** editam os dados, a marca, os links, o local, as tags e os eventos da comunidade.
3. O dono e os managers convidam novos managers por e-mail. O dono remove managers, o manager pode sair sozinho, e o dono transfere a posse com aceite de quem recebe.
4. O admin oculta (por spam ou abuso), reexibe, troca o dono e exclui qualquer comunidade.
5. Travas contra spam e duplicata: cadastro completo, até 3 comunidades e 1 criação por hora por conta, nome único sem acento nem caixa.
6. Fechar as brechas de escrita em community (Strapi e BFF).

## Não-objetivos (viram cards separados)

- Seguir ou entrar numa comunidade (membros reais, botão "Participar").
- Página de métricas da comunidade.
- Domínio ou URL personalizada.
- Selo de comunidade verificada.
- Moderação prévia (fila de aprovação). Foi descartada: a comunidade publica na hora.
- Fechar o CRUD de **event** no Strapi para o papel `authenticated`. A brecha é a mesma, mas fica no REA-3.
- Migrar `organizers` para uma tabela de vínculo com papel (abordagem B, descartada).

## Decisões

Origem de cada decisão:
- **Pedro:** respondida pelo Pedro nas perguntas de múltipla escolha de 02/12/2026.
- **Agente:** escolhida pelo agente pela opção recomendada, porque o Pedro pediu às 15:20 de 02/12 ("Próximas perguntas pode seguir recomendado") e depois que as perguntas parassem de chegar.

| # | Tema | Decisão | Origem |
|---|---|---|---|
| D1 | Moderação | A comunidade publica na hora; o admin pode ocultar ou excluir depois. Sem fila de aprovação. | Pedro |
| D2 | Quem cria | Conta logada, não bloqueada, com **nome e CPF** preenchidos. | Pedro |
| D3 | Spam e duplicata | Até **3 comunidades ativas criadas por conta** e **1 criação por hora**; o admin não tem limite. Um **nome igual** (normalizado: sem acento, caixa nem pontuação) ao de outra comunidade ativa ou oculta é **recusado**, mostrando o link da existente ("Já existe? Peça um convite a quem organiza"). | Pedro (o bloqueio e o limite); Agente (a mensagem com link e a contagem só das ativas) |
| D4 | Papéis | **Um dono + managers.** O dono é um campo novo `owner`. As comunidades atuais ficam sem dono até o admin escolher um. | Pedro |
| D5 | Transferência | O dono indica um manager atual, que **aceita por link** (convite `community_ownership`, 7 dias). O antigo dono continua como manager. O **admin troca o dono direto**, sem aceite, para resolver um dono sumido. | Pedro (o aceite); Agente e Pedro na parte 1 do design (a troca direta pelo admin) |
| D6 | Saída e remoção | O dono e o admin removem managers; o manager sai sozinho; o dono só sai depois de transferir. Quem não organiza mais nenhuma comunidade **volta de papel** (para event-manager, se ainda gerencia evento, senão para authenticated), com registro no `role-change`. Entradas e saídas vão para um log novo. | Pedro |
| D7 | O que o manager faz | Edita os dados, a marca, os links, o local e as tags; cria e gerencia os eventos da comunidade; **convida** managers (30 por dia) e cancela os convites que ele mesmo enviou. Não remove managers, não exclui a comunidade e não transfere a posse. | Pedro |
| D8 | Onde fica | Uma entrada pública, **`/comunidades/nova`**, com o botão "Cadastrar minha comunidade" em `/communities` e no menu do usuário. A gestão fica em **`/admin/communities/[id]`**, uma tela nova com abas. Na página pública, quem gerencia vê "Editar comunidade". | Pedro |
| D9 | Ocultar | A comunidade oculta **some do público**: a página dá 404 e ela sai das listagens e da busca. Os eventos dela também saem das listagens públicas, mas a página do evento pelo link direto continua abrindo, então inscrições e ingressos seguem valendo. Os gestores ainda a veem no admin, com uma faixa e o motivo, mas não criam evento novo. O dono recebe um e-mail. | Pedro |
| D10 | Escopo | Só o que está em Objetivos; o resto vira card. | Pedro |
| D11 | Arquitetura | **Abordagem A:** campo `owner` na comunidade, `organizers` mantido como a lista de gestores (o dono incluído) e um log novo `community-log`. A transferência reaproveita o `management-invite`. | Pedro |
| D12 | Parte 1 do design | Dados, matriz de permissões, admin troca o dono direto, e-mail ao admin a cada comunidade nova, volta de papel. | Pedro (aprovou) |
| D13 | Parte 2 do design | Fluxos, telas, e-mails e ordem de entrega desta spec. | Agente |
| D14 | Logo × capa | Campo `logo` novo (uma imagem); `images[0]` continua sendo a capa da página pública. Sem logo, os cards usam `images[0]`, como hoje. | Agente |
| D15 | Slug | Nasce do nome e **não muda ao renomear**, para não quebrar links já compartilhados. Só o admin altera o slug. | Agente |
| D16 | Comunidade criada pelo admin | Nasce **sem dono e sem organizadores**, como hoje. O admin convida ou define o dono depois. | Agente |
| D17 | Aceite no login | O aceite automático no login por código (`acceptPendingInvites`) **não** vale para `community_ownership`: a posse exige um clique explícito em `/convite`. | Agente |
| D18 | Nome de comunidade excluída | Ao excluir (soft), o `title_key` é limpo, e o nome fica livre de novo. Comunidade oculta mantém o nome, para o spammer não recriar. | Agente |
| D19 | Histórico | O `community-log` é gravado com esforço razoável: uma falha vira log de erro e não desfaz a ação, como os registros de convite já fazem. | Agente |

## Modelo de dados (Strapi)

### `api::community.community`: campos novos

| Campo | Tipo | Regra |
|---|---|---|
| `owner` | relation manyToOne → `plugin::users-permissions.user` (inversedBy `owned_communities`) | Opcional. As comunidades atuais ficam `null`. |
| `created_by` | relation manyToOne → user (inversedBy `created_communities`) | Gravado na criação e nunca alterado. É a base do limite por conta. |
| `title_key` | string, **unique** | Calculado no service a cada create ou update de `title` (ver "Normalização"). Fica `null` quando `deleted_at` é preenchido. |
| `logo` | media, single, só imagens | Opcional. |
| `hidden_at` | datetime | `null` = visível. |
| `hidden_reason` | text | Obrigatório (pelo BFF) ao ocultar. |
| `hidden_by` | relation manyToOne → user | Quem ocultou. |

O user ganha, por consequência, `owned_communities` e `created_communities`, sem uso no front.

**Normalização (`title_key`)**, em `src/utils/title-key.ts`, com um espelho em JS no BFF e testes iguais nos dois:
1. `normalize('NFD')`, tirando as marcas diacríticas;
2. passar para minúsculas;
3. trocar tudo o que não é `[a-z0-9]` por espaço;
4. juntar os espaços repetidos e aparar as pontas.

Exemplos: "GDG Goiânia" → `gdg goiania`, e "GDG-Goiania!" → `gdg goiania`. Um título que fica vazio depois de normalizado é recusado.

**Slug:** o service `community.update` hoje regenera o slug a partir do título. Passa a gerar só quando o slug está vazio. Um slug enviado explicitamente (só o admin pode, pelo BFF) continua validado e único.

**Migração no boot** (no padrão de `src/roles/initial-assignments.ts`, idempotente): preenche o `title_key` das comunidades que estão sem. Numa colisão entre comunidades existentes, a segunda fica com `title_key = null` e um `strapi.log.warn` com os dois `documentId`; o boot não para. O admin resolve renomeando.

### `api::community-log.community-log` (coleção nova)

`community` (manyToOne), `action` (enum: `created`, `updated_owner`, `manager_added`, `manager_removed`, `manager_left`, `ownership_invited`, `ownership_transferred`, `hidden`, `unhidden`, `deleted`), `actor` (user), `actor_email`, `target` (user), `target_email`, `note` (text). `draftAndPublish: false`. Só o BFF lê e grava, e nenhum papel recebe permissão.

### `api::management-invite`

O enum `kind` ganha `community_ownership`. Os campos não mudam: um convite de posse usa `community` e `email` (o e-mail do manager indicado).

### Permissões (`src/roles/definitions.ts`)

- Tirar `api::community.community.create`, `.update` e `.delete` de `AUTHENTICATED_ACTIONS`, e acrescentar essas ações às listas `revoke` dos papéis, para o `ensure-roles` removê-las das bases que já as têm. Ficam só `find` e `findOne` (públicos).
- `community-log`: nenhuma permissão.

## API (BFF)

### Regras de acesso (`src/utils/auth`)

Funções novas, puras e testáveis, que recebem o usuário (com papel) e a comunidade já carregada (com `owner` e `organizers`):

- `ownsCommunity(user, community)`: admin, ou `community.owner.documentId === user.documentId`.
- `managesCommunity(user, community)`: admin, ou o papel ≥ community-manager **e** a pessoa estar em `organizers`. É a regra atual de `requireCommunityOrganizer`, que passa a usar esta função.
- `canCreateCommunity(user)`: não bloqueado, com `name` e `cpf` preenchidos. Devolve o motivo (`PROFILE_INCOMPLETE`).
- `requireCommunityOwner(ctx, communityId)` (novo) e o `requireCommunityOrganizer(ctx, communityId)` que já existe, refeito sobre `managesCommunity`; os dois carregam a comunidade com `loadCommunity`, que lançam `FORBIDDEN` / `UNAUTHENTICATED` no padrão atual.

A carga da comunidade para checagem (`authz`) passa a popular `owner`, `organizers` e `hidden_at`.

### Matriz de permissões

| Ação | Admin | Dono | Manager | Logado elegível |
|---|---|---|---|---|
| Criar comunidade | sim, sem limite (D16) | — | — | sim, com D3 |
| Editar dados, marca, links, local e tags | sim, inclusive slug | sim | sim | não |
| Criar evento na comunidade | sim | sim, exceto se oculta | sim, exceto se oculta | não |
| Convidar manager | sim | sim | sim | não |
| Cancelar convite de manager | qualquer | qualquer | só os seus | não |
| Remover manager | sim | sim (não a si mesmo) | não | não |
| Sair da comunidade | — | não (transfere antes) | sim | não |
| Convidar para a posse (transferir) | — | sim, só para um manager atual | não | não |
| Cancelar convite de posse | sim | sim | não | não |
| Trocar o dono direto | sim | não | não | não |
| Excluir (soft) | sim | sim | não | não |
| Ocultar e reexibir | sim, com motivo | não | não | não |

### Schema GraphQL

`types/Community.graphql`:

```graphql
type Community {
  # existentes…
  logo: String            # URL absoluta, como images
  owner: CommunityPerson  # null nas comunidades antigas
  hidden: Boolean!        # hidden_at != null
  hiddenReason: String    # só para gestores e admin; null para os demais
  viewerRole: String      # "owner" | "manager" | "admin" | null, para o usuário logado
}

type CommunityPerson { id: ID!, name: String, username: String, avatar: String }

input CommunityInput {
  title: String
  slug: String              # aceito só do admin; ignorado nos demais
  short_description: String
  full_description: JSON
  founded_in: Date
  members_quantity: Int
  location: ID
  tags: [ID]
  images: [ID]              # ids devolvidos pelo POST /upload
  logo: ID
  # `organizers` SAI do input
}

input CommunityLinkInput { name: String!, url: String! }

type CommunityNameCheck { available: Boolean!, existing: CommunityRef }
type CommunityRef { id: ID!, title: String!, slug: String }

extend type Query {
  communities(..., include_hidden: Boolean): ...     # admin: todas; logado: + as ocultas que ele gerencia; anônimo: ignorado
  communityNameAvailable(title: String!, excludeId: ID): CommunityNameCheck!
  communityLog(communityId: ID!): [CommunityLogEntry!]!   # dono, manager e admin
}

extend type Mutation {
  createCommunity(data: CommunityInput!): Community        # regras D2, D3, D16
  updateCommunity(id: ID!, data: CommunityInput!): Community
  setCommunityLinks(communityId: ID!, links: [CommunityLinkInput!]!): Community
  deleteCommunity(id: ID!): Community                       # dono ou admin
  hideCommunity(id: ID!, reason: String!): Community        # admin
  unhideCommunity(id: ID!): Community                       # admin
  setCommunityOwner(communityId: ID!, userId: ID!): Community        # admin, D5
  inviteCommunityOwnership(communityId: ID!, userId: ID!): ManagementInvite  # dono
  leaveCommunity(communityId: ID!): Boolean!                # manager que não é o dono
}
```

As mutations de `Management.graphql` que já existem mudam só de guarda:
- `inviteCommunityOrganizer`: de `requireAdmin` para o manager da comunidade.
- `removeCommunityOrganizer`: de `requireAdmin` para o dono ou o admin. O alvo não pode ser o dono.
- `revokeManagementInvite`: num convite `community_organizer`, o dono e o admin cancelam qualquer um e o manager só os seus (`invited_by`). Num `community_ownership`, só o dono e o admin.
- `communityOrganizers(communityId)`: de admin para o manager da comunidade. Passa a devolver também `ownerId`.
- `acceptManagementInvite`: com `kind = community_ownership`, confere que quem aceita é manager atual e é o e-mail do convite, troca o `owner`, grava o log e envia os e-mails. O antigo dono continua em `organizers`. Se a pessoa deixou de ser manager antes de aceitar, a resposta é `INVITE_NO_LONGER_VALID`.
- `managementInvite(token)` (preview) devolve o `kind`, e o front mostra um botão explícito para a posse (D17).
- `acceptPendingInvites` (login por código) ignora `community_ownership`.

### Criação (`createCommunity`)

Em ordem:
1. `requireUser`.
2. Se não for admin:
   1. `canCreateCommunity`; senão `PROFILE_INCOMPLETE`.
   2. Contar as comunidades com `created_by = user` e `deleted_at` nulo; se forem 3 ou mais, `COMMUNITY_LIMIT_REACHED`.
   3. Contar as com `created_by = user` e `createdAt` na última hora, incluindo as excluídas; se houver alguma, `COMMUNITY_RATE_LIMITED`.
3. Calcular `title_key`; se já existir uma ativa ou oculta, `COMMUNITY_NAME_TAKEN` com `extensions.existing = { id, title, slug }`.
4. Ignorar o `slug` de quem não é admin.
5. Criar no Strapi:
   - não admin: `owner = created_by = user`, `organizers = connect[user]`;
   - admin: só `created_by`.
6. Não admin: subir o papel para community-manager se for menor (a mesma função do aceite de convite), gravar `role-change` (actor = "autoatendimento") e chamar `clearUserCache`.
7. Gravar `community-log` `created`.
8. Mandar o e-mail `community-created-admin` aos admins (sem esperar; uma falha só vai para o log).

Os passos 2 a 5 rodam serializados por usuário (uma fila em memória por `documentId`, no padrão do `setUserRole`), para que dois cliques não criem duas. O índice único de `title_key` no Strapi é a garantia final: o erro de unicidade vira `COMMUNITY_NAME_TAKEN`.

### Edição

`updateCommunity`:
- `requireCommunityOrganizer`;
- remove `organizers` e `owner` do `data` e, se não for admin, também o `slug`;
- se o `title` mudou, refaz a checagem de nome com `excludeId`.

`setCommunityLinks`:
- `requireCommunityOrganizer`;
- substitui os `links` da comunidade: apaga os que não vieram, cria os novos e atualiza os que mudaram;
- recusa uma URL que não seja `http(s)` e aceita no máximo 15 links.

### Remover, sair, excluir: volta de papel

Uma função `recomputeRoleAfterLeaving(userId)`:
- se o papel é `admin`, nada muda;
- se a pessoa ainda está em `organizers` de alguma comunidade não excluída, nada muda;
- senão, o papel vira `event-manager` (se ela tem `managed_events`) ou `authenticated`, com `role-change` e `clearUserCache`.

É chamada depois de `removeCommunityOrganizer`, de `leaveCommunity` e, para cada organizador, de `deleteCommunity`.

Ações e logs:
- `removeCommunityOrganizer`: log `manager_removed` e e-mail `community-manager-removed` para a pessoa removida.
- `leaveCommunity`: log `manager_left`. O dono recebe `FORBIDDEN` com a mensagem "Transfira a posse antes de sair".
- `deleteCommunity`: log `deleted` e limpeza do `title_key` (D18).

### Ocultar

- `hideCommunity`: grava `hidden_at`, `hidden_reason` e `hidden_by`, mais o log `hidden`, e envia `community-hidden` ao dono (ou a todos os organizadores, se não houver dono).
- `unhideCommunity`: limpa os três campos, grava o log `unhidden` e envia `community-unhidden`.

Leituras:
- `communities`: sem `include_hidden`, aplica o filtro `hidden_at: { null: true }`. Com `include_hidden`, o admin recebe todas, a pessoa logada recebe as visíveis mais as ocultas em que está em `organizers` (`or` no filtro), e para o anônimo o filtro é ignorado. A lista `/admin/communities` sempre passa `include_hidden: true`.
- `communityBySlugOrId`: se a comunidade está oculta e o usuário logado não é manager dela nem admin, responde como não encontrada (o front já mostra 404).
- `events` (públicos): `LISTABLE` passa a excluir também os eventos com alguma comunidade oculta (`communities: { hidden_at: { notNull: true } }` dentro de um `not`). O admin, com `include_unlisted`, vê tudo.
- `Community.events`: já filtra os `unlisted`; não precisa de mais nada, porque a comunidade oculta não chega ao público.
- `createEvent` / `updateEvent` que ligam o evento a uma comunidade oculta: `FORBIDDEN` "Comunidade oculta pelo admin", exceto para o admin.
- A página do evento (`eventBySlug` etc.) **não** filtra.

### E-mails novos (`services/email/templates`, pt-BR, HTML escapado, `sendEmail` transacional)

| kind | Para | Quando |
|---|---|---|
| `community-created-admin` | Todos os usuários com papel admin | Uma comunidade criada por autoatendimento, com nome, link, quem criou e o link de "Ocultar" no admin |
| `community-ownership-invite` | O manager indicado | `inviteCommunityOwnership` (link `/convite?t=`) |
| `community-ownership-transferred` | O antigo e o novo dono | Aceite ou `setCommunityOwner` |
| `community-manager-removed` | A pessoa removida | `removeCommunityOrganizer` |
| `community-hidden` / `community-unhidden` | O dono (ou os organizadores) | Ocultar e reexibir |

O e-mail transacional não espera na fila, mas conta na cota diária (`EMAIL_DAILY_LIMIT` = 100 por padrão). Os e-mails novos acontecem em pequena quantidade (cada criação já está limitada a 1 por hora por conta). O risco fica registrado em Riscos.

### Códigos de erro novos (mensagem em pt-BR em `extensions.code`)

`PROFILE_INCOMPLETE`, `COMMUNITY_LIMIT_REACHED`, `COMMUNITY_RATE_LIMITED`, `COMMUNITY_NAME_TAKEN`, `COMMUNITY_HIDDEN`, `OWNER_MUST_TRANSFER`, `INVITE_NO_LONGER_VALID`.

## Front

### Regras puras (`src/lib/community-permissions.ts`, novo)

O espelho da matriz, alimentado por `Community.viewerRole` (ou por `ADMIN_ACCESS` nas listas): `canEditCommunity`, `canInviteManagers`, `canRemoveManager`, `canTransferOwnership`, `canDeleteCommunity`, `canHideCommunity`, `canLeaveCommunity`. Só servem para mostrar ou esconder; quem decide é o BFF.

### Entrada pública: `/comunidades/nova`

- **Deslogado:** o `LoginRequired` que já existe, voltando para cá depois do login.
- **Cadastro incompleto:** um cartão "Complete seu cadastro para criar uma comunidade", com o link para o perfil, listando o que falta (nome e/ou CPF).
- **Formulário** (React Hook Form + Zod; os campos não são animados):
  - Nome, com checagem ao vivo por `communityNameAvailable` (debounce de 400 ms). Se já existe: "Já existe uma comunidade com esse nome: <link>. Peça um convite a quem organiza." e o botão Criar fica desligado.
  - Descrição curta (até 160 caracteres).
  - Cidade (opcional, mesmo seletor dos eventos, `utils/regionAndCities.json`).
  - Logo (opcional).
  - Capa (opcional, 3:1).
- **Envio:** faz o upload das imagens (`/api/upload`) e chama `createCommunity` com `images` e `logo`; depois redireciona para `/admin/communities/[id]?nova=1` e mostra o toast "Comunidade publicada! Complete a página e convide sua equipe."
- **Erros** de limite, ritmo e nome viram mensagens claras no formulário.
- **Pontos de entrada:**
  - botão "Cadastrar minha comunidade" no topo de `/communities`;
  - item no menu do usuário (`user-menu.tsx`);
  - no `/admin/communities`, o botão "Nova comunidade" de quem não é admin leva para a mesma página.

### Gestão: `/admin/communities/[id]` (nova)

Dentro do `AdminGuard`. O community-manager já entra no `/admin`. Cabeçalho com o nome, o link "Ver página pública" e um selo "Você é dono" ou "Você é manager". Uma faixa vermelha quando a comunidade está oculta, com o motivo.

Abas (shadcn `Tabs`):
1. **Dados:**
   - nome (renomear refaz a checagem);
   - slug (editável só pelo admin; os demais o veem só para leitura);
   - descrição curta;
   - descrição completa (editor Tiptap, convertido para o formato blocks como na edição de evento; o plano confere qual conversor já existe);
   - fundada em;
   - membros (número declarado);
   - local;
   - tags.
2. **Marca e links:**
   - logo e capa (upload com preview; a capa no recorte 3:1 da página pública);
   - links: lista editável de nome + URL. Os nomes conhecidos (Instagram, LinkedIn, WhatsApp, Discord, Site…) ganham ícone na página pública. O primeiro link é o botão "Participar" da página pública, como já é hoje, e a aba diz isso.
3. **Gestores:**
   - reaproveita `ManagementPeople`: a lista com o selo "Dono", os convites pendentes e o formulário de convite;
   - mostra "Remover" só para o dono e o admin; "Cancelar" segue a matriz;
   - "Transferir posse" (dono): escolhe um manager, confirma e cria o convite; o convite pendente aparece com "Cancelar";
   - "Sair da comunidade" (manager);
   - "Definir dono" (admin): escolhe entre os organizadores ou busca um usuário.
4. **Eventos:** os eventos da comunidade (links para `/admin/events/[id]`) e o botão "Novo evento", que leva para `/admin/events/new?community=<id>` com a comunidade já preenchida. Fica desligado se a comunidade está oculta.
5. **Histórico:** o `communityLog`, do mais novo para o mais antigo.
6. **Zona de perigo** (dono e admin): excluir, confirmando ao digitar o nome. O admin vê também "Ocultar" / "Reexibir", com motivo obrigatório.

### Lista `/admin/communities`

- A linha leva para `/admin/communities/[id]`.
- O botão de excluir passa a seguir `canDeleteCommunity`; hoje aparece para qualquer manager (bug).
- O admin ganha os filtros "Ocultas" e "Sem dono" e a coluna "Dono".
- O diálogo "Nova Comunidade" do admin passa a mandar a imagem (corrige o bug).
- O `CommunityOrganizersDialog` sai (a aba Gestores o substitui).

### Página pública

- `community-details.tsx`: se `viewerRole` vem preenchido, mostra o botão "Editar comunidade", que leva à tela de gestão. Usa o `logo` quando existe.
- Os cards da lista usam `logo ?? images[0]`.

### Convite (`/convite`)

Para `kind = community_ownership`, não aceita sozinho: mostra "Você foi indicado para ser dono de <comunidade>" com os botões "Aceitar posse" e "Agora não". Depois do aceite, redireciona para `/admin/communities/[id]`. O convite de manager de comunidade passa a redirecionar para `/admin/communities/[id]` (hoje vai para `/admin/events`).

### Menu do usuário

O `user-menu.tsx` deixa a lista fixa `ADMIN_EMAILS` e passa a usar `ADMIN_ACCESS`:
- "Painel" quando `canAccessAdmin`;
- "Minhas comunidades" com as `communities` do acesso;
- "Cadastrar minha comunidade" para qualquer pessoa logada.

### Animação e carregamento

- Skeletons no formato das abas e da lista (`animate-pulse`); sem spinner para conteúdo.
- Um `FadeIn` de entrada nas abas, respeitando o `prefers-reduced-motion`.
- Sem animar os inputs.

## Fluxos principais

1. **Criar:**
   1. A pessoa clica em "Cadastrar minha comunidade"; se não está logada, faz login.
   2. Preenche o formulário; o nome é checado.
   3. `createCommunity` passa pelas travas, cria a comunidade e sobe o papel.
   4. Os admins recebem o e-mail, e a pessoa cai na gestão.
2. **Convidar manager:** o manager ou o dono convida pelo e-mail → a pessoa convidada aceita pelo link ou ao fazer login por código → entra em `organizers` e sobe de papel → log `manager_added`.
3. **Transferir a posse:**
   1. O dono escolhe um manager, e o convite `community_ownership` é enviado por e-mail.
   2. O manager entra em `/convite`, confere e clica em "Aceitar posse".
   3. O `owner` é trocado, os dois recebem e-mail e o log registra `ownership_transferred`.
4. **Sair ou ser removido:** a pessoa sai de `organizers`, o log registra, o papel é recalculado e, se ela foi removida, recebe e-mail.
5. **Ocultar:**
   1. O admin oculta, informando o motivo.
   2. A página pública dá 404 e os eventos saem das listagens.
   3. O dono recebe e-mail, e os gestores veem a faixa e não criam evento novo.
   4. Ao reexibir, tudo volta.
6. **Excluir:** o dono ou o admin confirma digitando o nome → soft delete e o nome fica livre → os organizadores têm o papel recalculado. Os eventos da comunidade continuam como estão (fora de escopo).

## Erros e casos de borda

- Duas abas criando ao mesmo tempo: a fila por usuário mais o índice único resolvem; a segunda recebe `COMMUNITY_NAME_TAKEN` ou `COMMUNITY_RATE_LIMITED`.
- O dono indica a posse a um manager que sai antes de aceitar: `INVITE_NO_LONGER_VALID`.
- O dono pede um novo convite de posse: o pendente anterior é revogado (o mesmo comportamento do `createAndSend`).
- O admin remove o dono: não é permitido; antes, ele troca o dono com `setCommunityOwner`.
- Uma comunidade antiga sem dono: ninguém tem as ações de dono, exceto o admin; a lista do admin tem o filtro "Sem dono".
- A pessoa perde o CPF ou o nome depois de criar a comunidade: continua gerenciando, porque a elegibilidade só vale para criar.
- A cota de e-mail esgotada: o e-mail transacional não espera, então o envio falha e a falha vai para o log. A criação não depende do e-mail. O convite segue a regra atual (`INVITE_NOT_SENT`).
- O cache de 60 s do `authenticate`: toda subida ou descida de papel chama `clearUserCache`, como hoje.

## Ordem de entrega

Um PR por repositório, sem merge nem deploy sem o Pedro autorizar:

1. **Strapi:** campos, `community-log`, `kind` novo, `title_key` e a migração, slug estável e revogação de permissões. Isso é seguro antes do BFF, porque o BFF já usa o token de integração e os campos novos são opcionais.
2. **BFF:** regras, schema, criação, gestores, posse, ocultar, e-mails e filtros. É compatível com o front atual: o front não manda `organizers`, e as queries antigas continuam válidas.
3. **Front:** `/comunidades/nova`, a gestão em abas, a lista, a página pública, `/convite` e o menu.

Deploy na mesma ordem. **Antes do deploy do Strapi**, rodar uma consulta só de leitura dos títulos normalizados em produção, para prever colisões. É acesso a produção, então só com autorização do Pedro.

## Testes

- **Strapi (Vitest):** `title-key` (acentos, pontuação, vazio); o teste de schema da comunidade (campos novos e `title_key` único); o slug não muda num update de `title`; as `definitions` não dão create/update/delete de community ao `authenticated`; a migração é idempotente e tolera colisão.
- **BFF (Vitest):** a matriz de permissões em tabela, com cada ação × admin, dono, manager, logado elegível, logado incompleto e anônimo. Também `createCommunity` (limite, ritmo, nome, sobe papel, admin sem dono), `updateCommunity` ignorando `organizers`, `owner` e `slug`, `setCommunityLinks`, `recomputeRoleAfterLeaving`, posse (convite, aceite, manager que saiu, ignorado no login), ocultar (filtros de `communities`, `communityBySlugOrId` e `events`, `createEvent` bloqueado) e os templates de e-mail.
- **Front (Vitest + RTL):**
  - `community-permissions`;
  - o formulário de `/comunidades/nova` (estados deslogado, incompleto, nome tomado e envio com imagens);
  - as abas da gestão (ações por papel);
  - `/convite` com posse (botão explícito);
  - o menu do usuário a partir do `ADMIN_ACCESS`.
- **Ponta a ponta manual:** no ambiente local (`make dev-front-local` com o BFF e o Strapi locais), criar com uma conta comum, convidar outra conta, transferir a posse, sair, ocultar com o admin e conferir a página pública, a lista e o evento.

## Riscos

- **Colisão de `title_key` nas comunidades existentes:** a migração não trava e deixa um aviso no log; o admin precisa renomear antes de alguém editar essas comunidades.
- **Cota de e-mail (100/dia):** os e-mails transacionais novos dividem a cota com inscrições e convites. Num dia de muita criação, os avisos ao admin podem falhar (só log). Se isso virar problema, trocar o aviso por um resumo diário.
- **Spam publicado na hora (D1):** a defesa é o cadastro completo com CPF único (REA-97), o limite, o ritmo e o e-mail ao admin com o link de ocultar. Se não bastar, a moderação prévia pode entrar depois sem mudar o modelo: `hidden_at` já cobre "não público".
- **Dados pessoais dos organizadores:** o `GET_COMMUNITIES` do front pede `organizers { email }`. Este card não muda isso, mas a tela de gestão pede o e-mail só pelo `communityOrganizers` (que exige ser manager). Vale conferir no REA-3 se `Community.organizers.email` está exposto ao público.
