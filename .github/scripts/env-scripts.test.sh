#!/bin/bash
# Testes do env-to-github.sh, do env-swap.sh e do build-env.sh (passo que monta o .env nos workflows do thor).
# Usam um gh e um make falsos; nada sai da máquina. Rodar da raiz: bash .github/scripts/env-scripts.test.sh
# Precisa de: bash, git, jq, ruby (para ler o passo do workflow).
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
fails=0
ok() { echo "ok   - $1"; }
ko() { echo "FAIL - $1"; fails=$((fails + 1)); }
check() { if eval "$2"; then ok "$1"; else ko "$1"; fi; }

# ---------- gh e make falsos ----------
mkdir -p "$WORK/bin"
cat > "$WORK/bin/gh" <<'SH'
#!/bin/bash
echo "$*" >> "$GH_LOG/args"
case "$1 $2" in
  "auth status") exit "${FAKE_GH_AUTH:-0}" ;;
  "repo view") echo "acme/app" ;;
  "api -X") echo "{}" ;;
  "secret set") cat > "$GH_LOG/secret-$3" ;;
  "api repos/"*) printf '%b' "${FAKE_REMOVED:-}" ;;
  "secret list") printf '%b' "${FAKE_SECRETS:-}" ;;
  "secret delete") echo "$3" >> "$GH_LOG/deleted" ;;
  "workflow run") echo "$*" >> "$GH_LOG/workflow" ;;
esac
SH
cat > "$WORK/bin/make" <<'SH'
#!/bin/bash
echo "make $*" >> "$MAKE_LOG"
exit "${FAKE_MAKE_EXIT:-0}"
SH
chmod +x "$WORK/bin/gh" "$WORK/bin/make"
export PATH="$WORK/bin:$PATH"

new_repo() {
  local d="$WORK/repo-$1"
  mkdir -p "$d" && git -C "$d" init -q && cp "$ROOT/env-to-github.sh" "$d/" && printf '.env.temp\n' > "$d/.gitignore"
  mkdir -p "$d/gh"
  echo "$d"
}

# ---------- env-to-github.sh ----------
R=$(new_repo ok); export GH_LOG="$R/gh"
printf '# comentário\n\n  export A=1\nB="x y # não é comentário"\nC=\nD=crlf\r\nE=a=b\nSEGREDO=super-secreto-123\n' > "$R/.env.temp"
OUT=$("$R/env-to-github.sh" 2>&1); RC=$?
check "grava e sai com 0" '[ $RC -eq 0 ]'
check "imprime só os nomes" 'printf "%s" "$OUT" | grep -qx "  A" && printf "%s" "$OUT" | grep -qx "  SEGREDO"'
check "não imprime valores" '! printf "%s" "$OUT" | grep -q "super-secreto-123\|x y\|crlf"'
check "valor não vai em argumento do gh" '! grep -q "super-secreto-123" "$GH_LOG/args"'
check "valor vai pelo stdin, exato" '[ "$(cat "$GH_LOG/secret-SEGREDO")" = "super-secreto-123" ]'
check "aspas preservadas" "[ \"\$(cat \"\$GH_LOG/secret-B\")\" = '\"x y # não é comentário\"' ]"
check "vazio vira \"\"" "[ \"\$(cat \"\$GH_LOG/secret-C\")\" = '\"\"' ]"
check "CR do fim de linha removido" '[ "$(cat "$GH_LOG/secret-D")" = "crlf" ]'
check "valor com = mantido" '[ "$(cat "$GH_LOG/secret-E")" = "a=b" ]'
check "export removido do nome" '[ -f "$GH_LOG/secret-A" ] && [ "$(cat "$GH_LOG/secret-A")" = "1" ]'
check "comentário e linha vazia ignorados" '[ "$(ls "$GH_LOG" | grep -c "^secret-")" -eq 6 ]'
check "usa o Environment production" 'grep -q "secret set SEGREDO --env production -R acme/app" "$GH_LOG/args"'
check "avisa para apagar o .env.temp" 'printf "%s" "$OUT" | grep -q "rm .*\.env\.temp"'

R=$(new_repo listed); export GH_LOG="$R/gh"
mkdir -p "$R/.github/workflows" && printf '          APP_ENV_A: ${{ secrets.A }}\n' > "$R/.github/workflows/deploy.yml"
printf 'A=1\nNOVA=2\n' > "$R/.env.temp"
OUT=$("$R/env-to-github.sh" 2>&1); RC=$?
check "avisa da variável fora do deploy.yml" '[ $RC -eq 0 ] && printf "%s" "$OUT" | grep -qx "  NOVA" && printf "%s" "$OUT" | grep -q "ainda não vão para o .env" && [ "$(printf "%s" "$OUT" | grep -cx "  A")" -eq 1 ]'

