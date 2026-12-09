---
name: ligar
description: Liga o ambiente do Kanima para rodar tudo no Mac - abre o Docker Desktop, sobe o Supabase local (com as Edge Functions do login) e abre o app em http://localhost:5173. Aceita deixar algo de fora, ex. "/ligar sem o app". Também é seguida pelo /inicio-de-sessao quando o dev responde "s".
disable-model-invocation: true
argument-hint: "[sem <docker|supabase|app>]"
---

# Ligar o ambiente

Objetivo: deixar o Kanima pronto para usar no Mac, na ordem certa, sem repetir o que já está ligado.

Pedido do usuário: `$ARGUMENTS`

## 0. O que ligar

- Por padrão, liga **tudo**: Docker → Supabase → app.
- Se o usuário pediu para deixar algo de fora (ex.: "sem o app"), pule só isso. Ele precisa **dizer o quê**; se a resposta for vaga ("só o necessário"), pergunte qual item fica de fora.
- Dependências: o Supabase roda dentro do Docker. Se pedirem o Supabase sem o Docker, avise que não dá e pergunte se liga os dois. O app sem o Supabase abre, mas ninguém consegue entrar: avise e siga.

## 1. Conferir o que já está ligado

Rode em paralelo e **pule** o que já estiver no ar:

- Docker: `docker info` responde.
- Supabase: `curl -s -m 3 -o /dev/null -w '%{http_code}' http://127.0.0.1:54321/rest/v1/` devolve algo diferente de `000`.
- App: `lsof -nP -iTCP:5173 -sTCP:LISTEN` mostra um processo.

## 2. Docker

- Abra com `open -a Docker`.
- Espere o motor ficar pronto, por até 2 minutos: `for i in $(seq 60); do docker info >/dev/null 2>&1 && break; sleep 2; done`.
- Se não ficar pronto, pare aqui e avise: o resto depende dele.

## 3. Supabase local

- Na raiz do projeto: `supabase start` (pode levar 1 a 2 minutos na primeira vez).
- Os dados locais voltam como estavam no último `supabase stop`. **Não** rode `supabase db reset` aqui: ele apaga os dados.
- Edge Functions (login): confira se respondem com `curl -s -o /dev/null -w '%{http_code}' -X OPTIONS http://127.0.0.1:54321/functions/v1/login`. Com `2xx`, o próprio Supabase já serve as funções. Se não, rode `supabase functions serve` **em segundo plano**.

## 4. App

- No app desktop do Claude, abra o painel de pré-visualização com a configuração `kanima-app` (`.claude/launch.json`, roda `npm run dev` na porta 5173).
- Fora do app desktop, rode `npm run dev` dentro de `app/` em segundo plano.
- Se `app/package-lock.json` for mais novo que `app/node_modules/.package-lock.json`, avise que precisa de `npm ci` antes, e só rode com o sim do usuário.

## 5. Resumo

Mostre uma tabela curta com cada item: ✅ ligado agora, ✅ já estava ligado, ⏭️ deixado de fora a pedido, ou ❌ com o erro e o que fazer. Lembre o login de demonstração local: `davi` / `demo1234`.
