---
symptom: "pnpm brand:export mostra diff em public/brand/hub-community-marca.zip sem nenhuma mudança de conteúdo"
tags: [jszip, brand, build, determinismo]
evidence: fixed
card: REA-101
pr: ""
agent: claude
date: 2026-12-01
---
## Causa

O JSZip grava no .zip a data/hora atual de cada arquivo, então dois `zip.generateAsync` com o mesmo
conteúdo geram bytes diferentes.

## Correção

Passar `date` fixa (e `createFolders: false`, `unixPermissions`, `compression`/`platform` fixos) em todo
`zip.file(...)` de `scripts/brand/export.mjs`. Verifique rodando `pnpm brand:export` duas vezes e
comparando o `shasum` do zip.

## Como evitar

Todo artefato commitado gerado por script precisa ser byte-determinístico; confira com uma segunda execução.
