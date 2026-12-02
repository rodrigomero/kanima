#!/usr/bin/env bash
# Hook SessionStart: confere se o ambiente de desenvolvimento do Kanima está pronto
# (Node, Docker aberto e Supabase local no ar). Só informa; nunca liga nada sozinho.
# O que for impresso aqui entra no contexto da sessão.

cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0

# roda um comando com limite de tempo (o macOS não tem o "timeout")
com_limite() { perl -e 'alarm shift; exec @ARGV' "$@" >/dev/null 2>&1; }

faltando=()

if ! command -v node >/dev/null 2>&1; then
  faltando+=("Node não está instalado (veja a Etapa 0 do docs/plano-implementacao.md).")
fi

if ! command -v supabase >/dev/null 2>&1; then
  faltando+=("CLI do Supabase não está instalada: brew install supabase/tap/supabase")
fi

docker_ok=0
if ! command -v docker >/dev/null 2>&1; then
  faltando+=("Docker não está instalado: brew install --cask docker")
elif com_limite 5 docker info; then
  docker_ok=1
else
  faltando+=("Docker está fechado. Peça ao usuário para abrir com: open -a Docker (e esperar o motor ficar 'running').")
fi

if [ "$docker_ok" = 1 ]; then
  codigo=$(curl -s -m 3 -o /dev/null -w '%{http_code}' http://127.0.0.1:54321/rest/v1/ 2>/dev/null)
  if [ -z "$codigo" ] || [ "$codigo" = "000" ]; then
    faltando+=("Supabase local está parado. Sugira rodar na raiz do projeto: supabase start")
  fi
fi

if [ ${#faltando[@]} -eq 0 ]; then
  echo "🧰 Ambiente pronto: Node, Docker e Supabase local no ar."
else
  echo "🧰 Ambiente de desenvolvimento incompleto. Avise o usuário antes de começar a etapa:"
  for f in "${faltando[@]}"; do echo "⚠️ $f"; done
fi
exit 0
