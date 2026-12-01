#!/bin/bash
# Monta o .env do servidor a partir das variáveis APP_ENV_<NOME> do passo do workflow.
#
# Os workflows do thor (deploy.yml, deploy-env.yml) passam cada secret pelo nome
# (APP_ENV_X: ${{ secrets.X }}). Nunca use toJSON(secrets): despejar todos os secrets num job
# de runner self-hosted em repositório público faz o GitHub marcar o workflow como
# "may be malicious" e travar o deploy até alguém aprovar (REA-99,
# docs/lessons/2026-12-01-deploy-travado-workflow-malicioso.md).
#
# Uso: build-env.sh <arquivo de saída>. Secret vazio ou inexistente fica de fora. O log mostra só
# os nomes.
set -euo pipefail

out="${1:?uso: build-env.sh <arquivo de saída>}"
umask 077
: > "$out"
while IFS= read -r var; do
  value="${!var}"
  [ -n "$value" ] || continue
  printf '%s=%s\n' "${var#APP_ENV_}" "$value" >> "$out"
done < <(compgen -e | grep -E '^APP_ENV_[A-Za-z_][A-Za-z0-9_]*$' | sort)

echo "Variáveis no .env montado:"
cut -d= -f1 "$out" | sed 's/^/  /'
