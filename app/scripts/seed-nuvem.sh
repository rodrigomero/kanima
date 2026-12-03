#!/usr/bin/env bash
# Cria na NUVEM (projeto kanima) uma conta de teste com os mesmos dados da demonstração
# (5 alunos, responsáveis, horários, aulas e pagamentos), para percorrer a plataforma publicada.
# Uso, dentro de app/: npm run seed:nuvem
# Pede usuário, e-mail e senha (a senha não aparece na tela). As chaves vêm da CLI do Supabase
# (precisa de "supabase login") e ficam só na memória deste comando.
set -euo pipefail

REF="shqqonjbxmcgmhuprvyw"
cd "$(dirname "$0")/.."

chaves="$(supabase projects api-keys --remote="$REF" --reveal -o json 2>/dev/null)" || {
  echo "✖ Não consegui ler as chaves do projeto. Rode: supabase login" >&2
  exit 1
}
ler_chave() {
  printf '%s' "$chaves" | python3 -c "import json,sys;print(next(k['api_key'] for k in json.load(sys.stdin) if k.get('type')=='$1'),end='')"
}

read -r -p "Usuário (só letras e números): " SEED_USUARIO
read -r -p "E-mail (não precisa existir, a conta já nasce confirmada): " SEED_EMAIL
read -r -s -p "Senha (mínimo 8, não aparece na tela): " SEED_SENHA
echo

export SUPABASE_URL="https://$REF.supabase.co"
SUPABASE_ANON_KEY="$(ler_chave publishable)"
SUPABASE_SERVICE_ROLE_KEY="$(ler_chave secret)"
case "$SUPABASE_SERVICE_ROLE_KEY" in
  *[!A-Za-z0-9_-]*) echo "✖ A CLI devolveu a chave secreta mascarada. Atualize a CLI do Supabase." >&2; exit 1 ;;
esac
export SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY SEED_USUARIO SEED_EMAIL SEED_SENHA
export SEED_NUVEM=1 SEED_NOME="${SEED_NOME:-Conta de teste}"

npx tsx scripts/seed-demo.ts
