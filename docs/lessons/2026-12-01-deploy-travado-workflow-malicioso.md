---
symptom: "GitHub detected that this workflow file may be malicious. It will not run until someone with write access approves it."
tags: [deploy, github-actions, self-hosted, secrets]
evidence: observed
card: REA-99
pr: https://github.com/reactivandoio/hub-community-frontend/pull/PRNUM
agent: claude
date: 2026-12-01
---
## Causa

O Deploy (`deploy.yml`, push na main) terminou em `action_required`, sem nenhum job. `gh run view` e a
API só mostram `conclusion: action_required`; `pending_deployments` e as regras do Environment
`production` vêm vazios. A mensagem só aparece na página do run no GitHub.

O workflow estava idêntico ao do último deploy bem-sucedido (17/11), então a detecção é nova do
GitHub. O provável gatilho é o passo "Montar o .env": `ALL_SECRETS: ${{ toJSON(secrets) }}` despejava
todos os secrets (inclusive `SSH_PRIVATE_KEY`) num job de runner self-hosted (thor) num repositório
público, padrão clássico de exfiltração. A página não aponta a linha; a causa é inferida.

## Correção

Cada secret passa pelo nome (`APP_ENV_<NOME>: ${{ secrets.<NOME> }}`) e `.github/scripts/build-env.sh`
monta o `.env`. Nos workflows do thor, `actions/checkout` foi fixado por SHA. O teste dos scripts
(`env-scripts.test.sh`, no CI) recusa `toJSON(secrets)` e ação sem SHA nesses workflows, e confere que
`deploy.yml` e `deploy-env.yml` montam os mesmos secrets. Secret novo: uma linha em cada um dos dois
workflows (o `env-to-github.sh` avisa quando falta).

Agente não aprova o run travado: é um controle de segurança que pede revisão humana.

## Como conferir

O run do Deploy do commit de merge passa de `action_required` para jobs rodando:
`gh run list --workflow deploy.yml -L 1`. Se continuar travado, a causa é outra e alguém com acesso de
escrita precisa revisar e aprovar na página do run.
