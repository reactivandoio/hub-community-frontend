---
symptom: "Build falha no prerender: Attempted to call buttonVariants() from the server but buttonVariants is on the client"
tags: [next, shadcn, rsc, button]
evidence: fixed
card: REA-101
pr: ""
agent: claude
date: 2026-12-01
---
## Causa

`src/components/ui/button.tsx` é `'use client'`. Em Next/RSC, tudo exportado dele (inclusive `buttonVariants`) vira referência de cliente e não pode ser chamado num componente de servidor. O vitest passa, só o `pnpm build` acusa.

## Correção

Em páginas de servidor use `<Button asChild><a href=...>...</a></Button>` em vez de `className={buttonVariants()}`.

## Como evitar

Rode `pnpm build` ao criar página de servidor que use primitivos do shadcn.