R=$(new_repo bad); export GH_LOG="$R/gh"
printf 'A=1\nsem igual\n9X=2\nM="começa e não fecha\n' > "$R/.env.temp"
OUT=$("$R/env-to-github.sh" 2>&1); RC=$?
check "linha inválida: sai com erro" '[ $RC -ne 0 ]'
check "linha inválida: nada gravado" '! ls "$GH_LOG" | grep -q "^secret-"'
check "linha inválida: aponta as linhas sem mostrar o conteúdo" 'printf "%s" "$OUT" | grep -q "Linha 2" && printf "%s" "$OUT" | grep -q "Linha 3" && printf "%s" "$OUT" | grep -q "Linha 4" && ! printf "%s" "$OUT" | grep -q "sem igual"'

R=$(new_repo noauth); export GH_LOG="$R/gh"
printf 'A=1\n' > "$R/.env.temp"
OUT=$(FAKE_GH_AUTH=1 "$R/env-to-github.sh" 2>&1); RC=$?
check "gh sem login: falha" '[ $RC -ne 0 ] && printf "%s" "$OUT" | grep -q "não está autenticado"'

R=$(new_repo tracked); export GH_LOG="$R/gh"
printf 'A=1\n' > "$R/.env.temp"; : > "$R/.gitignore"; git -C "$R" add -f .env.temp
OUT=$("$R/env-to-github.sh" 2>&1); RC=$?
check ".env.temp rastreado: falha sem gravar" '[ $RC -ne 0 ] && ! ls "$GH_LOG" | grep -q "^secret-"'

R=$(new_repo missing); export GH_LOG="$R/gh"
OUT=$("$R/env-to-github.sh" 2>&1); RC=$?
check "sem .env.temp: falha" '[ $RC -ne 0 ]'

# ---------- env-swap.sh ----------
SWAP="$ROOT/.github/scripts/env-swap.sh"
export MAKE_LOG="$WORK/make.log"
# Sem nvm de verdade no teste (o nvm.sh desta máquina pode travar fora de um shell interativo).
export NVM_DIR="$WORK/sem-nvm"
S="$WORK/srv"; mkdir -p "$S"
setup_srv() {
  rm -rf "$S"; mkdir -p "$S"; : > "$MAKE_LOG"
  printf 'A=1\nB="dois"\nSO_SERVIDOR=x\n' > "$S/.env"
  printf 'A=1\nB="outro"\nSO_SERVIDOR=x\nNOVA=y\n' > "$S/.env.next"
}

setup_srv
OUT=$(bash "$SWAP" compare "$S" .env 2>&1); RC=$?
check "compare: sai com 0" '[ $RC -eq 0 ]'
check "compare: igual/diferente/novo por nome" 'printf "%s" "$OUT" | grep -q "igual *A" && printf "%s" "$OUT" | grep -q "diferente *B" && printf "%s" "$OUT" | grep -q "novo *NOVA"'
check "compare: não imprime valores" '! printf "%s" "$OUT" | grep -q "dois\|outro"'
check "compare: não troca o .env" '[ "$(cat "$S/.env")" = "$(printf "A=1\nB=\"dois\"\nSO_SERVIDOR=x")" ]'
check "compare: apaga o .env.next" '[ ! -e "$S/.env.next" ]'
check "compare: não roda make" '[ ! -s "$MAKE_LOG" ]'

setup_srv
printf 'A=1\n' > "$S/.env.next"
OUT=$(bash "$SWAP" apply "$S" .env 2>&1); RC=$?
check "apply com variável faltando: aborta" '[ $RC -ne 0 ] && printf "%s" "$OUT" | grep -q "SO_SERVIDOR"'
check "apply com variável faltando: .env intacto e .next apagado" 'grep -q "dois" "$S/.env" && [ ! -e "$S/.env.next" ] && [ ! -s "$MAKE_LOG" ]'

setup_srv
OUT=$(bash "$SWAP" apply "$S" .env 2>&1); RC=$?
check "apply: troca, guarda backup e roda make update" '[ $RC -eq 0 ] && grep -q "outro" "$S/.env" && ls "$S"/.env.bak-* >/dev/null 2>&1 && grep -q "dois" "$S"/.env.bak-* && grep -qx "make update" "$MAKE_LOG"'
check "apply: arquivos com permissão 600" '[ "$(stat -c %a "$S/.env" 2>/dev/null || stat -f %Lp "$S/.env")" = 600 ]'

