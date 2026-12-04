# Autoatendimento de comunidades (REA-111): Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Qualquer conta logada com cadastro completo cadastra a própria comunidade (publicada na hora). O dono e os managers a gerenciam, convidam managers e transferem a posse com aceite, e o admin pode ocultar, reexibir e trocar o dono.

**Architecture:** O Strapi ganha na comunidade `owner`, `created_by`, `title_key` (único), `logo` e `hidden_*`, uma coleção `community-log` e o `kind` `community_ownership` no `management-invite`; o CRUD de community sai do papel `authenticated`. O BFF concentra as regras (matriz de permissões, travas, papéis, convites, ocultação, e-mails). O front ganha `/comunidades/nova`, a gestão em abas em `/admin/communities/[id]`, e ajustes na lista, na página pública, em `/convite` e no menu.

**Tech Stack:** Strapi 5.23.5 (TS, Yarn, Vitest), Express + Apollo Server 4 (JS/babel, Yarn, Vitest), Next.js 16 + React 19 (pnpm, Vitest + RTL), shadcn/ui, React Hook Form + Zod, `motion/react`.

**Spec:** `docs/superpowers/specs/2026-12-02-autoatendimento-comunidades-design.md` (neste repo). Leia a spec inteira antes de qualquer tarefa; as decisões D1 a D19 e a matriz de permissões valem para todas as tarefas.

## Global Constraints

- **Repositórios e branches:** três repositórios irmãos em `/Volumes/Extra/projects/reactivando/`. Os checkouts principais estão em branches antigos e o `main` local está atrasado, então trabalhe em worktrees a partir de `origin/main` (rode `git fetch origin` antes):
  - `hub-community-backend-rea-111` (branch `REA-111-autoatendimento-comunidades`, a partir do `hub-community-backend`);
  - `hub-community-bff-rea-111` (mesmo branch, a partir do `hub-community-bff`);
  - o front já está em `hub-community-frontend-rea-111`, nesse mesmo branch.
- **Gerenciadores de pacote:** Strapi e BFF usam **Yarn**; o front usa **pnpm**. Nunca `npm install`.
- **Textos:** todo texto visível ao usuário e toda mensagem de erro do BFF em **pt-BR**.
- **Acesso ao Strapi:** passa pelo BFF com `MANAGER_TOKEN_INTEGRATION`. O front nunca chama o Strapi direto.
- **Normalização do nome (`titleKey`):** NFD, sem marcas diacríticas, minúsculas, `[^a-z0-9]+` → espaço, espaços juntados e pontas aparadas. A mesma função e os mesmos casos de teste no Strapi e no BFF.
- **Limites:**
  - até 3 comunidades ativas (`deleted_at` nulo) com `created_by` = a pessoa;
  - 1 criação por hora por pessoa (contando as excluídas);
  - o admin não tem limite;
  - convites: 30 por dia por quem convida (o valor atual de `INVITES_PER_DAY`);
  - links: no máximo 15 por comunidade, só `http(s)`;
  - convite de posse: 7 dias (`INVITE_TTL_DAYS`).
- **Códigos de erro** (`extensions.code`): `PROFILE_INCOMPLETE`, `COMMUNITY_LIMIT_REACHED`, `COMMUNITY_RATE_LIMITED`, `COMMUNITY_NAME_TAKEN`, `COMMUNITY_HIDDEN`, `OWNER_MUST_TRANSFER`, `INVITE_NO_LONGER_VALID`, além dos já usados `FORBIDDEN`, `UNAUTHENTICATED` e `BAD_USER_INPUT`.
- **Papéis:** nunca rebaixar um `admin`. Toda troca de papel grava `role-change` e chama `clearUserCache()`.
- **Commits:** conventional commits com prefixo do card (`feat(REA-111): …`), um por tarefa. Nunca commitar `.env`.
- **Testes:** ao fim de cada tarefa, rode a suíte do repositório (`yarn test` no Strapi e no BFF, `pnpm test` no front), e tudo precisa passar.
- **Proibido sem autorização explícita do Pedro:** merge, deploy e qualquer acesso a produção. Os PRs ficam abertos para revisão.
- **Erros:** antes de depurar um erro, procure em `docs/lessons/` (front) e nas lições do projeto no termhub. Ao resolver um erro que não era óbvio, registre uma lição no formato de `docs/lessons/README.md`.

---

## Mapa de arquivos

**Strapi (`hub-community-backend-rea-111`)**
- Criar `src/utils/title-key.ts` (+ `.test.ts`): a normalização.
- Modificar `src/api/community/content-types/community/schema.json`: os campos novos.
- Modificar `src/extensions/users-permissions/content-types/user/schema.json`: as relações inversas.
- Modificar `src/api/community/services/community.ts` (+ criar `community.test.ts`): `title_key`, slug estável e limpeza ao excluir.
- Criar `src/api/community-log/**` (schema, controller, route e service core) (+ `schema.test.ts`).
- Modificar `src/api/management-invite/content-types/management-invite/schema.json` e o `schema.test.ts`: o `kind` novo.
- Modificar `src/roles/definitions.ts` e o `ensure-roles.test.ts`: revogar o CRUD de community.
- Criar `src/migrations-boot/community-title-keys.ts` (+ `.test.ts`); modificar `src/index.ts`, que passa a chamá-la no bootstrap.

**BFF (`hub-community-bff-rea-111`)**
- Criar `src/utils/title-key/index.js` (+ `index.test.js`).
- Modificar `src/utils/auth/index.js` (+ `index.test.js`): `ownsCommunity`, `managesCommunity`, `canCreateCommunity`, `requireCommunityOwner` e o `requireCommunityOrganizer` refeito.
- Modificar `src/dataSources/manager-integration/authz/index.js`: populate de `owner` e `hidden_at`.
- Modificar `src/dataSources/manager-integration/communities/index.js`: contagens, busca por `title_key`, links, admins e log.
- Criar `src/services/community-roles/index.js` (+ teste): `raiseRole` e `recomputeRoleAfterLeaving`. Modificar `src/services/management-invite/index.js` para usar `raiseRole`.
- Criar `src/services/community/index.js` (+ teste): criar, atualizar, links, nome, excluir, ocultar, posse, sair e log.
- Modificar `src/services/management-invite/index.js` (+ teste): guardas novos, o `kind` de posse e a exclusão no login.
- Modificar `src/types/Community.graphql` e `src/types/Management.graphql`.
- Modificar `src/resolvers/Community/index.js` (+ teste), `src/resolvers/Management/index.js` e `src/resolvers/Event/index.js` (`LISTABLE` e o bloqueio de comunidade oculta).
- Criar os templates em `src/services/email/templates/` (`community-created-admin.js`, `community-ownership-invite.js`, `community-ownership-transferred.js`, `community-manager-removed.js`, `community-hidden.js`, `community-unhidden.js`) (+ um teste) e registrá-los onde `management-invite` é registrado.

**Front (`hub-community-frontend-rea-111`)**
- Modificar `src/lib/queries.ts` e `src/lib/types.ts`: fragmentos, queries e mutations novos.
- Criar `src/lib/community-permissions.ts` (+ `__tests__/community-permissions.test.ts`).
- Criar `src/lib/community-errors.ts` (+ teste): código do BFF → mensagem.
- Criar `src/app/comunidades/nova/page.tsx` e `src/components/community/create-community-form.tsx` (+ testes).
- Criar `src/app/admin/communities/[id]/page.tsx`, `src/components/admin/community-editor/` (`community-editor.tsx`, `details-tab.tsx`, `brand-links-tab.tsx`, `managers-tab.tsx`, `events-tab.tsx`, `history-tab.tsx`, `danger-zone.tsx`, `hide-community-dialog.tsx`) (+ testes).
- Modificar `src/components/admin/management-people.tsx` (selo de dono e ações por permissão), `src/app/admin/communities/page.tsx`, `src/app/admin/events/new/page.tsx` (`?community=`), `src/components/community-details.tsx`, os cards de comunidade, `src/app/convite/page.tsx`, `src/lib/management-invite.ts`, `src/components/user-menu.tsx` e `src/app/communities/page.tsx`.

---

## Parte 1: Strapi

### Task 1: Normalização `titleKey` (Strapi)

**Files:**
- Create: `src/utils/title-key.ts`
- Test: `src/utils/title-key.test.ts`

**Interfaces:**
- Produces: `titleKey(title: string | null | undefined): string | null` (devolve `null` quando o resultado é vazio).

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from 'vitest';
import { titleKey } from './title-key';

