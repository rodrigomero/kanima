#!/usr/bin/env bash
# Hook SessionStart: avisa o Claude se o repo está atrás do GitHub ou com mudanças não commitadas.
# Só informa; nunca faz pull nem altera nada. O que for impresso aqui entra no contexto da sessão.

cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

branch=$(git branch --show-current)
avisos=()

# Busca o remoto em background-limitado (sem travar a sessão se estiver offline)
if GIT_TERMINAL_PROMPT=0 GIT_SSH_COMMAND="ssh -o BatchMode=yes -o ConnectTimeout=5" \
   git fetch --quiet origin 2>/dev/null; then
  # Fluxo dev/main: o trabalho parte da dev (a main só recebe a dev quando publica)
  base=dev
  git rev-parse --verify --quiet origin/dev >/dev/null || base=main
  atras_base=$(git rev-list --count "HEAD..origin/$base" 2>/dev/null || echo 0)
  if [ "$atras_base" -gt 0 ]; then
    avisos+=("A branch '$branch' está $atras_base commit(s) atrás de origin/$base. Sugira ao usuário atualizar (git pull / merge de $base) antes de começar, e leia o que mudou em CLAUDE.md e docs/.")
  fi
  if git rev-parse --verify --quiet "origin/$branch" >/dev/null; then
    atras_branch=$(git rev-list --count "HEAD..origin/$branch")
    [ "$atras_branch" -gt 0 ] && avisos+=("A branch '$branch' está $atras_branch commit(s) atrás de origin/$branch.")
  fi
else
  avisos+=("Não foi possível consultar o GitHub (offline ou sem acesso). O contexto pode estar desatualizado; sugira um git pull ao usuário.")
fi

if [ -n "$(git status --porcelain)" ]; then
  avisos+=("Há mudanças não commitadas na branch '$branch' de uma sessão anterior.")
fi

echo "📌 Kanima · branch atual: $branch"
for a in "${avisos[@]}"; do echo "⚠️ $a"; done
if [ -f docs/progresso.md ]; then
  echo "📝 Última entrada de docs/progresso.md:"
  awk '/^## [0-9]{4}-/{n++} n==1' docs/progresso.md | head -n 8
fi
exit 0