setup_srv
for i in 1 2 3 4 5 6 7; do : > "$S/.env.bak-2026010100000$i"; done
bash "$SWAP" apply "$S" .env >/dev/null 2>&1
check "apply: mantém só os 5 backups mais novos" '[ "$(ls "$S"/.env.bak-* | wc -l | tr -d " ")" -eq 5 ]'

setup_srv
OUT=$(FAKE_MAKE_EXIT=2 bash "$SWAP" apply "$S" .env 2>&1); RC=$?
check "apply com make falhando: sai com erro e diz como voltar" '[ $RC -ne 0 ] && printf "%s" "$OUT" | grep -q "Para voltar"'

# Variáveis aposentadas (.github/env-removed): saem do servidor sem abortar o apply.
printf '# comentário\nSO_SERVIDOR\n' > "$WORK/env-removed"
export ENV_REMOVED_FILE="$WORK/env-removed"
setup_srv
printf 'A=1\nB="outro"\n' > "$S/.env.next"
OUT=$(bash "$SWAP" compare "$S" .env 2>&1)
check "compare: mostra a aposentada" 'printf "%s" "$OUT" | grep -q "aposentada SO_SERVIDOR" && printf "%s" "$OUT" | grep -q "0 faltando"'
setup_srv
printf 'A=1\nB="outro"\n' > "$S/.env.next"
OUT=$(bash "$SWAP" apply "$S" .env 2>&1); RC=$?
check "apply com aposentada: troca e a variável sai do servidor" '[ $RC -eq 0 ] && ! grep -q SO_SERVIDOR "$S/.env" && grep -q SO_SERVIDOR "$S"/.env.bak-* && printf "%s" "$OUT" | grep -q "removida do servidor (aposentada): SO_SERVIDOR"'
setup_srv
printf 'A=1\n' > "$S/.env.next"
OUT=$(bash "$SWAP" apply "$S" .env 2>&1); RC=$?
check "apply: aposentada não libera as outras faltando" '[ $RC -ne 0 ] && printf "%s" "$OUT" | grep -q "  B" && ! printf "%s" "$OUT" | grep -q "  SO_SERVIDOR"'
unset ENV_REMOVED_FILE
check "repo: NEXT_PUBLIC_ADMIN_PASSWORD está aposentada" 'grep -qx "NEXT_PUBLIC_ADMIN_PASSWORD" "$ROOT/.github/env-removed"'

# ---------- env-remove-from-github.sh ----------
rm_repo() { local d="$WORK/rm-$1"; rm -rf "$d"; mkdir -p "$d/gh"; cp "$ROOT/env-remove-from-github.sh" "$d/"; echo "$d"; }
R=$(rm_repo a)
OUT=$(GH_LOG="$R/gh" FAKE_REMOVED='X_OLD\n' FAKE_SECRETS='X_OLD\nKEEP\n' bash "$R/env-remove-from-github.sh" X_OLD 2>&1); RC=$?
check "remove: apaga só o secret pedido e dispara o deploy de env" '[ $RC -eq 0 ] && [ "$(cat "$R/gh/deleted")" = X_OLD ] && grep -q "workflow run deploy-env.yml -R acme/app --ref main -f mode=apply" "$R/gh/workflow"'
R=$(rm_repo b)
OUT=$(GH_LOG="$R/gh" FAKE_REMOVED='X_OLD\n' FAKE_SECRETS='KEEP\n' bash "$R/env-remove-from-github.sh" KEEP 2>&1); RC=$?
check "remove: recusa nome fora de .github/env-removed" '[ $RC -ne 0 ] && [ ! -e "$R/gh/deleted" ] && [ ! -e "$R/gh/workflow" ]'
R=$(rm_repo c)
OUT=$(GH_LOG="$R/gh" FAKE_REMOVED='X_OLD\n' FAKE_SECRETS='' bash "$R/env-remove-from-github.sh" --sem-deploy X_OLD 2>&1); RC=$?
check "remove: secret ausente e --sem-deploy" '[ $RC -eq 0 ] && printf "%s" "$OUT" | grep -q "já não existia" && [ ! -e "$R/gh/workflow" ]'

# ---------- passo "Montar o .env" dos workflows do thor (build-env.sh) ----------
export RUNNER_TEMP="$WORK/runner"; mkdir -p "$RUNNER_TEMP"
OUT=$(env -i PATH="$PATH" APP_ENV_A=1 APP_ENV_B='"x y"' APP_ENV_OPAPINGOU_API_KEY=opk_test_abc APP_ENV_VAZIO= \
  OUTRA=nao bash "$ROOT/.github/scripts/build-env.sh" "$RUNNER_TEMP/app.env" 2>&1); RC=$?
