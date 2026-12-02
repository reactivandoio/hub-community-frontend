---
symptom: "Página do evento: a capa, o local e o mapa somem cerca de 1 segundo depois de carregar"
tags: [apollo, cache, graphql, bff, evento]
evidence: fixed
card: REA-101
pr:
agent: claude
date: 2026-12-02
---
## Causa

Uma segunda query da mesma página ("Mais eventos", `communityBySlugOrId { events { … images location } }`)
trazia o próprio evento aberto dentro de uma relação. O BFF popula essa relação rasa: os eventos aninhados
vêm com `images: []` e `location: null`. No `InMemoryCache`, os dois resultados viram a mesma entidade
normalizada `Event:<id>`, e o resultado raso, que chega depois, sobrescreve `images` e `location` do
evento aberto. A query da página é notificada e re-renderiza sem capa, sem local e sem mapa. Não há erro
no console: os dados são válidos, só estão errados.

## Correção

- Não ler eventos por relações aninhadas do BFF (`community.events`, etc.) quando os campos importam: usar a
  query pública `GET_EVENTS` (que traz `images`, `location` e `communities`) e filtrar no cliente.
  O filtro `community` do `events` é rejeitado pelo BFF ("Invalid key community").
- Em listas secundárias que podem conter a entidade da página, usar `fetchPolicy: 'no-cache'`, para que
  elas nunca escrevam no cache normalizado.

## Como conferir

`src/components/__tests__/event-details-cache.test.tsx` renderiza `EventDetails` com um `InMemoryCache`
real e um mock de "Mais eventos" que devolve o evento aberto raso; o teste lê o cache e confere que
`images` e `location` continuam lá. Sem o `no-cache`, ele falha com `expected [] to deeply equal [ '…cover.jpg' ]`.

## Regra: sempre `id` nos sub-objetos

Toda query que seleciona sub-objetos de uma entidade compartilhada (`products`, `batches`, `location`…)
precisa incluir `id` neles. Sem `id`, o Apollo não normaliza, grava objetos inline em `Event:<id>` e
apaga as referências que outra query escreveu ("Can't find field 'id' on Product"). `GET_EVENTS` e
`GET_EVENT_BY_SLUG_OR_ID` têm de cobrir os mesmos campos nesses sub-objetos; o teste
`src/lib/__tests__/events-cache.test.ts` confere nas duas ordens de escrita.

**Segunda ocorrência (2026-12-02):** `GET_COMMUNITY_BY_SLUG_OR_ID` pedia `events { images location talks }`, que o BFF devolve raso e apagava o `Event:<id>` da home; a query passou a pedir só `events { id }` e a página da comunidade lê os eventos de `GET_EVENTS` (`communityEvents`), conferido em `src/lib/__tests__/community-cache.test.ts`.
