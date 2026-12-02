#!/usr/bin/env bash
# Recria o banco LOCAL do zero e carrega os dados de demonstração (davi / demo1234).
# Uso, dentro de app/: npm run db:reset
set -euo pipefail

raiz="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$raiz"

if ! supabase status >/dev/null 2>&1; then
  echo "✖ O Supabase local não está rodando. Abra o Docker e rode: supabase start" >&2
  exit 1
fi

supabase db reset

ler() { supabase status -o env | grep "^$1=" | cut -d'"' -f2; }
SUPABASE_URL="$(ler API_URL)"
SUPABASE_ANON_KEY="$(ler ANON_KEY)"
SUPABASE_SERVICE_ROLE_KEY="$(ler SERVICE_ROLE_KEY)"
export SUPABASE_URL SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY

cd "$raiz/app"
npm run seed:demo