check "build-env: monta o .env" '[ $RC -eq 0 ] && grep -qx "A=1" "$RUNNER_TEMP/app.env" && grep -qx "B=\"x y\"" "$RUNNER_TEMP/app.env" && grep -qx "OPAPINGOU_API_KEY=opk_test_abc" "$RUNNER_TEMP/app.env"'
check "build-env: só APP_ENV_*, sem secret vazio" '[ "$(wc -l < "$RUNNER_TEMP/app.env" | tr -d " ")" = 3 ] && ! grep -q "^OUTRA\|^VAZIO" "$RUNNER_TEMP/app.env"'
check "build-env: log só com nomes" '! printf "%s" "$OUT" | grep -q "opk_test_abc\|x y"'
check "build-env: arquivo só para o dono" '[ "$(stat -c %a "$RUNNER_TEMP/app.env" 2>/dev/null || stat -f %Lp "$RUNNER_TEMP/app.env")" = 600 ]'

# Secrets do passo "Montar" de um workflow: "NOME=secrets.NOME" por linha (APP_ENV_NOME → secret).
mount_env() { ruby -ryaml -e 'y = YAML.load_file(ARGV[0]); s = y["jobs"]["deploy"]["steps"].find { |x| x["name"].start_with?("Montar") }; (s["env"] || {}).sort.each { |k, v| puts "#{k}=#{v}" }' "$1"; }
DEPLOY_ENV=$(mount_env "$ROOT/.github/workflows/deploy.yml")
check "thor: deploy.yml e deploy-env.yml montam o .env com os mesmos secrets" '[ -n "$DEPLOY_ENV" ] && [ "$DEPLOY_ENV" = "$(mount_env "$ROOT/.github/workflows/deploy-env.yml")" ]'
mapping_ok() {
  printf '%s\n' "$DEPLOY_ENV" | ruby -e 'exit(STDIN.each_line.all? { |l| k, v = l.chomp.split("=", 2); m = k.match(/\AAPP_ENV_(\w+)\z/); m && v == "${{ secrets.#{m[1]} }}" })'
}
check "thor: cada APP_ENV_X vem de secrets.X" mapping_ok
check "thor: nenhuma aposentada (.github/env-removed) montada" '! printf "%s\n" "$DEPLOY_ENV" | sed "s/^APP_ENV_//; s/=.*//" | grep -qxFf <(grep -E "^[A-Za-z_]" "$ROOT/.github/env-removed")'

# ---------- regras do runner self-hosted (roda em produção) ----------
for wf in "$ROOT"/.github/workflows/*.yml; do
  name=$(basename "$wf")
  TRIG=$(ruby -ryaml -e 'y = YAML.load_file(ARGV[0]); on = y["on"] || y[true]; puts(on.is_a?(Hash) ? on.keys.join(" ") : Array(on).join(" "))' "$wf")
  RUNS=$(ruby -ryaml -e 'puts YAML.load_file(ARGV[0])["jobs"].values.map { |j| Array(j["runs-on"]).join(",") }.uniq.join(" ")' "$wf")
  if printf '%s' "$RUNS" | grep -q "thor"; then
    check "$name: no thor, sem pull_request" '! printf "%s" "$TRIG" | grep -q "pull_request"'
    check "$name: todos os jobs em [self-hosted, thor]" '[ "$RUNS" = "self-hosted,thor" ]'
    check "$name: sem SSH" '! grep -q "secrets.SSH_\|ssh " "$wf"'
    # REA-99: despejar todos os secrets num runner self-hosted de repositório público faz o GitHub
    # travar o workflow como "may be malicious".
    check "$name: sem toJSON(secrets)" '! grep -q "toJSON(secrets)" "$wf"'
    check "$name: ações com SHA fixo" '! grep -E "^\s*(- )?uses:" "$wf" | grep -vqE "@[0-9a-f]{40}( |$)"'
    check "$name: caminho do projeto pode vir de vars.APP_DIR" 'grep -q "APP_DIR: \${{ vars.APP_DIR" "$wf"'
    check "$name: aceita makefile minúsculo" 'grep -q "\$APP_DIR/makefile" "$wf"'
  else
    check "$name: fora do thor, em runner do GitHub" '[ "$RUNS" = "ubuntu-latest" ]'
  fi
done
check "deploy-env.yml: só disparo manual" '[ "$(ruby -ryaml -e "y=YAML.load_file(ARGV[0]); puts((y[%q(on)]||y[true]).keys.join(%q( )))" "$ROOT/.github/workflows/deploy-env.yml")" = workflow_dispatch ]'
check "ci.yml: roda em pull_request" 'grep -q "^  pull_request:" "$ROOT/.github/workflows/ci.yml"'

echo
[ "$fails" -eq 0 ] && echo "Todos os testes passaram." || { echo "$fails teste(s) falharam."; exit 1; }