describe('titleKey', () => {
  it.each([
    ['GDG Goiânia', 'gdg goiania'],
    ['GDG-Goiania!', 'gdg goiania'],
    ['  React   Brasil  ', 'react brasil'],
    ['Ação & Reação', 'acao reacao'],
    ['C++ Devs', 'c devs'],
  ])('%s → %s', (input, expected) => {
    expect(titleKey(input)).toBe(expected);
  });

  it.each([[''], ['   '], ['!!!'], [null], [undefined]])('vazio (%s) → null', (input) => {
    expect(titleKey(input as any)).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `yarn vitest run src/utils/title-key.test.ts`
Expected: FAIL, "Cannot find module './title-key'".

- [ ] **Step 3: Write minimal implementation**

```ts
/** REA-111: the comparison key of a community name (no accents, case or punctuation). */
export const titleKey = (title: string | null | undefined): string | null => {
  const key = String(title ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  return key || null;
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `yarn vitest run src/utils/title-key.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/title-key.ts src/utils/title-key.test.ts
git commit -m "feat(REA-111): chave normalizada do nome da comunidade"
```

### Task 2: Campos novos da comunidade e service (Strapi)

**Files:**
- Modify: `src/api/community/content-types/community/schema.json`
- Modify: `src/extensions/users-permissions/content-types/user/schema.json`
- Modify: `src/api/community/services/community.ts`
- Test: `src/api/community/schema.test.ts` (novo), `src/api/community/services/community.test.ts` (novo; siga o padrão de mocks de `src/api/event/services/event.test.ts`)

**Interfaces:**
- Consumes: `titleKey` (Task 1).
- Produces: os atributos `owner`, `created_by`, `title_key`, `logo`, `hidden_at`, `hidden_reason` e `hidden_by`; o service mantém o `title_key` em dia e não troca o slug ao renomear.

- [ ] **Step 1: Write the failing tests**

`src/api/community/schema.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import schema from './content-types/community/schema.json';
import userSchema from '../../extensions/users-permissions/content-types/user/schema.json';

describe('community schema (REA-111)', () => {
  const a = schema.attributes as Record<string, any>;
  it('tem dono, criador e ocultação', () => {
    expect(a.owner).toMatchObject({ type: 'relation', relation: 'manyToOne', target: 'plugin::users-permissions.user', inversedBy: 'owned_communities' });
    expect(a.created_by).toMatchObject({ type: 'relation', relation: 'manyToOne', target: 'plugin::users-permissions.user', inversedBy: 'created_communities' });
    expect(a.hidden_by).toMatchObject({ type: 'relation', relation: 'manyToOne', target: 'plugin::users-permissions.user' });
    expect(a.hidden_at).toMatchObject({ type: 'datetime' });
    expect(a.hidden_reason).toMatchObject({ type: 'text' });
  });
  it('title_key é único e logo é uma imagem', () => {
    expect(a.title_key).toMatchObject({ type: 'string', unique: true });
    expect(a.logo).toMatchObject({ type: 'media', multiple: false, allowedTypes: ['images'] });
  });
  it('o user tem as relações inversas', () => {
    const u = userSchema.attributes as Record<string, any>;
    expect(u.owned_communities).toMatchObject({ relation: 'oneToMany', target: 'api::community.community', mappedBy: 'owner' });
    expect(u.created_communities).toMatchObject({ relation: 'oneToMany', target: 'api::community.community', mappedBy: 'created_by' });
  });
});
```

`src/api/community/services/community.test.ts` (o service é uma factory; teste as funções extraídas `withTitleKey` e `deletionData`, que o service usa):

```ts
import { describe, it, expect } from 'vitest';
import { withTitleKey, deletionData } from './community-helpers';

describe('community service helpers', () => {
  it('calcula title_key quando o título vem', () => {
    expect(withTitleKey({ title: 'GDG Goiânia' })).toEqual({ title: 'GDG Goiânia', title_key: 'gdg goiania' });
  });
  it('não mexe em title_key sem título', () => {
    expect(withTitleKey({ short_description: 'x' })).toEqual({ short_description: 'x' });
  });
  it('excluir marca deleted_at e libera o nome', () => {
    const now = new Date('2026-12-02T12:00:00Z');
    expect(deletionData({ foo: 1 }, now)).toEqual({ foo: 1, deleted_at: now, title_key: null });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `yarn vitest run src/api/community`
Expected: FAIL, porque os atributos não existem e o módulo `./community-helpers` também não.

- [ ] **Step 3: Implement**

Em `schema.json`, acrescente em `attributes`:

```json
"owner": { "type": "relation", "relation": "manyToOne", "target": "plugin::users-permissions.user", "inversedBy": "owned_communities" },
"created_by": { "type": "relation", "relation": "manyToOne", "target": "plugin::users-permissions.user", "inversedBy": "created_communities" },
"title_key": { "type": "string", "unique": true },
"logo": { "type": "media", "multiple": false, "allowedTypes": ["images"] },
"hidden_at": { "type": "datetime" },
"hidden_reason": { "type": "text" },
"hidden_by": { "type": "relation", "relation": "manyToOne", "target": "plugin::users-permissions.user" }
```

Em `user/schema.json`, acrescente:

```json
"owned_communities": { "type": "relation", "relation": "oneToMany", "target": "api::community.community", "mappedBy": "owner" },
"created_communities": { "type": "relation", "relation": "oneToMany", "target": "api::community.community", "mappedBy": "created_by" }
```

Crie `src/api/community/services/community-helpers.ts`:

```ts
import { titleKey } from '../../../utils/title-key';

export const withTitleKey = <T extends Record<string, any>>(data: T): T =>
  data && typeof data.title === 'string' ? { ...data, title_key: titleKey(data.title) } : data;

export const deletionData = <T extends Record<string, any>>(data: T, now = new Date()) => ({
  ...data,
  deleted_at: now,
  title_key: null,
});
```

E troque o service:

```ts
import { factories } from '@strapi/strapi';
import { generateUniqueSlug } from '../../../utils/slug';
import { withTitleKey, deletionData } from './community-helpers';

export default factories.createCoreService('api::community.community', ({ strapi }) => ({
  async create(params: any) {
    params.data = withTitleKey(params.data);
    if (params.data.title && !params.data.slug) {
      params.data.slug = await generateUniqueSlug(strapi, 'api::community.community', params.data.title);
    }
    return super.create(params);
  },

  // REA-111 (D15): renaming keeps the slug, so shared links keep working. Only an explicit
  // slug (sent by the BFF for an admin) changes it.
  async update(documentId: string, params: any) {
    params.data = withTitleKey(params.data);
    return super.update(documentId, params);
  },

  async delete(documentId: string, params: any) {
    return super.update(documentId, { ...params, data: deletionData(params?.data ?? {}) });
  },
}));
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `yarn test`
Expected: PASS (a suíte inteira).

- [ ] **Step 5: Regenerate types and boot check**

Run: `yarn strapi ts:generate-types && yarn build`
Expected: o build termina sem erro e `types/generated/contentTypes.d.ts` passa a ter os campos novos.

- [ ] **Step 6: Commit**

```bash
git add src/api/community src/extensions/users-permissions/content-types/user/schema.json types/generated
git commit -m "feat(REA-111): dono, criador, title_key, logo e ocultação na comunidade"
```

### Task 3: `community-log` e o `kind` de posse (Strapi)

**Files:**
- Create: `src/api/community-log/content-types/community-log/schema.json`, `src/api/community-log/controllers/community-log.ts`, `src/api/community-log/routes/community-log.ts`, `src/api/community-log/services/community-log.ts`
- Modify: `src/api/management-invite/content-types/management-invite/schema.json`
- Test: `src/api/community-log/schema.test.ts`, `src/api/management-invite/schema.test.ts`

**Interfaces:**
- Produces: a coleção `/community-logs` com os campos `community`, `action`, `actor`, `actor_email`, `target`, `target_email` e `note`; o `kind` `community_ownership`.

- [ ] **Step 1: Write the failing tests**

`src/api/community-log/schema.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import schema from './content-types/community-log/schema.json';

describe('community-log schema', () => {
  const a = schema.attributes as Record<string, any>;
  it('é uma coleção sem rascunho', () => {
    expect(schema.kind).toBe('collectionType');
    expect(schema.options.draftAndPublish).toBe(false);
  });
  it('registra as ações da spec', () => {
    expect(a.action.enum).toEqual([
      'created', 'updated_owner', 'manager_added', 'manager_removed', 'manager_left',
      'ownership_invited', 'ownership_transferred', 'hidden', 'unhidden', 'deleted',
    ]);
    expect(a.action.required).toBe(true);
  });
  it('liga comunidade, autor e alvo', () => {
    expect(a.community).toMatchObject({ type: 'relation', relation: 'manyToOne', target: 'api::community.community' });
    expect(a.actor).toMatchObject({ type: 'relation', relation: 'manyToOne', target: 'plugin::users-permissions.user' });
    expect(a.target).toMatchObject({ type: 'relation', relation: 'manyToOne', target: 'plugin::users-permissions.user' });
    expect(a.actor_email.type).toBe('string');
    expect(a.target_email.type).toBe('string');
    expect(a.note.type).toBe('text');
  });
});
```

Em `src/api/management-invite/schema.test.ts`, acrescente:

```ts
it('aceita o convite de posse de comunidade (REA-111)', () => {
  expect(schema.attributes.kind.enum).toEqual(['community_organizer', 'event_manager', 'community_ownership']);
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `yarn vitest run src/api/community-log src/api/management-invite`
Expected: FAIL.

- [ ] **Step 3: Implement**

`schema.json`:

```json
{
  "kind": "collectionType",
  "collectionName": "community_logs",
  "info": { "singularName": "community-log", "pluralName": "community-logs", "displayName": "Community log", "description": "REA-111: quem entrou, saiu, virou dono, ocultou ou excluiu. Só o BFF lê e grava." },
  "options": { "draftAndPublish": false },
  "attributes": {
    "community": { "type": "relation", "relation": "manyToOne", "target": "api::community.community" },
    "action": { "type": "enumeration", "required": true, "enum": ["created", "updated_owner", "manager_added", "manager_removed", "manager_left", "ownership_invited", "ownership_transferred", "hidden", "unhidden", "deleted"] },
    "actor": { "type": "relation", "relation": "manyToOne", "target": "plugin::users-permissions.user" },
    "actor_email": { "type": "string" },
    "target": { "type": "relation", "relation": "manyToOne", "target": "plugin::users-permissions.user" },
    "target_email": { "type": "string" },
    "note": { "type": "text" }
  }
}
```

O controller, a rota e o service são as factories core, como em `src/api/management-invite/`:

```ts
// controllers/community-log.ts
import { factories } from '@strapi/strapi';
export default factories.createCoreController('api::community-log.community-log');
// routes/community-log.ts
import { factories } from '@strapi/strapi';
export default factories.createCoreRouter('api::community-log.community-log');
// services/community-log.ts
import { factories } from '@strapi/strapi';
export default factories.createCoreService('api::community-log.community-log');
```

No `management-invite/schema.json`, o enum `kind` passa a ser `["community_organizer", "event_manager", "community_ownership"]`.

- [ ] **Step 4: Run the suite, regenerate types**

Run: `yarn test && yarn strapi ts:generate-types && yarn build`
Expected: PASS e build sem erro.

- [ ] **Step 5: Commit**

```bash
git add src/api/community-log src/api/management-invite types/generated
git commit -m "feat(REA-111): histórico da comunidade e convite de posse"
```

### Task 4: Revogar o CRUD de community e preencher o `title_key` (Strapi)

**Files:**
- Modify: `src/roles/definitions.ts`
- Test: `src/roles/ensure-roles.test.ts` (ou um `definitions.test.ts` novo, se o primeiro não cobrir as listas)
- Create: `src/migrations-boot/community-title-keys.ts`, `src/migrations-boot/community-title-keys.test.ts`
- Modify: `src/index.ts`

**Interfaces:**
- Consumes: `titleKey` (Task 1); `title_key` (Task 2).
- Produces: `backfillCommunityTitleKeys(strapi): Promise<{ updated: number; collisions: Array<[string, string]> }>`.

- [ ] **Step 1: Write the failing tests**

Teste das permissões:

```ts
import { describe, it, expect } from 'vitest';
import { ROLE_DEFINITIONS, AUTHENTICATED_ACTIONS } from './definitions';

const COMMUNITY_WRITES = ['create', 'update', 'delete'].map((a) => `api::community.community.${a}`);

describe('REA-111: só o BFF escreve community', () => {
  it('authenticated não tem create/update/delete de community', () => {
    for (const action of COMMUNITY_WRITES) expect(AUTHENTICATED_ACTIONS).not.toContain(action);
  });
  it('todo papel revoga essas ações nas bases que já as têm', () => {
    for (const role of ROLE_DEFINITIONS.filter((r) => r.type !== 'public')) {
      for (const action of COMMUNITY_WRITES) expect(role.revoke ?? []).toContain(action);
    }
  });
  it('find e findOne continuam públicos', () => {
    const pub = ROLE_DEFINITIONS.find((r) => r.type === 'public')!;
    expect(pub.actions).toEqual(expect.arrayContaining(['api::community.community.find', 'api::community.community.findOne']));
  });
});
```

> Leia `src/roles/definitions.ts` antes de escrever o teste: ajuste os nomes `ROLE_DEFINITIONS`, `AUTHENTICATED_ACTIONS`, `actions` e `revoke` aos exportados de verdade (o levantamento encontrou `AUTHENTICATED_ACTIONS`, as listas `revoke` e `ASSIGNABLE_ROLE_TYPES`). Não renomeie nada no código para caber no teste.

Teste da migração:

```ts
import { describe, it, expect, vi } from 'vitest';
import { backfillCommunityTitleKeys } from './community-title-keys';

const strapiWith = (rows: any[]) => {
  const update = vi.fn().mockResolvedValue({});
  const warn = vi.fn();
  return {
    strapi: {
      documents: () => ({ findMany: vi.fn().mockResolvedValue(rows), update }),
      log: { warn, info: vi.fn() },
    } as any,
    update,
    warn,
  };
};

describe('backfillCommunityTitleKeys', () => {
  it('preenche só as que não têm e ignora as excluídas', async () => {
    const { strapi, update } = strapiWith([
      { documentId: 'a', title: 'GDG Goiânia', title_key: null, deleted_at: null },
      { documentId: 'b', title: 'React', title_key: 'react', deleted_at: null },
      { documentId: 'c', title: 'Velha', title_key: null, deleted_at: '2026-01-01' },
    ]);
    const r = await backfillCommunityTitleKeys(strapi);
    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith({ documentId: 'a', data: { title_key: 'gdg goiania' } });
    expect(r.updated).toBe(1);
  });
  it('colisão: deixa a segunda sem chave e avisa, sem lançar', async () => {
    const { strapi, update, warn } = strapiWith([
      { documentId: 'a', title: 'GDG Goiânia', title_key: null, deleted_at: null },
      { documentId: 'b', title: 'gdg goiania', title_key: null, deleted_at: null },
    ]);
    const r = await backfillCommunityTitleKeys(strapi);
    expect(update).toHaveBeenCalledTimes(1);
    expect(r.collisions).toEqual([['a', 'b']]);
    expect(warn).toHaveBeenCalled();
  });
  it('é idempotente', async () => {
    const { strapi, update } = strapiWith([{ documentId: 'a', title: 'X', title_key: 'x', deleted_at: null }]);
    await backfillCommunityTitleKeys(strapi);
    expect(update).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `yarn vitest run src/roles src/migrations-boot`
Expected: FAIL.

- [ ] **Step 3: Implement**

Em `definitions.ts`:
- tire `api::community.community.create`, `.update` e `.delete` de `AUTHENTICATED_ACTIONS`;
- acrescente essas três ações à lista `revoke` de `authenticated`, `event-manager`, `community-manager` e `admin`, mantendo o formato das revogações que já existem.

Comentário junto da mudança: `// REA-111: only the BFF (integration token) writes communities; ownership rules live there.`

`src/migrations-boot/community-title-keys.ts`:

```ts
import { titleKey } from '../utils/title-key';

/** REA-111: fills title_key of live communities. Never throws on a collision (logs it). */
export const backfillCommunityTitleKeys = async (strapi: any) => {
  const docs = strapi.documents('api::community.community');
  const rows = await docs.findMany({ fields: ['documentId', 'title', 'title_key', 'deleted_at'], limit: -1 });
  const live = rows.filter((r: any) => !r.deleted_at);
  const owner = new Map<string, string>();
  for (const r of live) if (r.title_key) owner.set(r.title_key, r.documentId);

  let updated = 0;
  const collisions: Array<[string, string]> = [];
  for (const r of live) {
    if (r.title_key) continue;
    const key = titleKey(r.title);
    if (!key) continue;
    const taken = owner.get(key);
    if (taken) {
      collisions.push([taken, r.documentId]);
      strapi.log.warn(`[REA-111] community ${r.documentId} has the same name as ${taken}; title_key left empty`);
      continue;
    }
    await docs.update({ documentId: r.documentId, data: { title_key: key } });
    owner.set(key, r.documentId);
    updated += 1;
  }
  return { updated, collisions };
};
```

Em `src/index.ts`, no `bootstrap`, depois de `ensureRoles` e das atribuições iniciais, com o mesmo padrão de `try/catch` que elas usam:

```ts
try {
  const r = await backfillCommunityTitleKeys(strapi);
  if (r.updated || r.collisions.length) strapi.log.info(`[REA-111] title_key: ${r.updated} filled, ${r.collisions.length} collisions`);
} catch (err) {
  strapi.log.error(`[REA-111] title_key backfill failed: ${(err as Error).message}`);
}
```

- [ ] **Step 4: Run the suite and boot locally**

Run: `yarn test && yarn build && yarn develop` (base local). Confira no log que o bootstrap terminou e, no admin do Strapi, que o papel Authenticated não tem mais create/update/delete em Community.
Expected: PASS; o boot sem erro.

- [ ] **Step 5: Commit and open the PR**

```bash
git add src/roles src/migrations-boot src/index.ts
git commit -m "feat(REA-111): só o BFF escreve comunidades; preenche title_key"
git push -u origin REA-111-autoatendimento-comunidades
gh pr create --title "REA-111: comunidade com dono, histórico e escrita só pelo BFF" --body "<resumo + link da spec + 'não fazer merge sem o Pedro'>"
```

---

## Parte 2: BFF

### Task 5: `titleKey` no BFF

**Files:**
- Create: `src/utils/title-key/index.js`
- Test: `src/utils/title-key/index.test.js`

**Interfaces:**
- Produces: `titleKey(title) → string | null`, idêntica à da Task 1.

- [ ] **Step 1: Write the failing test.** Use os mesmos casos da Task 1, com `import { titleKey } from './index';`.
- [ ] **Step 2: Run** `yarn vitest run src/utils/title-key`. Expected: FAIL.
- [ ] **Step 3: Implement**

```js
/** REA-111: same rule as the Strapi `src/utils/title-key.ts`; keep both in sync. */
export const titleKey = (title) => {
  const key = String(title ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  return key || null;
};
```

- [ ] **Step 4: Run** `yarn vitest run src/utils/title-key`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(REA-111): titleKey no BFF"`.

### Task 6: Regras de acesso da comunidade (`utils/auth`)

**Files:**
- Modify: `src/utils/auth/index.js`
- Modify: `src/dataSources/manager-integration/authz/index.js` (populate de `findCommunityWithOrganizers`)
- Test: `src/utils/auth/index.test.js`

**Interfaces:**
- Produces (exportadas):
  - `ownsCommunity(user, community) → boolean`
  - `managesCommunity(user, community) → boolean`
  - `canCreateCommunity(user) → { ok: true } | { ok: false, missing: Array<'name'|'cpf'> }`
  - `requireCommunityOwner(ctx, communityId) → Promise<community>`
  - `requireCommunityOrganizer(ctx, communityId) → Promise<community>` (passa a **devolver** a comunidade carregada)
  - `loadCommunityForAuth(ctx, communityId) → Promise<community|null>` (exporta o `loadCommunity` que já existe)
- A comunidade carregada traz `documentId`, `title`, `slug`, `hidden_at`, `hidden_reason`, `owner { documentId, email, name }`, `organizers { documentId, email, name }` e `created_by { documentId }`.

- [ ] **Step 1: Write the failing tests**

```js
import { describe, it, expect, vi } from 'vitest';
import { ownsCommunity, managesCommunity, canCreateCommunity, requireCommunityOwner, requireCommunityOrganizer } from './index';

const admin = { documentId: 'u-adm', role: { type: 'admin' } };
const dono = { documentId: 'u-dono', role: { type: 'community-manager' }, name: 'Dono', cpf: '52998224725' };
const mgr = { documentId: 'u-mgr', role: { type: 'community-manager' } };
const evm = { documentId: 'u-evm', role: { type: 'event-manager' } };
const fora = { documentId: 'u-x', role: { type: 'community-manager' } };
const C = { documentId: 'c-1', owner: { documentId: 'u-dono' }, organizers: [{ documentId: 'u-dono' }, { documentId: 'u-mgr' }, { documentId: 'u-evm' }] };

describe('ownsCommunity / managesCommunity', () => {
  it.each([
    [admin, true, true],
    [dono, true, true],
    [mgr, false, true],
    [evm, false, false], // está em organizers mas sem o papel
    [fora, false, false],
    [null, false, false],
  ])('%o', (user, owns, manages) => {
    expect(ownsCommunity(user, C)).toBe(owns);
    expect(managesCommunity(user, C)).toBe(manages);
  });
  it('comunidade sem dono: só o admin é dono', () => {
    expect(ownsCommunity(dono, { ...C, owner: null })).toBe(false);
    expect(ownsCommunity(admin, { ...C, owner: null })).toBe(true);
  });
});

describe('canCreateCommunity', () => {
  it('exige nome e CPF', () => {
    expect(canCreateCommunity({ name: 'A', cpf: '1' })).toEqual({ ok: true });
    expect(canCreateCommunity({ name: '', cpf: null })).toEqual({ ok: false, missing: ['name', 'cpf'] });
    expect(canCreateCommunity({ name: 'A' })).toEqual({ ok: false, missing: ['cpf'] });
  });
});

describe('require*', () => {
  const ctx = (user) => ({ user, dataSources: { managerIntegration: { findCommunityWithOrganizers: vi.fn().mockResolvedValue(C) } } });
  it('requireCommunityOwner barra o manager', async () => {
    await expect(requireCommunityOwner(ctx(mgr), 'c-1')).rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
    await expect(requireCommunityOwner(ctx(dono), 'c-1')).resolves.toMatchObject({ documentId: 'c-1' });
  });
  it('requireCommunityOrganizer devolve a comunidade', async () => {
    await expect(requireCommunityOrganizer(ctx(mgr), 'c-1')).resolves.toMatchObject({ documentId: 'c-1' });
    await expect(requireCommunityOrganizer(ctx(admin), 'c-1')).resolves.toMatchObject({ documentId: 'c-1' });
  });
  it('anônimo recebe UNAUTHENTICATED', async () => {
    await expect(requireCommunityOwner(ctx(null), 'c-1')).rejects.toMatchObject({ extensions: { code: 'UNAUTHENTICATED' } });
  });
});
```

- [ ] **Step 2: Run** `yarn vitest run src/utils/auth`. Expected: FAIL (as funções não existem).
- [ ] **Step 3: Implement** em `src/utils/auth/index.js`, perto de `requireCommunityOrganizer`:

```js
const hasId = (users, id) => idsOf(users).includes(id);

/** REA-111: admin, or the community's owner. Old communities have no owner (only admin). */
export const ownsCommunity = (user, community) => {
  if (!user) return false;
  if (isAdmin(user)) return true;
  return Boolean(community?.owner?.documentId) && community.owner.documentId === user.documentId;
};

/** Admin, or a community-manager listed in organizers (the owner is listed too). */
export const managesCommunity = (user, community) => {
  if (!user) return false;
  if (isAdmin(user)) return true;
  return isCommunityManager(user) && hasId(community?.organizers, user.documentId);
};

/** D2: a complete profile (name and CPF) is needed to create a community. */
export const canCreateCommunity = (user) => {
  const missing = [];
  if (!String(user?.name || '').trim()) missing.push('name');
  if (!String(user?.cpf || '').trim()) missing.push('cpf');
  return missing.length ? { ok: false, missing } : { ok: true };
};

export const loadCommunityForAuth = (ctx, communityId) => (communityId ? loadCommunity(ctx, communityId) : Promise.resolve(null));

export const requireCommunityOrganizer = async (ctx, communityId) => {
  const user = requireUser(ctx);
  const community = await loadCommunityForAuth(ctx, communityId);
  if (isAdmin(user) && community) return community;
  if (!community || !managesCommunity(user, community)) {
    throw forbiddenError('Apenas organizadores da comunidade podem fazer esta operação.');
  }
  return community;
};

export const requireCommunityOwner = async (ctx, communityId) => {
  const user = requireUser(ctx);
  const community = await loadCommunityForAuth(ctx, communityId);
  if (!community || !ownsCommunity(user, community)) {
    throw forbiddenError('Apenas o dono da comunidade pode fazer esta operação.');
  }
  return community;
};
```

> Comportamento novo: o admin recebe `FORBIDDEN` numa comunidade que não existe, em vez de passar sem carregar. Confira se algum teste de `src/__tests__/authorization.test.js` dependia disso. Se depender, ajuste o teste para o comportamento novo e anote no commit.

Em `authz/index.js`, o populate de `findCommunityWithOrganizers` passa a incluir `owner`, `created_by` e os campos `hidden_at` e `hidden_reason` (o padrão da função que já existe; os campos de pessoa limitados a `documentId`, `email` e `name`).

- [ ] **Step 4: Run** `yarn test`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(REA-111): regras de dono e manager da comunidade"`.

### Task 7: Papéis ao entrar e sair (`services/community-roles`)

**Files:**
- Create: `src/services/community-roles/index.js`, `src/services/community-roles/index.test.js`
- Modify: `src/services/management-invite/index.js` (o `grant` passa a usar `raiseRole`)
- Modify: `src/dataSources/manager-integration/communities/index.js` (`countOrganizedCommunities(userDocumentId)`)

**Interfaces:**
- Produces:
  - `raiseRole(ds, user, targetType, { actorId, actorEmail }) → Promise<string>`: devolve o papel final e nunca rebaixa.
  - `recomputeRoleAfterLeaving(ds, user, { actorId, actorEmail }) → Promise<string>`: devolve o papel final.
- Consumes:
  - do datasource: `adminFindRoles`, `adminSetUserRoleId`, `adminCreateRoleChange` (já existem), `findManagedEvents(userDocumentId)` (já existe em `management`) e o novo `countOrganizedCommunities(userDocumentId)`, que conta as comunidades com `organizers.documentId = id` e `deleted_at` nulo;
  - `clearUserCache` e `roleRank`/`roleOf` de `utils/auth`.

- [ ] **Step 1: Write the failing tests**

```js
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { raiseRole, recomputeRoleAfterLeaving } from './index';

vi.mock('../../utils/auth', async (orig) => ({ ...(await orig()), clearUserCache: vi.fn() }));

const ROLES = [{ id: 10, type: 'authenticated' }, { id: 11, type: 'event-manager' }, { id: 12, type: 'community-manager' }, { id: 13, type: 'admin' }];
const makeDs = (o = {}) => ({
  adminFindRoles: vi.fn().mockResolvedValue(ROLES),
  adminSetUserRoleId: vi.fn().mockResolvedValue({}),
  adminCreateRoleChange: vi.fn().mockResolvedValue({}),
  countOrganizedCommunities: vi.fn().mockResolvedValue(0),
  findManagedEvents: vi.fn().mockResolvedValue([]),
  ...o,
});
const who = (type) => ({ id: 5, documentId: 'u-5', email: 'p@x.io', role: { type } });
const actor = { actorId: 'u-1', actorEmail: 'autoatendimento' };

describe('raiseRole', () => {
  it('sobe authenticated → community-manager e audita', async () => {
    const ds = makeDs();
    expect(await raiseRole(ds, who('authenticated'), 'community-manager', actor)).toBe('community-manager');
    expect(ds.adminSetUserRoleId).toHaveBeenCalledWith('5', 12);
    expect(ds.adminCreateRoleChange).toHaveBeenCalledWith(expect.objectContaining({ from_role: 'authenticated', to_role: 'community-manager', actor_email: 'autoatendimento' }));
  });
  it('não rebaixa admin', async () => {
    const ds = makeDs();
    expect(await raiseRole(ds, who('admin'), 'community-manager', actor)).toBe('admin');
    expect(ds.adminSetUserRoleId).not.toHaveBeenCalled();
  });
});

describe('recomputeRoleAfterLeaving', () => {
  it('ainda organiza outra: mantém', async () => {
    const ds = makeDs({ countOrganizedCommunities: vi.fn().mockResolvedValue(1) });
    expect(await recomputeRoleAfterLeaving(ds, who('community-manager'), actor)).toBe('community-manager');
    expect(ds.adminSetUserRoleId).not.toHaveBeenCalled();
  });
  it('gerencia evento: vira event-manager', async () => {
    const ds = makeDs({ findManagedEvents: vi.fn().mockResolvedValue([{ documentId: 'ev' }]) });
    expect(await recomputeRoleAfterLeaving(ds, who('community-manager'), actor)).toBe('event-manager');
    expect(ds.adminSetUserRoleId).toHaveBeenCalledWith('5', 11);
  });
  it('nada mais: vira authenticated', async () => {
    const ds = makeDs();
    expect(await recomputeRoleAfterLeaving(ds, who('community-manager'), actor)).toBe('authenticated');
  });
  it('admin nunca muda', async () => {
    const ds = makeDs();
    expect(await recomputeRoleAfterLeaving(ds, who('admin'), actor)).toBe('admin');
    expect(ds.countOrganizedCommunities).not.toHaveBeenCalled();
  });
  it('event-manager que sai de comunidade continua event-manager', async () => {
    const ds = makeDs({ findManagedEvents: vi.fn().mockResolvedValue([{ documentId: 'ev' }]) });
    expect(await recomputeRoleAfterLeaving(ds, who('event-manager'), actor)).toBe('event-manager');
    expect(ds.adminSetUserRoleId).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run** `yarn vitest run src/services/community-roles`. Expected: FAIL.
- [ ] **Step 3: Implement**

```js
import { ROLES, roleOf, roleRank, clearUserCache } from '../../utils/auth';

const setRole = async (ds, user, from, to, { actorId, actorEmail }) => {
  const roles = await ds.adminFindRoles();
  const roleId = roles.find((r) => r.type === to)?.id;
  if (roleId == null) {
    console.error(`[community-roles] role "${to}" does not exist in the Hub Strapi`);
    return from;
  }
  await ds.adminSetUserRoleId(String(user.id), roleId);
  try {
    await ds.adminCreateRoleChange({
      actor: actorId || null,
      actor_email: actorEmail || null,
      target: user.documentId,
      target_email: user.email || null,
      from_role: from,
      to_role: to,
    });
  } catch (err) {
    console.error(`[community-roles] role change not recorded: ${err.message}`);
  }
  clearUserCache();
  return to;
};

/** Raises the role to `target` when lower. Never lowers. */
export const raiseRole = async (ds, user, target, actor = {}) => {
  const from = roleOf(user) || ROLES.AUTHENTICATED;
  if (roleRank(from) >= roleRank(target)) return from;
  return setRole(ds, user, from, target, actor);
};

/** D6: after leaving a community, a person who organizes none goes back to event-manager or authenticated. */
export const recomputeRoleAfterLeaving = async (ds, user, actor = {}) => {
  const from = roleOf(user) || ROLES.AUTHENTICATED;
  if (from === ROLES.ADMIN) return from;
  if (from !== ROLES.COMMUNITY_MANAGER) return from;
  if ((await ds.countOrganizedCommunities(user.documentId)) > 0) return from;
  const events = await ds.findManagedEvents(user.documentId);
  const to = events.length > 0 ? ROLES.EVENT_MANAGER : ROLES.AUTHENTICATED;
  return setRole(ds, user, from, to, actor);
};
```

> Confira o nome das constantes em `ROLES` (`src/utils/auth/index.js:104`); o levantamento encontrou `admin`, `community-manager`, `event-manager` e `authenticated`, mas use as chaves reais.

Em `management-invite/index.js`, troque o bloco de subida de papel do `grant` (`const target = ROLE_OF_KIND…` até `clearUserCache()`) por:

```js
const role = await raiseRole(ds, user, ROLE_OF_KIND[invite.kind], {
  actorId: invite.invited_by?.documentId || null,
  actorEmail: invite.invited_by_email ? `convite de ${invite.invited_by_email}` : 'convite',
});
```

No datasource `communities`:

```js
const countOrganizedCommunities = async (userDocumentId, headers) => {
  const query = buildQuery(
    { organizers: { documentId: { eq: userDocumentId } }, deleted_at: { null: true } },
    [], { pageSize: 1 }, '', [],
  );
  const res = await fetch(`/communities?${query}`, 'GET', headers);
  return res?.meta?.pagination?.total ?? 0;
};
```

e exponha `countOrganizedCommunities: (id) => countOrganizedCommunities(id, headers)` no objeto devolvido.

> `findManagedEvents` está no datasource `management`. Ele já está no mesmo `managerIntegration`; confira a assinatura (`userId` ou `documentId`) em `src/dataSources/manager-integration/management/index.js:65` e passe o que ele espera.

- [ ] **Step 4: Run** `yarn test`. Expected: PASS, inclusive `src/services/management-invite/index.test.js`, sem mudar o comportamento.
- [ ] **Step 5: Commit** `git commit -m "feat(REA-111): subida e volta de papel ao entrar e sair de comunidades"`.

### Task 8: Schema GraphQL, datasource e `community-log`

**Files:**
- Modify: `src/types/Community.graphql`, `src/types/Management.graphql`
- Modify: `src/dataSources/manager-integration/communities/index.js`
- Create: `src/dataSources/manager-integration/community-log/index.js`; registre-o em `src/dataSources/manager-integration/index.js`
- Test: `src/resolvers/Community/index.test.js` (o teste de schema carrega `typeDefs`; siga o que esse arquivo já faz)

**Interfaces:**
- Produces, no datasource (todas com o token de integração):
  - `findCommunityByTitleKey(key, excludeId?) → community|null` (inclui ocultas, exclui `deleted_at`);
  - `countCommunitiesCreatedBy(userDocumentId, { activeOnly: boolean, since?: ISOString }) → number`;
  - `replaceCommunityLinks(communityDocumentId, links: Array<{name,url}>) → void`;
  - `findAdminUsers() → Array<{ documentId, email, name }>`;
  - `createCommunityLog(entry) → void`;
  - `findCommunityLog(communityDocumentId) → Array<entry>` (ordenado por `createdAt:desc`, com limite de 200).
- Produces, no schema: os tipos e operações da seção "Schema GraphQL" da spec, exatamente com aqueles nomes. Mais:

```graphql
type CommunityLogEntry { id: ID!, action: String!, actorEmail: String, targetEmail: String, note: String, createdAt: String! }
```

Em `Management.graphql`:
- `CommunityOrganizers` ganha `ownerId: ID`;
- `ManagementInvitePreview` já tem `kind`, e o enum de kind passa a aceitar `community_ownership`.

- [ ] **Step 1: Write the failing test** (em `src/resolvers/Community/index.test.js`, ou num `schema.test.js` ao lado; use o mesmo carregamento de `typeDefs` que os testes do BFF já usam):

```js
it('REA-111: schema de comunidade', () => {
  const sdl = print(typeDefs); // ou a string já carregada pelo teste existente
  for (const piece of [
    'communityNameAvailable(title: String!, excludeId: ID): CommunityNameCheck!',
    'communityLog(communityId: ID!): [CommunityLogEntry!]!',
    'setCommunityLinks(communityId: ID!, links: [CommunityLinkInput!]!): Community',
    'hideCommunity(id: ID!, reason: String!): Community',
    'unhideCommunity(id: ID!): Community',
    'setCommunityOwner(communityId: ID!, userId: ID!): Community',
    'inviteCommunityOwnership(communityId: ID!, userId: ID!): ManagementInvite',
    'leaveCommunity(communityId: ID!): Boolean!',
    'viewerRole: String',
    'hidden: Boolean!',
  ]) expect(sdl).toContain(piece);
  expect(sdl).not.toMatch(/input CommunityInput \{[^}]*organizers/);
});
```

- [ ] **Step 2: Run** `yarn vitest run src/resolvers/Community`. Expected: FAIL.
- [ ] **Step 3: Implement** o SDL (copie da spec), o datasource e o `community-log`:

```js
// src/dataSources/manager-integration/community-log/index.js
import managerNetworkUtils from '../../../utils/network/manager';
const { fetch, buildQuery } = managerNetworkUtils;

const createCommunityLog = (data, headers) => fetch('/community-logs', 'POST', headers, { data });

const findCommunityLog = async (communityDocumentId, headers) => {
  const query = buildQuery(
    { community: { documentId: { eq: communityDocumentId } } },
    ['createdAt:desc'], { pageSize: 200 }, '', [],
  );
  const res = await fetch(`/community-logs?${query}`, 'GET', headers);
  return res?.data ?? [];
};

const communityLog = ({ headers }) => ({
  createCommunityLog: (data) => createCommunityLog(data, headers),
  findCommunityLog: (id) => findCommunityLog(id, headers),
});
export default communityLog;
```

No datasource `communities`, siga o mesmo padrão:
- `findCommunityByTitleKey`: filtro `{ title_key: { eq: key }, deleted_at: { null: true }, ...(excludeId ? { documentId: { ne: excludeId } } : {}) }`, `pageSize: 1`.
- `countCommunitiesCreatedBy`: filtro `{ created_by: { documentId: { eq: id } }, ...(activeOnly ? { deleted_at: { null: true } } : {}), ...(since ? { createdAt: { gte: since } } : {}) }`; lê `meta.pagination.total`.
- `replaceCommunityLinks`:
  - lê os links atuais (`/links?filters[community][documentId][$eq]=…`);
  - apaga cada um com `DELETE /links/:documentId`;
  - cria os novos com `POST /links`, `{ data: { title: name, value: url, community: communityDocumentId } }`. O BFF mapeia `title→name` e `value→url` (veja o resolver `Community.links`). **Confira o nome da coleção de links e dos campos no Strapi** (`src/api/link/content-types/link/schema.json`) antes de escrever.
- `findAdminUsers`: `/users?filters[role][type][$eq]=admin&fields[0]=documentId&fields[1]=email&fields[2]=name`. Siga como `admin-users` já consulta usuários.

- [ ] **Step 4: Run** `yarn test`. Expected: PASS. Os resolvers novos ainda não existem; se o Apollo exigir resolver para todo campo do schema, a Task 9 os cria. Se o teste de boot do schema falhar por isso, adicione resolvers que lançam `new GraphQLError('Não implementado')` e registre isso no commit; as Tasks 9 a 12 os substituem.
- [ ] **Step 5: Commit** `git commit -m "feat(REA-111): schema e datasources da gestão de comunidades"`.

### Task 9: Criar comunidade, checar nome e e-mail ao admin

**Files:**
- Create: `src/services/community/index.js`, `src/services/community/create.test.js`
- Create: `src/services/email/templates/community-created-admin.js` (+ testes em `src/services/email/templates/community-emails.test.js`)
- Modify: `src/resolvers/Community/index.js` (`createCommunity`, `communityNameAvailable`)

**Interfaces:**
- Consumes: `titleKey` (Task 5), `canCreateCommunity`, `isAdmin` e `requireUser` (Task 6), `raiseRole` (Task 7), o datasource (Task 8), `sendEmail` (`src/services/email`).
- Produces:
  - `createCommunity(ctx, { data, now = new Date(), send = sendEmail }) → community`;
  - `nameAvailable(ctx, { title, excludeId }) → { available, existing }`;
  - `logCommunity(ds, entry) → void` (só registra; uma falha vai para o `console.error`);
  - `communityError(code, message, extra?) → GraphQLError`.

- [ ] **Step 1: Write the failing tests**

```js
import { describe, it, expect, vi } from 'vitest';
import { createCommunity, nameAvailable } from './index';

vi.mock('../email', () => ({ sendEmail: vi.fn().mockResolvedValue({}) }));
vi.mock('../community-roles', () => ({ raiseRole: vi.fn().mockResolvedValue('community-manager'), recomputeRoleAfterLeaving: vi.fn() }));

const NOW = new Date('2026-12-02T12:00:00Z');
const ANA = { id: 2, documentId: 'u-ana', email: 'ana@x.io', name: 'Ana', cpf: '52998224725', role: { type: 'authenticated' } };
const ADMIN = { id: 1, documentId: 'u-adm', email: 'adm@x.io', name: 'Adm', role: { type: 'admin' } };

const makeCtx = (user, o = {}) => ({
  user,
  dataSources: { managerIntegration: {
    countCommunitiesCreatedBy: vi.fn().mockResolvedValue(0),
    findCommunityByTitleKey: vi.fn().mockResolvedValue(null),
    createCommunity: vi.fn().mockResolvedValue({ data: { documentId: 'c-new', title: 'GDG Goiânia', slug: 'gdg-goiania' } }),
    createCommunityLog: vi.fn().mockResolvedValue({}),
    findAdminUsers: vi.fn().mockResolvedValue([{ email: 'adm@x.io' }]),
    ...o,
  } },
});

describe('createCommunity', () => {
  it('pessoa elegível: dono, criador e organizadora; sobe o papel; avisa o admin', async () => {
    const ctx = makeCtx(ANA);
    const send = vi.fn().mockResolvedValue({});
    const c = await createCommunity(ctx, { data: { title: 'GDG Goiânia', slug: 'hack', organizers: ['u-x'] }, now: NOW, send });
    const ds = ctx.dataSources.managerIntegration;
    const sent = ds.createCommunity.mock.calls[0][0];
    expect(sent).toMatchObject({ title: 'GDG Goiânia', owner: 'u-ana', created_by: 'u-ana', organizers: { connect: ['u-ana'] } });
    expect(sent.slug).toBeUndefined();
    expect(c.documentId).toBe('c-new');
    const { raiseRole } = await import('../community-roles');
    expect(raiseRole).toHaveBeenCalledWith(ds, ANA, 'community-manager', expect.objectContaining({ actorEmail: 'autoatendimento' }));
    expect(ds.createCommunityLog).toHaveBeenCalledWith(expect.objectContaining({ action: 'created', community: 'c-new' }));
    await vi.waitFor(() => expect(send).toHaveBeenCalledWith(expect.objectContaining({ kind: 'community-created-admin', to: 'adm@x.io' })));
  });
  it('cadastro incompleto', async () => {
    await expect(createCommunity(makeCtx({ ...ANA, cpf: null }), { data: { title: 'X' }, now: NOW }))
      .rejects.toMatchObject({ extensions: { code: 'PROFILE_INCOMPLETE', missing: ['cpf'] } });
  });
  it('limite de 3 ativas', async () => {
    const ctx = makeCtx(ANA, { countCommunitiesCreatedBy: vi.fn().mockImplementation((_, o) => Promise.resolve(o.activeOnly ? 3 : 0)) });
    await expect(createCommunity(ctx, { data: { title: 'X' }, now: NOW })).rejects.toMatchObject({ extensions: { code: 'COMMUNITY_LIMIT_REACHED' } });
  });
  it('uma por hora', async () => {
    const ctx = makeCtx(ANA, { countCommunitiesCreatedBy: vi.fn().mockImplementation((_, o) => Promise.resolve(o.since ? 1 : 0)) });
    await expect(createCommunity(ctx, { data: { title: 'X' }, now: NOW })).rejects.toMatchObject({ extensions: { code: 'COMMUNITY_RATE_LIMITED' } });
  });
  it('nome tomado devolve a existente', async () => {
    const ctx = makeCtx(ANA, { findCommunityByTitleKey: vi.fn().mockResolvedValue({ documentId: 'c-1', title: 'GDG Goiania', slug: 'gdg' }) });
    await expect(createCommunity(ctx, { data: { title: 'gdg goiânia' }, now: NOW }))
      .rejects.toMatchObject({ extensions: { code: 'COMMUNITY_NAME_TAKEN', existing: { id: 'c-1', slug: 'gdg' } } });
  });
  it('nome vazio depois de normalizado', async () => {
    await expect(createCommunity(makeCtx(ANA), { data: { title: '!!!' }, now: NOW })).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });
  });
  it('admin: sem limite, sem dono nem organizadores, slug aceito', async () => {
    const ctx = makeCtx(ADMIN, { countCommunitiesCreatedBy: vi.fn().mockResolvedValue(99) });
    await createCommunity(ctx, { data: { title: 'Nova', slug: 'nova' }, now: NOW });
    const sent = ctx.dataSources.managerIntegration.createCommunity.mock.calls[0][0];
    expect(sent).toMatchObject({ title: 'Nova', slug: 'nova', created_by: 'u-adm' });
    expect(sent.owner).toBeUndefined();
    expect(sent.organizers).toBeUndefined();
  });
  it('dois pedidos simultâneos da mesma pessoa rodam em fila', async () => {
    let count = 0;
    const ctx = makeCtx(ANA, {
      countCommunitiesCreatedBy: vi.fn().mockImplementation((_, o) => Promise.resolve(o.since ? count : 0)),
      createCommunity: vi.fn().mockImplementation(async () => { count += 1; return { data: { documentId: `c-${count}`, title: 'X' } }; }),
    });
    const results = await Promise.allSettled([
      createCommunity(ctx, { data: { title: 'A' }, now: NOW }),
      createCommunity(ctx, { data: { title: 'B' }, now: NOW }),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected']);
  });
  it('erro de unicidade do Strapi vira COMMUNITY_NAME_TAKEN', async () => {
    const ctx = makeCtx(ANA, { createCommunity: vi.fn().mockRejectedValue(new Error('This attribute must be unique')) });
    await expect(createCommunity(ctx, { data: { title: 'X' }, now: NOW })).rejects.toMatchObject({ extensions: { code: 'COMMUNITY_NAME_TAKEN' } });
  });
});

describe('nameAvailable', () => {
  it('livre', async () => {
    expect(await nameAvailable(makeCtx(ANA), { title: 'Nova' })).toEqual({ available: true, existing: null });
  });
  it('ocupado', async () => {
    const ctx = makeCtx(ANA, { findCommunityByTitleKey: vi.fn().mockResolvedValue({ documentId: 'c-1', title: 'Nova', slug: 'nova' }) });
    expect(await nameAvailable(ctx, { title: 'nova' })).toEqual({ available: false, existing: { id: 'c-1', title: 'Nova', slug: 'nova' } });
  });
});
```

Template (`community-emails.test.js`):

```js
import { describe, it, expect } from 'vitest';
import communityCreatedAdmin from './community-created-admin';

describe('community-created-admin', () => {
  it('escapa HTML e leva os links', () => {
    const { subject, html } = communityCreatedAdmin({ title: '<b>X</b>', slug: 'x', id: 'c-1', creatorName: 'Ana', creatorEmail: 'ana@x.io', frontendUrl: 'https://hubcommunity.io' });
    expect(subject).toBe('Nova comunidade no Hub: <b>X</b>');
    expect(html).toContain('&lt;b&gt;X&lt;/b&gt;');
    expect(html).toContain('https://hubcommunity.io/communities/x');
    expect(html).toContain('https://hubcommunity.io/admin/communities/c-1');
  });
});
```

> Siga a assinatura dos templates que já existem (`services/email/templates/management-invite.js`): se eles devolvem `{ subject, html, text }` e recebem outros nomes de campos, ajuste o teste a esse formato, sem inventar um formato novo. O mesmo vale para o `sendEmail({ kind, to, ... })`.

- [ ] **Step 2: Run** `yarn vitest run src/services/community src/services/email/templates`. Expected: FAIL.
- [ ] **Step 3: Implement** em `src/services/community/index.js`:

```js
import { GraphQLError } from 'graphql';
import { titleKey } from '../../utils/title-key';
import { requireUser, isAdmin, canCreateCommunity } from '../../utils/auth';
import { raiseRole } from '../community-roles';
import { sendEmail } from '../email';
import communityCreatedAdmin from '../email/templates/community-created-admin';

export const MAX_ACTIVE_COMMUNITIES = 3;
const HOUR_MS = 60 * 60 * 1000;
const frontendUrl = () => (process.env.FRONTEND_URL || 'https://hubcommunity.io').replace(/\/$/, '');

export const communityError = (code, message, extra = {}) => new GraphQLError(message, { extensions: { code, ...extra } });

// One creation at a time per person (single pm2 process, like setUserRole).
const queues = new Map();
const serialize = (key, fn) => {
  const prev = queues.get(key) || Promise.resolve();
  const run = prev.catch(() => {}).then(fn);
  queues.set(key, run);
  return run.finally(() => { if (queues.get(key) === run) queues.delete(key); });
};

export const logCommunity = async (ds, entry) => {
  try {
    await ds.createCommunityLog(entry);
  } catch (err) {
    console.error(`[community-log] ${entry.action} on ${entry.community} not recorded: ${err.message}`);
  }
};

const assertNameFree = async (ds, title, excludeId) => {
  const key = titleKey(title);
  if (!key) throw communityError('BAD_USER_INPUT', 'Informe um nome com letras ou números.');
  const existing = await ds.findCommunityByTitleKey(key, excludeId);
  if (existing) {
    throw communityError('COMMUNITY_NAME_TAKEN', 'Já existe uma comunidade com esse nome. Peça um convite a quem organiza.', {
      existing: { id: existing.documentId, title: existing.title, slug: existing.slug ?? null },
    });
  }
};

const isUniqueViolation = (err) => /unique/i.test(String(err?.message || ''));

export const nameAvailable = async (ctx, { title, excludeId }) => {
  const key = titleKey(title);
  if (!key) return { available: false, existing: null };
  const existing = await ctx.dataSources.managerIntegration.findCommunityByTitleKey(key, excludeId);
  return existing
    ? { available: false, existing: { id: existing.documentId, title: existing.title, slug: existing.slug ?? null } }
    : { available: true, existing: null };
};

const notifyAdmins = async (ds, community, user, send) => {
  try {
    const admins = await ds.findAdminUsers();
    const mail = communityCreatedAdmin({
      title: community.title, slug: community.slug, id: community.documentId,
      creatorName: user.name, creatorEmail: user.email, frontendUrl: frontendUrl(),
    });
    await Promise.all(admins.filter((a) => a.email).map((a) =>
      send({ kind: 'community-created-admin', ref: community.documentId, to: a.email, ...mail })));
  } catch (err) {
    console.error(`[community] admin notice for ${community.documentId} failed: ${err.message}`);
  }
};

export const createCommunity = async (ctx, { data, now = new Date(), send = sendEmail }) => {
  const user = requireUser(ctx);
  const ds = ctx.dataSources.managerIntegration;
  const admin = isAdmin(user);
  const { organizers, owner, created_by, ...clean } = data || {};

  return serialize(user.documentId, async () => {
    if (!admin) {
      const eligible = canCreateCommunity(user);
      if (!eligible.ok) {
        throw communityError('PROFILE_INCOMPLETE', 'Complete seu cadastro (nome e CPF) para criar uma comunidade.', { missing: eligible.missing });
      }
      const active = await ds.countCommunitiesCreatedBy(user.documentId, { activeOnly: true });
      if (active >= MAX_ACTIVE_COMMUNITIES) {
        throw communityError('COMMUNITY_LIMIT_REACHED', `Você já criou ${MAX_ACTIVE_COMMUNITIES} comunidades. Exclua uma ou fale com o admin.`);
      }
      const since = new Date(now.getTime() - HOUR_MS).toISOString();
      const recent = await ds.countCommunitiesCreatedBy(user.documentId, { activeOnly: false, since });
      if (recent > 0) throw communityError('COMMUNITY_RATE_LIMITED', 'Você criou uma comunidade há pouco. Tente de novo em uma hora.');
      delete clean.slug; // D15: only the admin picks a slug
    }
    await assertNameFree(ds, clean.title);

    const payload = admin
      ? { ...clean, created_by: user.documentId }
      : { ...clean, created_by: user.documentId, owner: user.documentId, organizers: { connect: [user.documentId] } };

    let created;
    try {
      created = (await ds.createCommunity(payload)).data;
    } catch (err) {
      if (isUniqueViolation(err)) throw communityError('COMMUNITY_NAME_TAKEN', 'Já existe uma comunidade com esse nome.');
      throw err;
    }

    if (!admin) await raiseRole(ds, user, 'community-manager', { actorId: user.documentId, actorEmail: 'autoatendimento' });
    await logCommunity(ds, { community: created.documentId, action: 'created', actor: user.documentId, actor_email: user.email });
    if (!admin) notifyAdmins(ds, created, user, send); // not awaited: the creation never waits for the e-mail
    return created;
  });
};
```

> Confira como o datasource `createCommunity(data, populate)` recebe o populate: hoje o resolver passa `COMMUNITY_POPULATE`. Mantenha `ds.createCommunity(payload, COMMUNITY_POPULATE)` exportando `COMMUNITY_POPULATE` do resolver para um módulo `src/resolvers/Community/populate.js`, para não criar import circular. Acrescente `owner`, `logo` e `hidden_by` ao populate.

Template `community-created-admin.js`, no padrão de `management-invite.js` (use a função de escape que ele usa):

```js
import { escapeHtml } from './helpers'; // use o helper real que management-invite.js importa

export default ({ title, slug, id, creatorName, creatorEmail, frontendUrl }) => {
  const page = `${frontendUrl}/communities/${encodeURIComponent(slug || id)}`;
  const admin = `${frontendUrl}/admin/communities/${encodeURIComponent(id)}`;
  return {
    subject: `Nova comunidade no Hub: ${title}`,
    html: `<p>${escapeHtml(creatorName || creatorEmail)} (${escapeHtml(creatorEmail)}) criou a comunidade <strong>${escapeHtml(title)}</strong>.</p>
<p><a href="${page}">Ver página pública</a> · <a href="${admin}">Abrir no admin (ocultar, se for spam)</a></p>`,
    text: `${creatorName || creatorEmail} (${creatorEmail}) criou a comunidade ${title}.\nPágina: ${page}\nAdmin: ${admin}`,
  };
};
```

No resolver:

```js
createCommunity: (_, { data }, ctx) => createCommunityService(ctx, { data }),
// Query
communityNameAvailable: (_, { title, excludeId }, ctx) => nameAvailable(ctx, { title, excludeId }),
```

- [ ] **Step 4: Run** `yarn test`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(REA-111): criação de comunidade por autoatendimento"`.

### Task 10: Editar, links, excluir e histórico

**Files:**
- Modify: `src/services/community/index.js` (+ `src/services/community/edit.test.js`)
- Modify: `src/resolvers/Community/index.js`

**Interfaces:**
- Consumes: `requireCommunityOrganizer` e `requireCommunityOwner` (Task 6), `recomputeRoleAfterLeaving` (Task 7), `logCommunity` e `assertNameFree` (Task 9), o datasource (Task 8).
- Produces:
  - `updateCommunity(ctx, { id, data }) → community`;
  - `setCommunityLinks(ctx, { communityId, links }) → community`;
  - `deleteCommunity(ctx, { id }) → community`;
  - `communityLog(ctx, { communityId }) → CommunityLogEntry[]`.

- [ ] **Step 1: Write the failing tests**

```js
import { describe, it, expect, vi } from 'vitest';
import { updateCommunity, setCommunityLinks, deleteCommunity, communityLog } from './index';

vi.mock('../community-roles', () => ({ raiseRole: vi.fn(), recomputeRoleAfterLeaving: vi.fn().mockResolvedValue('authenticated') }));

const C = { documentId: 'c-1', title: 'GDG', owner: { documentId: 'u-dono' }, organizers: [{ documentId: 'u-dono' }, { documentId: 'u-mgr', email: 'm@x.io' }] };
const DONO = { id: 1, documentId: 'u-dono', email: 'd@x.io', role: { type: 'community-manager' } };
const MGR = { id: 2, documentId: 'u-mgr', email: 'm@x.io', role: { type: 'community-manager' } };
const ADMIN = { id: 3, documentId: 'u-adm', role: { type: 'admin' } };

const makeCtx = (user, o = {}) => ({
  user,
  dataSources: { managerIntegration: {
    findCommunityWithOrganizers: vi.fn().mockResolvedValue(C),
    findCommunityByTitleKey: vi.fn().mockResolvedValue(null),
    updateCommunity: vi.fn().mockResolvedValue({ data: { ...C } }),
    deleteCommunity: vi.fn().mockResolvedValue({ data: { ...C } }),
    replaceCommunityLinks: vi.fn().mockResolvedValue(),
    findCommunityById: vi.fn().mockResolvedValue({ data: C }),
    createCommunityLog: vi.fn().mockResolvedValue({}),
    findCommunityLog: vi.fn().mockResolvedValue([{ documentId: 'l-1', action: 'created', actor_email: 'd@x.io', createdAt: '2026-12-02' }]),
    adminFindUserByDocumentId: vi.fn().mockImplementation((id) => Promise.resolve({ ...MGR, documentId: id })),
    ...o,
  } },
});

describe('updateCommunity', () => {
  it('manager edita; organizers, owner e slug são descartados', async () => {
    const ctx = makeCtx(MGR);
    await updateCommunity(ctx, { id: 'c-1', data: { title: 'GDG', short_description: 'x', organizers: ['u-x'], owner: 'u-x', slug: 'y' } });
    expect(ctx.dataSources.managerIntegration.updateCommunity.mock.calls[0][1]).toEqual({ title: 'GDG', short_description: 'x' });
  });
  it('admin pode mudar o slug', async () => {
    const ctx = makeCtx(ADMIN);
    await updateCommunity(ctx, { id: 'c-1', data: { slug: 'novo' } });
    expect(ctx.dataSources.managerIntegration.updateCommunity.mock.calls[0][1]).toEqual({ slug: 'novo' });
  });
  it('renomear para um nome tomado falha', async () => {
    const ctx = makeCtx(MGR, { findCommunityByTitleKey: vi.fn().mockResolvedValue({ documentId: 'c-2', title: 'React', slug: 'react' }) });
    await expect(updateCommunity(ctx, { id: 'c-1', data: { title: 'React' } })).rejects.toMatchObject({ extensions: { code: 'COMMUNITY_NAME_TAKEN' } });
    expect(ctx.dataSources.managerIntegration.findCommunityByTitleKey).toHaveBeenCalledWith('react', 'c-1');
  });
  it('quem não gerencia é barrado', async () => {
    await expect(updateCommunity(makeCtx({ documentId: 'u-x', role: { type: 'community-manager' } }), { id: 'c-1', data: {} }))
      .rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
  });
});

describe('setCommunityLinks', () => {
  it('aceita http(s), no máximo 15', async () => {
    const ctx = makeCtx(MGR);
    await setCommunityLinks(ctx, { communityId: 'c-1', links: [{ name: 'Site', url: 'https://x.io' }] });
    expect(ctx.dataSources.managerIntegration.replaceCommunityLinks).toHaveBeenCalledWith('c-1', [{ name: 'Site', url: 'https://x.io' }]);
  });
  it.each([
    [[{ name: 'X', url: 'javascript:alert(1)' }]],
    [[{ name: '', url: 'https://x.io' }]],
    [Array.from({ length: 16 }, (_, i) => ({ name: `L${i}`, url: 'https://x.io' }))],
  ])('recusa %#', async (links) => {
    await expect(setCommunityLinks(makeCtx(MGR), { communityId: 'c-1', links })).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });
  });
});

describe('deleteCommunity', () => {
  it('manager não exclui', async () => {
    await expect(deleteCommunity(makeCtx(MGR), { id: 'c-1' })).rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
  });
  it('dono exclui, registra e recalcula o papel de cada organizador', async () => {
    const ctx = makeCtx(DONO);
    await deleteCommunity(ctx, { id: 'c-1' });
    const { recomputeRoleAfterLeaving } = await import('../community-roles');
    expect(recomputeRoleAfterLeaving).toHaveBeenCalledTimes(2);
    expect(ctx.dataSources.managerIntegration.createCommunityLog).toHaveBeenCalledWith(expect.objectContaining({ action: 'deleted' }));
  });
});

describe('communityLog', () => {
  it('manager lê', async () => {
    expect(await communityLog(makeCtx(MGR), { communityId: 'c-1' })).toEqual([
      { id: 'l-1', action: 'created', actorEmail: 'd@x.io', targetEmail: null, note: null, createdAt: '2026-12-02' },
    ]);
  });
});
```

- [ ] **Step 2: Run** `yarn vitest run src/services/community`. Expected: FAIL.
- [ ] **Step 3: Implement** (acrescente ao `src/services/community/index.js`):

```js
import { requireCommunityOrganizer, requireCommunityOwner } from '../../utils/auth';
import { recomputeRoleAfterLeaving } from '../community-roles';
import { COMMUNITY_POPULATE } from '../../resolvers/Community/populate';
// isAdmin, communityError, assertNameFree, isUniqueViolation e logCommunity já estão neste módulo (Task 9).

const MAX_LINKS = 15;
const badInput = (message) => communityError('BAD_USER_INPUT', message);

export const updateCommunity = async (ctx, { id, data }) => {
  const community = await requireCommunityOrganizer(ctx, id);
  const ds = ctx.dataSources.managerIntegration;
  const { organizers, owner, created_by, hidden_at, hidden_reason, hidden_by, slug, ...clean } = data || {};
  if (slug !== undefined && isAdmin(ctx.user)) clean.slug = slug;
  if (clean.title !== undefined) await assertNameFree(ds, clean.title, community.documentId);
  try {
    return (await ds.updateCommunity(community.documentId, clean, COMMUNITY_POPULATE)).data;
  } catch (err) {
    if (isUniqueViolation(err)) throw communityError('COMMUNITY_NAME_TAKEN', 'Já existe uma comunidade com esse nome.');
    throw err;
  }
};

export const setCommunityLinks = async (ctx, { communityId, links }) => {
  const community = await requireCommunityOrganizer(ctx, communityId);
  const list = Array.isArray(links) ? links : [];
  if (list.length > MAX_LINKS) throw badInput(`No máximo ${MAX_LINKS} links.`);
  const clean = list.map(({ name, url }) => ({ name: String(name || '').trim(), url: String(url || '').trim() }));
  for (const { name, url } of clean) {
    if (!name) throw badInput('Todo link precisa de um nome.');
    let parsed;
    try { parsed = new URL(url); } catch { throw badInput(`Link inválido: ${url}`); }
    if (!['http:', 'https:'].includes(parsed.protocol)) throw badInput(`Use um link http ou https: ${url}`);
  }
  const ds = ctx.dataSources.managerIntegration;
  await ds.replaceCommunityLinks(community.documentId, clean);
  return (await ds.findCommunityById(community.documentId, COMMUNITY_POPULATE)).data;
};

const actorOf = (user) => ({ actorId: user.documentId, actorEmail: user.email || null });

export const deleteCommunity = async (ctx, { id }) => {
  const community = await requireCommunityOwner(ctx, id);
  const ds = ctx.dataSources.managerIntegration;
  const res = await ds.deleteCommunity(community.documentId);
  await logCommunity(ds, { community: community.documentId, action: 'deleted', actor: ctx.user.documentId, actor_email: ctx.user.email });
  for (const person of community.organizers || []) {
    const full = await ds.adminFindUserByDocumentId(person.documentId);
    if (full) await recomputeRoleAfterLeaving(ds, full, actorOf(ctx.user));
  }
  return res.data;
};

export const communityLog = async (ctx, { communityId }) => {
  const community = await requireCommunityOrganizer(ctx, communityId);
  const rows = await ctx.dataSources.managerIntegration.findCommunityLog(community.documentId);
  return rows.map((r) => ({
    id: r.documentId, action: r.action,
    actorEmail: r.actor_email ?? null, targetEmail: r.target_email ?? null,
    note: r.note ?? null, createdAt: r.createdAt,
  }));
};
```

> `adminFindUserByDocumentId` precisa trazer o `role` (é para recalcular o papel). Procure em `src/dataSources/manager-integration/admin-users/index.js` uma função que já faça isso (por exemplo, a usada por `setUserRole`) e use-a. Se não houver, crie-a ali, com populate `role`, e mencione no commit.

No resolver:

```js
updateCommunity: (_, { id, data }, ctx) => updateCommunityService(ctx, { id, data }),
deleteCommunity: (_, { id }, ctx) => deleteCommunityService(ctx, { id }),
setCommunityLinks: (_, { communityId, links }, ctx) => setCommunityLinksService(ctx, { communityId, links }),
// Query
communityLog: (_, { communityId }, ctx) => communityLogService(ctx, { communityId }),
```

- [ ] **Step 4: Run** `yarn test`. Expected: PASS. Ajuste `src/__tests__/authorization.test.js` se ele esperava que o manager pudesse excluir (agora é só o dono, D7), e registre isso no commit.
- [ ] **Step 5: Commit** `git commit -m "feat(REA-111): editar, links, excluir e histórico da comunidade"`.

### Task 11: Gestores, saída e posse

**Files:**
- Modify: `src/services/management-invite/index.js`, `src/services/management-invite/index.test.js`
- Modify: `src/services/community/index.js` (`leaveCommunity`, `setCommunityOwner`) (+ `src/services/community/people.test.js`)
- Create: os templates `community-ownership-invite.js`, `community-ownership-transferred.js` e `community-manager-removed.js` (+ casos em `community-emails.test.js`)
- Modify: `src/resolvers/Management/index.js`, `src/resolvers/Community/index.js`

**Interfaces:**
- Consumes: `ownsCommunity`, `managesCommunity`, `requireCommunityOrganizer` e `requireCommunityOwner` (Task 6); `raiseRole` e `recomputeRoleAfterLeaving` (Task 7); `logCommunity` (Task 9).
- Produces:
  - `KINDS.OWNERSHIP = 'community_ownership'`;
  - `inviteCommunityOwnership(ctx, { communityId, userId, now, send })`;
  - `leaveCommunity(ctx, { communityId }) → true`;
  - `setCommunityOwner(ctx, { communityId, userId }) → community`;
  - `communityOrganizers` passa a devolver `ownerId`.

Mudanças de guarda e de comportamento (espelham a matriz da spec):

| Função | Antes | Depois |
|---|---|---|
| `inviteCommunityOrganizer` | `requireAdmin` | `requireCommunityOrganizer` |
| `communityOrganizers` | admin | `requireCommunityOrganizer`; devolve também `ownerId: community.owner?.documentId ?? null` |
| `removeCommunityOrganizer` | admin | `requireCommunityOwner`; recusa remover o dono (`FORBIDDEN` "Troque o dono antes de remover esta pessoa."); depois: `logCommunity('manager_removed')`, `recomputeRoleAfterLeaving` e o e-mail `community-manager-removed` |
| `revokeInvite`, kind `community_organizer` | admin | o dono e o admin revogam qualquer um; o manager só se `invite.invited_by.documentId === user.documentId` |
| `revokeInvite`, kind `community_ownership` | (não existia) | o dono e o admin |
| `grant` (aceite), kind `community_organizer` | o mesmo | o mesmo, mais `logCommunity('manager_added')` |
| `grant`, kind `community_ownership` | (não existia) | ver abaixo |
| `acceptPendingInvites` (login) | todos os kinds | **ignora** `community_ownership` (D17) |
| `previewInvite` | o mesmo | o `kind` já vai; o front decide o botão |

Aceite da posse (dentro do `acceptInvite`, antes de chamar `grant`):
1. Recarregar a comunidade (`findCommunityWithOrganizers`).
2. Se quem aceita não está em `organizers` ou não tem papel ≥ community-manager: marcar o convite como revogado e lançar `INVITE_NO_LONGER_VALID` ("Você não é mais gestor desta comunidade; peça um novo convite.").
3. `ds.updateCommunity(id, { owner: user.documentId })`.
4. Marcar o convite como aceito (`accepted_at`, `accepted_by`).
5. `logCommunity({ action: 'ownership_transferred', actor: user.documentId, target: oldOwner?.documentId, note: 'aceite de convite' })`.
6. Enviar o e-mail `community-ownership-transferred` ao antigo e ao novo dono.
7. Devolver `toAcceptance` com `role` = o papel atual.

`inviteCommunityOwnership(ctx, { communityId, userId })`:
1. `requireCommunityOwner`; **o admin não usa este caminho** (ele usa `setCommunityOwner`). Se a pessoa é admin mas não é o dono de fato, `FORBIDDEN` "Use 'Definir dono'.".
2. O alvo precisa estar em `organizers` e não ser o próprio dono; senão, `BAD_USER_INPUT`.
3. Reaproveitar `createAndSend({ kind: KINDS.OWNERSHIP, email: target.email, target: community, ... })` com o template `community-ownership-invite`. O `createAndSend` já revoga o pendente anterior para o mesmo e-mail e destino; confira que ele também revoga os pendentes de posse **para outros e-mails** da mesma comunidade (só um convite de posse vivo por comunidade). Se não revogar, acrescente o filtro `{ kind: OWNERSHIP, community }` nesse kind.
4. `logCommunity('ownership_invited', target)`.

`leaveCommunity(ctx, { communityId })`:
1. `requireCommunityOrganizer`.
2. Se `ownsCommunity` e não é admin (o dono de fato): `OWNER_MUST_TRANSFER` "Transfira a posse antes de sair.".
3. `ds.removeCommunityOrganizer` (a função de desconexão que o `removeCommunityOrganizer` já usa).
4. `logCommunity('manager_left')`.
5. `recomputeRoleAfterLeaving`.
6. Devolve `true`.

`setCommunityOwner(ctx, { communityId, userId })`:
1. `requireAdmin`.
2. Carregar o usuário (`adminFindUserByDocumentId`); se não existir, `BAD_USER_INPUT`.
3. Se o usuário não está em `organizers`, conectar.
4. `raiseRole(user, 'community-manager')`.
5. `updateCommunity(owner)`.
6. Revogar o convite de posse pendente, se houver.
7. `logCommunity('updated_owner')`.
8. Enviar `community-ownership-transferred` ao antigo dono (se houver) e ao novo.

- [ ] **Step 1: Write the failing tests.** No `management-invite/index.test.js`, acrescente:

```js
describe('REA-111: convites de comunidade sem admin', () => {
  const DONO = { id: 7, documentId: 'u-dono', email: 'dono@x.io', role: { type: 'community-manager' } };
  const C2 = { ...COMMUNITY, owner: { documentId: 'u-dono' }, organizers: [{ documentId: 'u-dono', email: 'dono@x.io' }, { documentId: 'u-ana', email: 'ana@x.io', name: 'Ana' }] };

  it('manager convida', async () => {
    const ctx = makeCtx(ANA, { findCommunityWithOrganizers: vi.fn().mockResolvedValue(C2), findCommunityOrganizers: vi.fn().mockResolvedValue(C2) });
    await expect(inviteCommunityOrganizer(ctx, { communityId: 'c-1', email: 'nova@x.io', now: NOW, send: vi.fn().mockResolvedValue({}) })).resolves.toBeTruthy();
  });
  it('manager não remove', async () => {
    const ctx = makeCtx(ANA, { findCommunityWithOrganizers: vi.fn().mockResolvedValue(C2) });
    await expect(removeCommunityOrganizer(ctx, { communityId: 'c-1', userId: 'u-dono' })).rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
  });
  it('dono não remove a si mesmo', async () => {
    const ctx = makeCtx(DONO, { findCommunityWithOrganizers: vi.fn().mockResolvedValue(C2) });
    await expect(removeCommunityOrganizer(ctx, { communityId: 'c-1', userId: 'u-dono' })).rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
  });
  it('manager só cancela o convite que enviou', async () => {
    const mine = pending({ kind: 'community_organizer', community: { documentId: 'c-1' }, invited_by: { documentId: 'u-ana' } });
    const other = pending({ kind: 'community_organizer', community: { documentId: 'c-1' }, invited_by: { documentId: 'u-dono' } });
    const base = { findCommunityWithOrganizers: vi.fn().mockResolvedValue(C2) };
    await expect(revokeInvite(makeCtx(ANA, { ...base, findManagementInvite: vi.fn().mockResolvedValue(mine) }), { id: 'inv-1', now: NOW })).resolves.toBeTruthy();
    await expect(revokeInvite(makeCtx(ANA, { ...base, findManagementInvite: vi.fn().mockResolvedValue(other) }), { id: 'inv-1', now: NOW })).rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
  });
  it('login por código não aceita convite de posse', async () => {
    const ds = makeCtx(BIA).dataSources.managerIntegration;
    ds.findManagementInvites = vi.fn().mockResolvedValue([pending({ kind: 'community_ownership', community: { documentId: 'c-1' } })]);
    expect(await acceptPendingInvites({ managerIntegration: ds }, BIA, NOW)).toBe(0);
  });
  it('aceite da posse por quem deixou de ser manager falha', async () => {
    const inv = pending({ kind: 'community_ownership', email: 'bia@x.io', community: { documentId: 'c-1' } });
    const ctx = makeCtx(BIA, { findInviteByHash: vi.fn().mockResolvedValue(inv), findCommunityWithOrganizers: vi.fn().mockResolvedValue(C2) });
    await expect(acceptInvite(ctx, { token: 'tok', now: NOW })).rejects.toMatchObject({ extensions: { code: 'INVITE_NO_LONGER_VALID' } });
  });
  it('aceite da posse troca o dono', async () => {
    const inv = pending({ kind: 'community_ownership', email: 'ana@x.io', community: { documentId: 'c-1' } });
    const ctx = makeCtx(ANA, { findInviteByHash: vi.fn().mockResolvedValue(inv), findCommunityWithOrganizers: vi.fn().mockResolvedValue(C2), updateCommunity: vi.fn().mockResolvedValue({ data: {} }), createCommunityLog: vi.fn() });
    await acceptInvite(ctx, { token: 'tok', now: NOW });
    expect(ctx.dataSources.managerIntegration.updateCommunity).toHaveBeenCalledWith('c-1', { owner: 'u-ana' });
  });
});
```

> Os nomes dos mocks (`findInviteByHash`, `findManagementInvite`, `updateCommunity`) precisam bater com o `makeCtx` real do arquivo (linha ~60 em diante): leia-o e use os mesmos nomes. Se o `makeCtx` não aceita overrides, acrescente o parâmetro `overrides` (o arquivo já declara `(user, overrides = {})`).

Em `src/services/community/people.test.js`, cubra `leaveCommunity` (o manager sai e o papel é recalculado; o dono recebe `OWNER_MUST_TRANSFER`) e `setCommunityOwner` (o admin troca, a pessoa é conectada se não estava, `raiseRole` é chamado, o convite pendente é revogado e o não admin recebe `FORBIDDEN`), no mesmo formato da Task 10. Nos templates, um caso por template: o assunto em pt-BR, o HTML escapado e o link certo (`/convite?t=…` no convite; `/admin/communities/<id>` na transferência).

- [ ] **Step 2: Run** `yarn vitest run src/services`. Expected: FAIL.
- [ ] **Step 3: Implement** conforme a tabela e os passos acima, nos arquivos listados, e registre os resolvers novos:

```js
// Management resolver
inviteCommunityOwnership: (_, args, ctx) => inviteCommunityOwnership(ctx, args),
// Community resolver
leaveCommunity: (_, { communityId }, ctx) => leaveCommunityService(ctx, { communityId }),
setCommunityOwner: (_, args, ctx) => setCommunityOwnerService(ctx, args),
```

- [ ] **Step 4: Run** `yarn test`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(REA-111): gestores sem admin, saída e transferência de posse"`.

### Task 12: Ocultar, filtros públicos e campos do `Community`

**Files:**
- Modify: `src/services/community/index.js` (`hideCommunity`, `unhideCommunity`) (+ `src/services/community/hide.test.js`)
- Create: os templates `community-hidden.js` e `community-unhidden.js` (+ casos de teste)
- Modify: `src/resolvers/Community/index.js` (queries e campos `logo`, `owner`, `hidden`, `hiddenReason`, `viewerRole`) (+ `index.test.js`)
- Modify: `src/resolvers/Event/index.js` (`LISTABLE` e o bloqueio em `createEvent`/`updateEvent`) (+ o teste do resolver de evento que já existir)

**Interfaces:**
- Consumes: `managesCommunity` e `ownsCommunity` (Task 6), `logCommunity` (Task 9).
- Produces: `hideCommunity(ctx, { id, reason, send })`, `unhideCommunity(ctx, { id, send })` e o filtro `visibilityFilter(user, includeHidden)`.

- [ ] **Step 1: Write the failing tests**

```js
// src/resolvers/Community/index.test.js (acrescentar)
import { visibilityFilter } from './index';

describe('REA-111: visibilidade', () => {
  it('público: só as visíveis', () => {
    expect(visibilityFilter(null, true)).toEqual({ hidden_at: { null: true } });
    expect(visibilityFilter({ documentId: 'u', role: { type: 'authenticated' } }, false)).toEqual({ hidden_at: { null: true } });
  });
  it('admin com include_hidden: tudo', () => {
    expect(visibilityFilter({ role: { type: 'admin' } }, true)).toEqual({});
  });
  it('logado com include_hidden: visíveis + as ocultas que organiza', () => {
    expect(visibilityFilter({ documentId: 'u-1', role: { type: 'community-manager' } }, true)).toEqual({
      or: [{ hidden_at: { null: true } }, { organizers: { documentId: { eq: 'u-1' } } }],
    });
  });
});

describe('REA-111: campos do Community', () => {
  const R = Community.Community; // o objeto de resolvers exportado
  it('hidden e hiddenReason', () => {
    const ctx = { user: { documentId: 'u-1', role: { type: 'community-manager' } } };
    const c = { hidden_at: '2026-12-02', hidden_reason: 'spam', organizers: [{ documentId: 'u-1' }] };
    expect(R.hidden(c)).toBe(true);
    expect(R.hiddenReason(c, {}, ctx)).toBe('spam');
    expect(R.hiddenReason(c, {}, { user: null })).toBeNull();
  });
  it('viewerRole', () => {
    const c = { owner: { documentId: 'u-1' }, organizers: [{ documentId: 'u-1' }, { documentId: 'u-2' }] };
    const as = (documentId, type) => ({ user: { documentId, role: { type } } });
    expect(R.viewerRole(c, {}, as('u-1', 'community-manager'))).toBe('owner');
    expect(R.viewerRole(c, {}, as('u-2', 'community-manager'))).toBe('manager');
    expect(R.viewerRole(c, {}, as('u-9', 'admin'))).toBe('admin');
    expect(R.viewerRole(c, {}, as('u-9', 'authenticated'))).toBeNull();
    expect(R.viewerRole(c, {}, { user: null })).toBeNull();
  });
  it('communityBySlugOrId esconde a oculta de quem não gerencia', async () => {
    const hidden = { documentId: 'c-1', hidden_at: '2026-12-02', organizers: [] };
    const ctx = { user: null, dataSources: { managerIntegration: { findCommunities: vi.fn().mockResolvedValue({ data: [hidden] }) } } };
    await expect(Community.Query.communityBySlugOrId(null, { slugOrId: 'c-1' }, ctx)).rejects.toThrow(/not found/i);
  });
});
```

Em `hide.test.js`:
- `hideCommunity` exige admin e um motivo não vazio (`BAD_USER_INPUT`);
- grava `{ hidden_at: NOW.toISOString(), hidden_reason, hidden_by: admin.documentId }`;
- registra o log `hidden` e envia `community-hidden` ao dono, ou a cada organizador se não houver dono;
- `unhideCommunity` limpa os três campos (`null`), registra `unhidden` e envia `community-unhidden`.

No teste do resolver de evento:
- o filtro público de `events` (sem `include_unlisted`) contém a exclusão de comunidades ocultas;
- `createEvent` com uma comunidade oculta lança `COMMUNITY_HIDDEN` para quem não é admin.

- [ ] **Step 2: Run** `yarn vitest run src/resolvers src/services/community`. Expected: FAIL.
- [ ] **Step 3: Implement**

```js
// src/resolvers/Community/index.js
export const visibilityFilter = (user, includeHidden) => {
  if (!includeHidden || !user) return { hidden_at: { null: true } };
  if (isAdmin(user)) return {};
  return { or: [{ hidden_at: { null: true } }, { organizers: { documentId: { eq: user.documentId } } }] };
};

const andFilters = (a, b) => {
  const parts = [a, b].filter((f) => f && Object.keys(f).length);
  return parts.length <= 1 ? parts[0] || {} : { and: parts };
};
```

- `Query.communities`: recebe `include_hidden` e usa `filters: andFilters(withoutPersonalFilters(filters), visibilityFilter(ctx.user, include_hidden))`.
- `Query.communityBySlugOrId`: depois de achar a comunidade, se `hidden_at` e `!managesCommunity(ctx.user, community)`, lança o mesmo erro de "não encontrada". Ele precisa do `ctx` (troque `{ dataSources }` por `ctx`).
- Campos:

```js
logo: ({ logo }) => (logo?.url ? (logo.url.startsWith('http') ? logo.url : `${process.env.MANAGER_URL}${logo.url}`) : null),
owner: ({ owner }) => (owner?.documentId ? { id: owner.documentId, name: owner.name ?? null, username: owner.username ?? null, avatar: null } : null),
hidden: ({ hidden_at }) => Boolean(hidden_at),
hiddenReason: (c, _, ctx) => (c.hidden_at && managesCommunity(ctx?.user, c) ? c.hidden_reason ?? null : null),
viewerRole: (c, _, ctx) => {
  const user = ctx?.user;
  if (!user) return null;
  if (c.owner?.documentId && c.owner.documentId === user.documentId) return 'owner';
  if (isAdmin(user)) return 'admin';
  return managesCommunity(user, c) ? 'manager' : null;
},
```

> `owner.avatar`: use a mesma origem do avatar dos organizadores (`speaker.avatar`, REA-54). Acrescente `owner.speaker.avatar` ao populate e resolva como o resolver de pessoa já faz; se for trabalhoso, deixe `avatar: null` e anote no PR.

Em `resolvers/Event/index.js`, troque `LISTABLE` por:

```js
const LISTABLE = {
  and: [
    { or: [{ unlisted: { eq: false } }, { unlisted: { null: true } }] },
    // REA-111: events of a community hidden by the admin leave the public listings too.
    { not: { communities: { hidden_at: { notNull: true } } } },
  ],
};
```

> Confirme com um teste contra o Strapi local que `not` + relação filtra como esperado (no Strapi 5, `$not` com uma relação m2m exclui o evento que tem **alguma** comunidade oculta). Se não funcionar, troque pela leitura das comunidades ocultas (`findCommunities({ filters: { hidden_at: { notNull: true } }, fields: ['documentId'] })`) e por `{ communities: { documentId: { notIn: ids } } }`, e registre uma lição em `docs/lessons/`.

Em `createEvent` e `updateEvent`, depois do `requireCommunitiesOrganizer` que já existe e só para quem não é admin, carregue as comunidades informadas (`loadCommunityForAuth`) e, se alguma tiver `hidden_at`, lance `communityError('COMMUNITY_HIDDEN', 'Esta comunidade foi ocultada pelo admin e não aceita eventos novos.')`.

`hideCommunity` / `unhideCommunity` no service, como descrito nos testes, com `requireAdmin` e os templates.

- [ ] **Step 4: Run** `yarn test`. Expected: PASS.
- [ ] **Step 5: Run the BFF against the local Strapi and smoke-test**: `yarn dev`, e no GraphQL Playground:
  - `communities` sem token não traz as ocultas;
  - `communityNameAvailable(title:"gdg goiânia")`;
  - `createCommunity` com o token de uma conta comum de teste.

  Expected: as respostas da spec.
- [ ] **Step 6: Commit and open the PR**

```bash
git commit -m "feat(REA-111): ocultar comunidade e filtros públicos"
git push -u origin REA-111-autoatendimento-comunidades
gh pr create --title "REA-111: autoatendimento de comunidades (BFF)" --body "<resumo, matriz, link da spec, dependência do PR do Strapi, 'não fazer merge sem o Pedro'>"
```

---

## Parte 3: Front

### Task 13: Queries, tipos, permissões e erros

**Files:**
- Modify: `src/lib/queries.ts`, `src/lib/types.ts`
- Create: `src/lib/community-permissions.ts`, `src/lib/community-errors.ts`
- Test: `src/lib/__tests__/community-permissions.test.ts`, `src/lib/__tests__/community-errors.test.ts`

**Interfaces:**
- Produces:
  - `type CommunityViewerRole = 'owner' | 'manager' | 'admin' | null`;
  - `canEditCommunity(role)`, `canInviteManagers(role)`, `canRemoveManager(role, { targetIsOwner })`, `canRevokeInvite(role, { invitedByMe, kind })`, `canTransferOwnership(role)`, `canSetOwner(role)`, `canDeleteCommunity(role)`, `canHideCommunity(role)`, `canLeaveCommunity(role)`;
  - `communityErrorMessage(error: ApolloError | Error) → { code: string | null; message: string; existing?: { id: string; title: string; slug: string | null } }`;
  - queries `GET_COMMUNITY_FOR_EDIT(id)`, `COMMUNITY_NAME_AVAILABLE`, `COMMUNITY_LOG`;
  - mutations `UPDATE_COMMUNITY`, `SET_COMMUNITY_LINKS`, `HIDE_COMMUNITY`, `UNHIDE_COMMUNITY`, `SET_COMMUNITY_OWNER`, `INVITE_COMMUNITY_OWNERSHIP` e `LEAVE_COMMUNITY`;
  - o `CREATE_COMMUNITY` atualizado (sem campos novos obrigatórios);
  - `COMMUNITY_ORGANIZERS` com `ownerId`;
  - `GET_COMMUNITIES` com `include_hidden` e os campos `logo`, `hidden`, `viewerRole` e `owner { id name }`.
- Os tipos `Community` e `CommunityInput` ganham `logo`, `hidden`, `hiddenReason`, `viewerRole`, `owner`, `images?: string[]` e `logo?: string` (no input, os ids). O `organizers: string[]` errado de `Community` é corrigido para `Organizer[]`.

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, it, expect } from 'vitest';
import * as p from '../community-permissions';

describe('community-permissions', () => {
  const roles = ['owner', 'manager', 'admin', null] as const;
  it.each([
    ['canEditCommunity', [true, true, true, false]],
    ['canInviteManagers', [true, true, true, false]],
    ['canTransferOwnership', [true, false, false, false]],
    ['canSetOwner', [false, false, true, false]],
    ['canDeleteCommunity', [true, false, true, false]],
    ['canHideCommunity', [false, false, true, false]],
    ['canLeaveCommunity', [false, true, false, false]],
  ] as const)('%s', (fn, expected) => {
    expect(roles.map((r) => (p as any)[fn](r))).toEqual(expected);
  });
  it('canRemoveManager: dono e admin, nunca o dono', () => {
    expect(p.canRemoveManager('owner', { targetIsOwner: false })).toBe(true);
    expect(p.canRemoveManager('admin', { targetIsOwner: false })).toBe(true);
    expect(p.canRemoveManager('manager', { targetIsOwner: false })).toBe(false);
    expect(p.canRemoveManager('admin', { targetIsOwner: true })).toBe(false);
  });
  it('canRevokeInvite', () => {
    expect(p.canRevokeInvite('manager', { invitedByMe: true, kind: 'community_organizer' })).toBe(true);
    expect(p.canRevokeInvite('manager', { invitedByMe: false, kind: 'community_organizer' })).toBe(false);
    expect(p.canRevokeInvite('manager', { invitedByMe: true, kind: 'community_ownership' })).toBe(false);
    expect(p.canRevokeInvite('owner', { invitedByMe: false, kind: 'community_ownership' })).toBe(true);
  });
});
```

```ts
import { describe, it, expect } from 'vitest';
import { communityErrorMessage } from '../community-errors';

const gqlError = (code: string, extensions: Record<string, unknown> = {}) =>
  ({ graphQLErrors: [{ message: 'x', extensions: { code, ...extensions } }], message: 'x' }) as any;

describe('communityErrorMessage', () => {
  it('nome tomado traz a existente', () => {
    expect(communityErrorMessage(gqlError('COMMUNITY_NAME_TAKEN', { existing: { id: 'c', title: 'GDG', slug: 'gdg' } }))).toEqual({
      code: 'COMMUNITY_NAME_TAKEN',
      message: 'Já existe uma comunidade com esse nome.',
      existing: { id: 'c', title: 'GDG', slug: 'gdg' },
    });
  });
  it.each([
    ['PROFILE_INCOMPLETE', 'Complete seu cadastro (nome e CPF) para criar uma comunidade.'],
    ['COMMUNITY_LIMIT_REACHED', 'Você já criou 3 comunidades. Exclua uma ou fale com o admin.'],
    ['COMMUNITY_RATE_LIMITED', 'Você criou uma comunidade há pouco. Tente de novo em uma hora.'],
    ['OWNER_MUST_TRANSFER', 'Transfira a posse antes de sair.'],
  ])('%s', (code, message) => {
    expect(communityErrorMessage(gqlError(code)).message).toBe(message);
  });
  it('desconhecido usa a mensagem do servidor', () => {
    expect(communityErrorMessage(new Error('boom'))).toEqual({ code: null, message: 'boom' });
  });
});
```

- [ ] **Step 2: Run** `pnpm vitest run src/lib/__tests__/community-permissions.test.ts src/lib/__tests__/community-errors.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement**

```ts
// src/lib/community-permissions.ts
/** REA-111: what the admin shows per role. The BFF decides; this only hides buttons. */
export type CommunityViewerRole = 'owner' | 'manager' | 'admin' | null | undefined;
export type CommunityInviteKind = 'community_organizer' | 'community_ownership';

const any = (role: CommunityViewerRole, ...allowed: Array<Exclude<CommunityViewerRole, null | undefined>>) =>
  role != null && allowed.includes(role);

export const canEditCommunity = (r: CommunityViewerRole) => any(r, 'owner', 'manager', 'admin');
export const canInviteManagers = canEditCommunity;
export const canTransferOwnership = (r: CommunityViewerRole) => any(r, 'owner');
export const canSetOwner = (r: CommunityViewerRole) => any(r, 'admin');
export const canDeleteCommunity = (r: CommunityViewerRole) => any(r, 'owner', 'admin');
export const canHideCommunity = (r: CommunityViewerRole) => any(r, 'admin');
export const canLeaveCommunity = (r: CommunityViewerRole) => any(r, 'manager');
export const canRemoveManager = (r: CommunityViewerRole, { targetIsOwner }: { targetIsOwner: boolean }) =>
  !targetIsOwner && any(r, 'owner', 'admin');
export const canRevokeInvite = (
  r: CommunityViewerRole,
  { invitedByMe, kind }: { invitedByMe: boolean; kind: CommunityInviteKind },
) => {
  if (any(r, 'owner', 'admin')) return true;
  return kind === 'community_organizer' && any(r, 'manager') && invitedByMe;
};
```

```ts
// src/lib/community-errors.ts
const MESSAGES: Record<string, string> = {
  COMMUNITY_NAME_TAKEN: 'Já existe uma comunidade com esse nome.',
  PROFILE_INCOMPLETE: 'Complete seu cadastro (nome e CPF) para criar uma comunidade.',
  COMMUNITY_LIMIT_REACHED: 'Você já criou 3 comunidades. Exclua uma ou fale com o admin.',
  COMMUNITY_RATE_LIMITED: 'Você criou uma comunidade há pouco. Tente de novo em uma hora.',
  COMMUNITY_HIDDEN: 'Esta comunidade foi ocultada pelo admin e não aceita eventos novos.',
  OWNER_MUST_TRANSFER: 'Transfira a posse antes de sair.',
  INVITE_NO_LONGER_VALID: 'Este convite não vale mais. Peça um novo a quem é dono da comunidade.',
};

export interface CommunityErrorInfo {
  code: string | null;
  message: string;
  existing?: { id: string; title: string; slug: string | null };
}

export function communityErrorMessage(error: unknown): CommunityErrorInfo {
  const gql = (error as any)?.graphQLErrors?.[0];
  const code: string | null = gql?.extensions?.code ?? null;
  if (code && MESSAGES[code]) {
    const info: CommunityErrorInfo = { code, message: MESSAGES[code] };
    if (gql.extensions.existing) info.existing = gql.extensions.existing;
    return info;
  }
  return { code, message: gql?.message || (error as Error)?.message || 'Algo deu errado. Tente de novo.' };
}
```

Em `queries.ts`, acrescente os documentos (os nomes e argumentos batem com o SDL da Task 8):

```ts
export const COMMUNITY_EDIT_FIELDS = gql`
  fragment CommunityEditFields on Community {
    id title slug short_description full_description founded_in members_quantity
    images logo hidden hiddenReason viewerRole
    owner { id name }
    location { id city state }
    tags { id name }
    links { id name url }
    events { id title slug start_date unlisted }
  }
`;
export const GET_COMMUNITY_FOR_EDIT = gql`
  ${COMMUNITY_EDIT_FIELDS}
  query CommunityForEdit($id: ID!) { community(id: $id) { ...CommunityEditFields } }
`;
export const COMMUNITY_NAME_AVAILABLE = gql`
  query CommunityNameAvailable($title: String!, $excludeId: ID) {
    communityNameAvailable(title: $title, excludeId: $excludeId) { available existing { id title slug } }
  }
`;
export const COMMUNITY_LOG = gql`
  query CommunityLog($communityId: ID!) { communityLog(communityId: $communityId) { id action actorEmail targetEmail note createdAt } }
`;
export const UPDATE_COMMUNITY = gql`
  ${COMMUNITY_EDIT_FIELDS}
  mutation UpdateCommunity($id: ID!, $data: CommunityInput!) { updateCommunity(id: $id, data: $data) { ...CommunityEditFields } }
`;
export const SET_COMMUNITY_LINKS = gql`
  mutation SetCommunityLinks($communityId: ID!, $links: [CommunityLinkInput!]!) { setCommunityLinks(communityId: $communityId, links: $links) { id links { id name url } } }
`;
export const HIDE_COMMUNITY = gql`mutation HideCommunity($id: ID!, $reason: String!) { hideCommunity(id: $id, reason: $reason) { id hidden hiddenReason } }`;
export const UNHIDE_COMMUNITY = gql`mutation UnhideCommunity($id: ID!) { unhideCommunity(id: $id) { id hidden hiddenReason } }`;
export const SET_COMMUNITY_OWNER = gql`mutation SetCommunityOwner($communityId: ID!, $userId: ID!) { setCommunityOwner(communityId: $communityId, userId: $userId) { id owner { id name } viewerRole } }`;
export const INVITE_COMMUNITY_OWNERSHIP = gql`
  ${MANAGEMENT_INVITE_FIELDS}
  mutation InviteCommunityOwnership($communityId: ID!, $userId: ID!) { inviteCommunityOwnership(communityId: $communityId, userId: $userId) { ...ManagementInviteFields } }
`;
export const LEAVE_COMMUNITY = gql`mutation LeaveCommunity($communityId: ID!) { leaveCommunity(communityId: $communityId) }`;
```

> Use os nomes reais do fragmento de convite (`ManagementInvite`, perto da linha 2115) e os campos reais de `location` e `tags` no schema do BFF (`Community.graphql`). Não invente campos: rode `pnpm build` ou um teste de query contra o BFF local para validar.

- [ ] **Step 4: Run** `pnpm test`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(REA-111): queries, permissões e mensagens da gestão de comunidades"`.

### Task 14: `/comunidades/nova`

**Files:**
- Create: `src/app/comunidades/nova/page.tsx`, `src/components/community/create-community-form.tsx`
- Create: `src/lib/schemas/create-community.schema.ts` (ou estenda o `community.schema.ts` que já existe com `selfServiceCommunitySchema`)
- Test: `src/components/community/__tests__/create-community-form.test.tsx`, `src/app/comunidades/nova/__tests__/page.test.tsx`

**Interfaces:**
- Consumes: `CREATE_COMMUNITY`, `COMMUNITY_NAME_AVAILABLE`, `communityErrorMessage` (Task 13), `useAuth` / `LoginRequired` (o mesmo componente de `/convite`), `useDebounce` (`src/hooks/use-debounce`), o upload `/api/upload` (o mesmo helper de `app/admin/communities/page.tsx:99-122`; extraia-o para `src/lib/upload-image.ts` e reaproveite-o lá).
- Produces: `uploadImage(file: File, token: string) → Promise<{ id: string; url: string }>` em `src/lib/upload-image.ts`.

Comportamento (da spec, D2, D3, D8):
1. Deslogado: `<LoginRequired>` com o retorno para `/comunidades/nova`.
2. Logado sem `name` ou `cpf` (`user` do `useAuth`; se o `User` do front não tem `cpf`, use `ME` ou a query de perfil que já existe e confira em `queries.ts`): cartão "Complete seu cadastro…", com os itens que faltam e o botão "Completar cadastro", que leva a `/profile` (confira a rota real).
3. Formulário (RHF + Zod): `title` (3 a 80 caracteres), `short_description` (até 160), `city` (opcional), `logo` (arquivo, opcional), `cover` (arquivo, opcional).
4. A checagem do nome: debounce de 400 ms e `COMMUNITY_NAME_AVAILABLE`. Se indisponível: "Já existe uma comunidade com esse nome: [Título](/communities/slug). Peça um convite a quem organiza." e o botão "Criar comunidade" desligado.
5. Envio:
   1. sobe o logo e a capa (`uploadImage`);
   2. chama `createCommunity({ title, short_description, images: cover ? [coverId] : [], logo: logoId })`;
   3. no sucesso, `router.push('/admin/communities/' + id + '?nova=1')`;
   4. no erro, `communityErrorMessage` vira um erro de formulário (o de nome tomado fica no campo `title`, com o link).
6. Skeleton enquanto o `useAuth` carrega; nenhuma animação nos inputs.

- [ ] **Step 1: Write the failing tests** (siga o padrão de `src/app/convite/__tests__/page.test.tsx`: `MockedProvider` e `vi.mock` de `useAuth`, `next/navigation` e `use-toast`):

```tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MockedProvider } from '@apollo/client/testing';
import { CreateCommunityForm } from '../create-community-form';
import { COMMUNITY_NAME_AVAILABLE, CREATE_COMMUNITY } from '@/lib/queries';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }), toast: vi.fn() }));
vi.mock('@/lib/upload-image', () => ({ uploadImage: vi.fn().mockResolvedValue({ id: '99', url: 'https://x/img.png' }) }));

const nameMock = (title: string, available: boolean) => ({
  request: { query: COMMUNITY_NAME_AVAILABLE, variables: { title } },
  result: { data: { communityNameAvailable: { available, existing: available ? null : { id: 'c-1', title: 'GDG Goiânia', slug: 'gdg-goiania', __typename: 'CommunityRef' }, __typename: 'CommunityNameCheck' } } },
});

describe('CreateCommunityForm', () => {
  beforeEach(() => push.mockReset());

  it('nome tomado desliga o botão e mostra o link', async () => {
    render(<MockedProvider mocks={[nameMock('gdg goiânia', false)]}><CreateCommunityForm /></MockedProvider>);
    await userEvent.type(screen.getByLabelText('Nome da comunidade'), 'gdg goiânia');
    expect(await screen.findByRole('link', { name: 'GDG Goiânia' })).toHaveAttribute('href', '/communities/gdg-goiania');
    expect(screen.getByRole('button', { name: 'Criar comunidade' })).toBeDisabled();
  });

  it('cria e leva para a gestão', async () => {
    const create = {
      request: { query: CREATE_COMMUNITY, variables: { data: { title: 'Nova', short_description: 'Uma comunidade', images: [] } } },
      result: { data: { createCommunity: { id: 'c-new', title: 'Nova', slug: 'nova', __typename: 'Community' } } },
    };
    render(<MockedProvider mocks={[nameMock('Nova', true), create]}><CreateCommunityForm /></MockedProvider>);
    await userEvent.type(screen.getByLabelText('Nome da comunidade'), 'Nova');
    await userEvent.type(screen.getByLabelText('Descrição curta'), 'Uma comunidade');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Criar comunidade' })).toBeEnabled());
    await userEvent.click(screen.getByRole('button', { name: 'Criar comunidade' }));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/admin/communities/c-new?nova=1'));
  });

  it('limite atingido aparece como erro', async () => {
    const create = {
      request: { query: CREATE_COMMUNITY, variables: { data: { title: 'Nova', short_description: 'Uma comunidade', images: [] } } },
      result: { errors: [{ message: 'x', extensions: { code: 'COMMUNITY_LIMIT_REACHED' } }] },
    };
    render(<MockedProvider mocks={[nameMock('Nova', true), create]}><CreateCommunityForm /></MockedProvider>);
    await userEvent.type(screen.getByLabelText('Nome da comunidade'), 'Nova');
    await userEvent.type(screen.getByLabelText('Descrição curta'), 'Uma comunidade');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Criar comunidade' })).toBeEnabled());
    await userEvent.click(screen.getByRole('button', { name: 'Criar comunidade' }));
    expect(await screen.findByText('Você já criou 3 comunidades. Exclua uma ou fale com o admin.')).toBeInTheDocument();
  });
});
```

Na página (`page.test.tsx`): deslogado mostra o `LoginRequired`; logado sem CPF mostra "Complete seu cadastro para criar uma comunidade" e o item "CPF"; logado completo mostra o formulário.

> Se o debounce atrasar o mock, use `vi.useFakeTimers({ shouldAdvanceTime: true })` e avance 400 ms, como os testes que já usam `useDebounce`.

- [ ] **Step 2: Run** `pnpm vitest run src/components/community src/app/comunidades`. Expected: FAIL.
- [ ] **Step 3: Implement** o formulário (shadcn `Form`, `Input`, `Textarea`, `Button`; textos em pt-BR, como acima), a página (`"use client"` só no formulário; a página pode ser um server component que renderiza o cliente) e `uploadImage` (movido de `app/admin/communities/page.tsx`, que passa a importá-lo).
- [ ] **Step 4: Run** `pnpm test`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(REA-111): cadastro de comunidade pelo próprio usuário"`.

### Task 15: Gestão `/admin/communities/[id]`: estrutura, Dados, Marca e links

**Files:**
- Create: `src/app/admin/communities/[id]/page.tsx`, `src/components/admin/community-editor/community-editor.tsx`, `details-tab.tsx`, `brand-links-tab.tsx`
- Test: `src/components/admin/community-editor/__tests__/community-editor.test.tsx`, `details-tab.test.tsx`, `brand-links-tab.test.tsx`

**Interfaces:**
- Consumes:
  - `GET_COMMUNITY_FOR_EDIT`, `UPDATE_COMMUNITY`, `SET_COMMUNITY_LINKS`, `COMMUNITY_NAME_AVAILABLE`, as permissões e `communityErrorMessage` (Task 13);
  - `uploadImage` (Task 14);
  - `RichTextEditor` (`src/components/ui/rich-text-editor.tsx`), salvando como o `event-form.tsx` salva (a seção "Rich Text" de `src/lib/rich-text.ts`: markdown dividido em blocos `paragraph`). **Extraia a conversão markdown → blocos que o `event-form.tsx` usa para uma função exportada em `src/lib/rich-text.ts`** (`markdownToBlocks`) se ela ainda estiver inline, e use-a nos dois lugares.
- Produces: `CommunityEditor({ communityId })`, que renderiza o cabeçalho e as abas `dados`, `marca`, `gestores`, `eventos`, `historico`, `perigo` (a Task 16 preenche as quatro últimas), com o estado da aba em `?aba=`.

Comportamento:
- **Cabeçalho:** o título, o link "Ver página pública" (`/communities/<slug>`), o selo `Dono`/`Manager`/`Admin` (de `viewerRole`) e, com `?nova=1`, um aviso "Comunidade publicada! Complete a página e convide sua equipe." que some ao fechar.
- **Comunidade oculta:** `Alert` destrutivo "Oculta pelo admin: <hiddenReason>. A página pública e os eventos dela não aparecem no Hub."
- **Sem permissão** (`viewerRole` nulo): a mesma tela de "sem acesso" do `AdminGuard`.
- **Dados:** RHF + o `editCommunitySchema` que já existe, estendido com `founded_in`, `location` e `tags`. O slug só pode ser editado com `viewerRole === 'admin'`. Renomear checa o nome (`excludeId`). "Salvar" chama `UPDATE_COMMUNITY` e mostra um toast.
- **Marca e links:**
  - Logo (quadrado) e Capa (preview 3:1); trocar sobe a imagem e chama `UPDATE_COMMUNITY` com `logo` ou `images: [id]`.
  - Links: `useFieldArray` com `name` + `url` (validação `https?://`, no máximo 15), uma dica "O primeiro link vira o botão 'Participar' da página da comunidade." e "Salvar links", que chama `SET_COMMUNITY_LINKS`.
- **Skeleton** no formato das abas enquanto carrega; `FadeIn` (`src/components/animations/fade-in.tsx`) no conteúdo, respeitando o `prefers-reduced-motion`.

- [ ] **Step 1: Write the failing tests.** Casos:
  1. Com `viewerRole: 'manager'`, as abas Dados, Marca e links, Gestores, Eventos e Histórico aparecem e Zona de perigo não; com `owner`, Zona de perigo aparece.
  2. `hidden: true` mostra o alerta com o motivo.
  3. Em Dados, como manager, o slug está `disabled`; como admin, editável.
  4. Salvar Dados envia `UPDATE_COMMUNITY` com `{ title, short_description, full_description: <blocos>, founded_in, members_quantity }` e sem `slug` para o manager.
  5. Em Marca e links, `javascript:x` mostra "Use um link que comece com http:// ou https://" e não chama a mutation; dois links válidos chamam `SET_COMMUNITY_LINKS` na ordem da tela.
  6. `?nova=1` mostra o aviso de boas-vindas.

  Escreva os testes com `MockedProvider` e mocks das operações exatamente como na Task 14 (variáveis completas em cada `request`).
- [ ] **Step 2: Run** `pnpm vitest run src/components/admin/community-editor`. Expected: FAIL.
- [ ] **Step 3: Implement.** Use os componentes shadcn `Tabs`, `Form`, `Input`, `Textarea`, `Alert`, `Badge` e `Button`. A página `src/app/admin/communities/[id]/page.tsx` é só `export default function Page({ params }) { const { id } = use(params); return <CommunityEditor communityId={id} />; }`, no padrão de `app/admin/events/[id]`.
- [ ] **Step 4: Run** `pnpm test`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(REA-111): tela de gestão da comunidade (dados, marca e links)"`.

### Task 16: Gestão: Gestores, Eventos, Histórico e Zona de perigo

**Files:**
- Create: `src/components/admin/community-editor/managers-tab.tsx`, `events-tab.tsx`, `history-tab.tsx`, `danger-zone.tsx`, `hide-community-dialog.tsx`
- Modify: `src/components/admin/management-people.tsx` (props `ownerId`, `canRemove(person)`, `canRevoke(invite)` e `extraActions(person)`; a lista mostra o selo "Dono")
- Modify: `src/app/admin/events/new/page.tsx` (`?community=<id>` preenche a comunidade)
- Test: `src/components/admin/community-editor/__tests__/managers-tab.test.tsx`, `events-tab.test.tsx`, `history-tab.test.tsx`, `danger-zone.test.tsx`; atualize `src/components/admin/__tests__/management-people.test.tsx` e `src/app/admin/events/new/__tests__/page.test.tsx`

**Interfaces:**
- Consumes:
  - `COMMUNITY_ORGANIZERS` (com `ownerId`), `INVITE_COMMUNITY_ORGANIZER`, `REMOVE_COMMUNITY_ORGANIZER`, `REVOKE_MANAGEMENT_INVITE`, `INVITE_COMMUNITY_OWNERSHIP`, `SET_COMMUNITY_OWNER`, `LEAVE_COMMUNITY`, `COMMUNITY_LOG`, `DELETE_COMMUNITY`, `HIDE_COMMUNITY`, `UNHIDE_COMMUNITY` e as permissões (Task 13);
  - `useAdminAccess()` para o `documentId` de quem está logado (`invitedByMe`). Confira se o `ADMIN_ACCESS` traz o id do usuário; se não, use o `user` do `useAuth`.
- Produces: `ManagementPeople` com as props novas e opcionais. O `EventManagersCard` continua igual (as props novas têm default que preserva o comportamento de hoje).

Comportamento:
- **Gestores:**
  - `ManagementPeople` com `ownerId` e `canRemove = (p) => canRemoveManager(role, { targetIsOwner: p.id === ownerId })`. `canRevoke = (i) => canRevokeInvite(role, { invitedByMe: i.invitedById === me, kind: i.kind })`; se o fragmento de convite não traz `invitedById`, use a comparação de `invitedByEmail` com o e-mail do usuário.
  - **Transferir posse** (dono): um `Dialog` com um `Select` dos managers (sem o dono), o texto "A pessoa recebe um e-mail e precisa aceitar. Você continua como manager." e "Enviar convite de posse". O convite pendente aparece na lista de convites com o rótulo "Posse".
  - **Definir dono** (admin): um `Dialog` com um `Select` dos organizadores e "Confirmar", que chama `SET_COMMUNITY_OWNER`.
  - **Sair da comunidade** (manager): um `AlertDialog` que chama `LEAVE_COMMUNITY` e redireciona para `/admin`.
- **Eventos:** uma lista dos `events` (título, data e o selo "Não listado") com links para `/admin/events/<id>`, e o botão "Novo evento" para `/admin/events/new?community=<id>`, desligado com tooltip "Comunidade oculta pelo admin" quando `hidden`.
- **Histórico:** `COMMUNITY_LOG` numa lista, com rótulos em pt-BR por `action`:
  - created: "criou a comunidade";
  - manager_added: "entrou como manager";
  - manager_removed: "removeu";
  - manager_left: "saiu";
  - ownership_invited: "convidou para a posse";
  - ownership_transferred: "virou dono";
  - updated_owner: "admin definiu o dono";
  - hidden: "ocultou";
  - unhidden: "reexibiu";
  - deleted: "excluiu".

  Cada item mostra também `actorEmail`, `targetEmail` e a data.
- **Zona de perigo:**
  - **Excluir** (dono e admin): um `AlertDialog` com um input em que é preciso digitar o nome exato para habilitar; chama `DELETE_COMMUNITY` e redireciona para `/admin/communities`.
  - **Ocultar / Reexibir** (admin): `HideCommunityDialog` com o motivo obrigatório (no mínimo 5 caracteres).
- **`/admin/events/new?community=<id>`:** pré-seleciona a comunidade no `event-form` (o campo de comunidades que já existe).

- [ ] **Step 1: Write the failing tests.** Casos:
  1. Como manager: "Remover" não aparece em ninguém; "Cancelar" só no convite que ele enviou; "Sair da comunidade" aparece; "Transferir posse" não.
  2. Como dono: "Remover" aparece nos managers e não nele mesmo; "Transferir posse" abre o diálogo e envia `INVITE_COMMUNITY_OWNERSHIP` com `{ communityId, userId }`.
  3. Como admin: "Definir dono" envia `SET_COMMUNITY_OWNER`.
  4. Eventos: `hidden: true` desliga "Novo evento"; o link de "Novo evento" é `/admin/events/new?community=c-1`.
  5. Histórico: o log `manager_left` de `m@x.io` mostra "m@x.io saiu".
  6. Zona de perigo: "Excluir" fica desligado até digitar o nome; depois chama `DELETE_COMMUNITY`. Ocultar sem motivo não envia.
  7. `management-people.test.tsx`: os testes que já existem continuam passando sem as props novas; com `ownerId`, aparece o selo "Dono".
  8. `events/new`: com `?community=c-1`, a comunidade vem marcada.
- [ ] **Step 2: Run** `pnpm vitest run src/components/admin src/app/admin/events/new`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `pnpm test`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(REA-111): gestores, posse, eventos, histórico e exclusão na gestão da comunidade"`.

### Task 17: Lista do admin, página pública, `/convite` e menu

**Files:**
- Modify: `src/app/admin/communities/page.tsx`, `src/components/community-details.tsx`, os cards de comunidade (procure onde `images[0]` vira o logo da lista: `grep -rn "images\[0\]" src/components`), `src/app/communities/page.tsx`, `src/app/convite/page.tsx`, `src/lib/management-invite.ts`, `src/components/user-menu.tsx`
- Test: `src/app/admin/communities/__tests__/page.test.tsx` (novo), `src/components/community/__tests__/community-page.test.tsx`, `src/app/convite/__tests__/page.test.tsx`, `src/lib/__tests__/management-invite.test.ts`, `src/components/__tests__/user-menu.test.tsx` (novo, se não existir)

**Interfaces:**
- Consumes: tudo das Tasks 13 a 16; `ADMIN_ACCESS` (`useOptionalAdminAccess` ou uma query direta no menu).

Comportamento:
- **`/admin/communities`:**
  - consulta com `include_hidden: true`;
  - a linha leva para `/admin/communities/<id>`;
  - o botão de excluir segue `canDeleteCommunity(viewerRole)` (corrige o bug de hoje);
  - "Nova comunidade": para o admin, abre o diálogo atual, que **agora manda a imagem** (`images: [id]`, corrigindo o bug); para os demais, leva a `/comunidades/nova`;
  - só o admin vê a coluna "Dono" (ou "—") e os filtros "Todas", "Ocultas" e "Sem dono" (filtro no cliente sobre `hidden` e `owner`);
  - a linha de uma comunidade oculta tem o selo "Oculta";
  - o `CommunityOrganizersDialog` e o botão "Organizadores" saem; o link leva à aba Gestores (`?aba=gestores`).
- **Página pública** (`community-details.tsx`): o botão "Editar comunidade" (para `/admin/communities/<id>`) quando `viewerRole` vem preenchido. A query pública só traz `viewerRole` com token; o Apollo já manda o token. O logo usa `logo ?? images[0]`.
- **`/communities`:** o botão "Cadastrar minha comunidade" (para `/comunidades/nova`) no topo.
- **`/convite`:**
  - `kind === 'community_ownership'`: não aceita sozinho; mostra "Você foi indicado para ser dono de <communityTitle>." com "Aceitar posse" (chama `ACCEPT_MANAGEMENT_INVITE`) e "Agora não" (vai para `/`);
  - `INVITE_NO_LONGER_VALID` mostra a mensagem de `communityErrorMessage`;
  - `management-invite.ts`: o destino depois do aceite de `community_organizer` e de `community_ownership` é `/admin/communities/<communityId>`.
- **Menu do usuário:**
  - remove `ADMIN_EMAILS`;
  - com `ADMIN_ACCESS.canAccessAdmin`, mostra "Painel" (`/admin`);
  - com `ADMIN_ACCESS.communities`, mostra "Minhas comunidades" (cada uma para `/admin/communities/<id>`, no máximo 5, e "Ver todas" para `/admin/communities`);
  - para qualquer pessoa logada, mostra "Cadastrar minha comunidade";
  - a query fica `skip` sem token e tem `fetchPolicy: 'cache-first'`.

- [ ] **Step 1: Write the failing tests.** Casos:
  1. Lista: como manager, a linha não tem excluir quando `viewerRole: 'manager'`, e "Nova comunidade" é um link para `/comunidades/nova`; como admin, o diálogo envia `images: ['99']` depois do upload mockado.
  2. Página pública: `viewerRole: 'owner'` mostra "Editar comunidade" com o href certo, e `null` não mostra.
  3. `/convite`: um convite de posse pendente mostra "Aceitar posse" e não chama o aceite até o clique; um de organizador continua aceitando sozinho.
  4. `management-invite.test.ts`: o destino depois do aceite da comunidade é `/admin/communities/c-1`.
  5. Menu: sem acesso ao admin, não mostra "Painel" e mostra "Cadastrar minha comunidade"; com `communities: [{ id: 'c-1', title: 'GDG' }]`, "GDG" leva a `/admin/communities/c-1`.
- [ ] **Step 2: Run** `pnpm vitest run` nos arquivos acima. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `pnpm test && pnpm build`. Expected: PASS e o build sem erro.
- [ ] **Step 5: Commit** `git commit -m "feat(REA-111): entradas para cadastrar e gerenciar comunidades"`.

### Task 18: Ponta a ponta local e PR do front

**Files:** nenhum arquivo de código novo; prints em `docs/screenshots/rea-111/`, se úteis no PR.

- [ ] **Step 1: Subir o ambiente local** com o Strapi, o BFF e o front dos três worktrees (o Strapi em `yarn develop`, o BFF em `yarn dev` apontando para o Strapi local, o front em `pnpm dev` com `NEXT_PUBLIC_GRAPHQL_URL` no BFF local). Não use o BFF de produção (`make dev-front-prod` está fora de questão aqui).
- [ ] **Step 2: Roteiro, com duas contas comuns (A e B) e um admin:**
  1. A, sem CPF, abre `/comunidades/nova` e vê "Complete seu cadastro". A preenche o CPF, cria "Comunidade Teste REA-111" e cai na gestão; a página pública abre.
  2. A tenta criar outra na mesma hora e recebe o erro de ritmo. Tentar "comunidade teste rea 111" dá nome tomado, com o link.
  3. A convida B; B faz login por código e entra como manager. B não vê "Remover" nem "Zona de perigo" e edita a descrição.
  4. A transfere a posse para B; B aceita em `/convite`; A vira manager; o histórico mostra tudo.
  5. A sai da comunidade e, no `/admin/usuarios` (admin), volta para authenticated, com o histórico de papel.
  6. O admin oculta a comunidade com um motivo: a página pública dá 404, o evento dela some de `/events` mas abre pelo link, B vê a faixa e não cria evento novo. O admin reexibe.
  7. B exclui a comunidade digitando o nome; o nome fica livre.
- [ ] **Step 3: Abrir o PR do front**

```bash
git push -u origin REA-111-autoatendimento-comunidades
gh pr create --title "REA-111: autoatendimento de comunidades (front)" --body "<resumo, prints, roteiro E2E, dependência dos PRs do Strapi e do BFF, ordem de deploy Strapi → BFF → front, 'não fazer merge sem o Pedro'>"
```

- [ ] **Step 4: Parar.** Avisar o Pedro com os links dos três PRs. Merge, deploy e a consulta de colisões de `title_key` em produção só com autorização dele.

---

## Cobertura da spec

| Requisito da spec | Task |
|---|---|
| Campos `owner`, `created_by`, `title_key`, `logo`, `hidden_*` e slug estável | 2 |
| `community-log`, `kind` de posse | 3 |
| Revogar o CRUD de community no Strapi; migração de `title_key` | 4 |
| `titleKey` espelhado | 1, 5 |
| Matriz de permissões (BFF) | 6, 9, 10, 11, 12 |
| Subida e volta de papel | 7, 9, 10, 11 |
| Criação com D2, D3 e D16; e-mail ao admin | 9 |
| Editar, links, excluir (D18) e histórico | 10 |
| Convites sem admin, saída, posse com aceite (D5, D17) e o admin troca o dono | 11 |
| Ocultar (D9), filtros de comunidades e eventos, `viewerRole` | 12 |
| Front: permissões e erros | 13 |
| `/comunidades/nova` | 14 |
| Gestão em abas | 15, 16 |
| Lista, página pública, `/convite` e menu (D8) | 17 |
| Teste ponta a ponta e PRs sem merge | 4, 12, 18 |
