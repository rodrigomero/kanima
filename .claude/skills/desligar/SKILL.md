---
name: desligar
description: Desliga o ambiente do Kanima no Mac - fecha o app (porta 5173), para o Supabase local guardando os dados e fecha o Docker Desktop. Aceita deixar algo aberto, ex. "/desligar mas deixa o Docker". Também é seguida pelo /fim-de-sessao quando o dev responde "s".
disable-model-invocation: true
argument-hint: "[deixa <docker|supabase|app>]"
---

# Desligar o ambiente

Objetivo: fechar o que o `/ligar` abriu, na ordem inversa, sem perder dados.

Pedido do usuário: `$ARGUMENTS`

## 0. O que desligar

- Por padrão, desliga **tudo**: app → Supabase → Docker.
- Se o usuário quiser deixar algo aberto, ele precisa **dizer o quê** (ex.: "deixa o Docker"). Se a resposta for vaga ("deixa o que eu uso"), pergunte qual item fica aberto.
- Dependências: o Supabase roda dentro do Docker. Se pedirem para deixar o Supabase aberto, o Docker fica aberto também (avise). Deixar só o app aberto funciona, mas sem o Supabase ninguém consegue entrar: avise.

## 1. Conferir o que está ligado

Rode em paralelo e **pule** o que já estiver desligado:

- App: `lsof -nP -iTCP:5173 -sTCP:LISTEN`.
- Edge Functions servidas à parte: `pgrep -fl "supabase functions serve"`.
- Supabase: `curl -s -m 3 -o /dev/null -w '%{http_code}' http://127.0.0.1:54321/rest/v1/` diferente de `000`.
- Docker: `docker info` responde.

## 2. App

- Se o app foi aberto pelo painel de pré-visualização, pare pelo próprio painel (`preview_stop`).
- Se a porta 5173 continuar ocupada, confira com `lsof -nP -iTCP:5173 -sTCP:LISTEN` e `ps -o command= -p <pid>` que é o Vite **desta pasta do Kanima** antes de encerrar o processo. Se for outra coisa, não feche: avise o usuário.

## 3. Supabase local

- Se houver um `supabase functions serve` rodando, encerre esse processo.
- Na raiz do projeto: `supabase stop`. Ele guarda os dados, que voltam no próximo `supabase start`. **Nunca** use `--no-backup`: isso apaga os dados locais.

## 4. Docker

- Antes de fechar, rode `docker ps --format '{{.Names}}'`. Se houver containers que **não** são do Kanima (sem `Proj-Kanima` no nome), pergunte antes de fechar: podem ser de outro projeto.
- Feche com `osascript -e 'quit app "Docker Desktop"'` (nas versões antigas, `quit app "Docker"`).
- Confira depois de alguns segundos que `docker info` não responde mais.

## 5. Resumo

Mostre uma tabela curta com cada item: ✅ desligado agora, ✅ já estava desligado, ⏭️ deixado aberto a pedido, ou ❌ com o erro. Lembre que o `/ligar` traz tudo de volta.
