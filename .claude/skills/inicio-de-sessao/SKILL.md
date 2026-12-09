---
name: inicio-de-sessao
description: Abre uma sessão de trabalho no Kanima - sincroniza com o GitHub, confere o ambiente (Node, dependências, Docker, Supabase, .env), lê onde o outro dev parou e mostra a lista numerada do que fazer, antes de qualquer código. Use quando o usuário disser que vai começar, retomar ou pedir os checks iniciais.
disable-model-invocation: true
---

# Início de sessão

Objetivo: começar a trabalhar com o repositório em dia, o ambiente de pé e o contexto do outro dev lido. **Só confere e informa**; qualquer ação que muda algo (pull, trocar de branch, `supabase start`, `npm ci`) só com o sim do usuário.

Rode os checks dos passos 1 a 3 em paralelo quando puder, e mostre o resultado numa tabela curta (✅ / ⚠️ / ❌).

## 1. Git e GitHub

- `git fetch origin --prune`, `git branch --show-current` e `git status --porcelain`.
- Mudanças não commitadas: mostre os arquivos e pergunte o que fazer (commitar, guardar com `git stash`, descartar). **Nunca descartar sem confirmação.**
- Quantos commits a branch atual e a `dev` local estão atrás de `origin/dev` (`git rev-list --count`).
- Se a branch atual já foi mergeada (`gh pr list --state merged --head <branch>`), sugira voltar para a `dev` e dar `git pull --ff-only`.
- Quantos commits a `dev` tem que ainda não foram para a `main` (`git rev-list --count origin/main..origin/dev`): é o que vai na próxima publicação.
- PRs abertos: `gh pr list --state open --json number,title,author,isDraft,reviewDecision,statusCheckRollup`. Destaque os que **esperam a revisão deste dev** (abertos pelo outro) e os com CI vermelho.

## 2. Ambiente

- `node -v`: a mesma versão principal que o CI usa (`node-version` em `.github/workflows/ci.yml`).
- Dependências: se `app/node_modules` não existe ou `app/package-lock.json` é mais novo que `app/node_modules/.package-lock.json`, sugira `npm ci` em `app/`.
- `app/.env.local` existe (sem mostrar o conteúdo). Compare **só os nomes** das variáveis com `app/.env.example` e avise se falta alguma.
- Docker aberto (`docker info`), Supabase local no ar (`supabase status`) e app na porta 5173 (`lsof -nP -iTCP:5173 -sTCP:LISTEN`). O que estiver parado entra na pergunta do passo 5.
- Migrações: se `supabase/migrations/` mudou no que veio do `git pull`, avise que precisa de `supabase db reset` (apaga os dados locais e recria a demonstração; pergunte antes).
- Edge Functions (login): o `supabase start` já as serve; o `/ligar` confere.

## 3. Contexto do outro dev

- Leia a **última entrada** de `docs/progresso.md` (e a anterior, se for do outro dev) e o que mudou em `CLAUDE.md` e `docs/` desde o último commit deste dev (`git log --author` + `git diff --stat`).
- Releia o `CLAUDE.md` inteiro se ele mudou no pull.

## 4. Saúde rápida (opcional)

Pergunte se quer rodar a checagem rápida em `app/`: `npm run lint`, `npx tsc -b` e `npx vitest run`. Não rode `npm run e2e` aqui (recria os dados da demonstração).

## 5. Resumo e próximo passo

1. Tabela dos checks, com o comando para resolver cada ⚠️/❌.
2. **Ligar o ambiente (opcional).** Se Docker, Supabase ou app estiverem parados, pergunte, numa linha só e sem mais nada na mesma mensagem: **"Quer ligar o ambiente (Docker, Supabase e app)? (s/n)"**, e espere a resposta.
   - **s**: siga os passos de `.claude/skills/ligar/SKILL.md`. Se a pessoa disser o que fica de fora (ex.: "s, sem o app"), respeite; se disser que quer deixar algo de fora sem dizer o quê, pergunte qual.
   - **n**: não ligue nada e siga.
   - Se tudo já estiver no ar, não pergunte: diga que o ambiente já está ligado.
3. **Lista numerada do que fazer, por prioridade**: PRs para revisar, pendências do `progresso.md`, decisões em aberto do `CLAUDE.md` e próximo trabalho. **Não incluir** os itens de "Antes do lançamento" do `docs/backlog.md`.
4. Pergunte por qual item começar. Ao começar, crie a branch `<nome-do-dev>/<assunto>` a partir da `dev` atualizada (nada direto na `dev` nem na `main`).
