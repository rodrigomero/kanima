# Kanima

**Kanima** é uma plataforma web para professores particulares autônomos cuidarem de tudo o que acontece em volta das aulas: conhecer e acompanhar cada aluno, organizar a agenda, registrar o que foi ensinado, cobrar sem confusão e mostrar aos pais a evolução dos filhos.

## Por que o Kanima existe

O professor particular faz tudo sozinho. Ele prepara e dá as aulas, lembra o que cada aluno já aprendeu, combina horários, remarca, cobra e presta contas aos pais. No dia a dia, essas informações ficam espalhadas entre o caderno, o WhatsApp, a planilha e a memória.

O Kanima junta tudo num lugar só, em quatro frentes:

### 👧 Conhecer e acompanhar cada aluno
- **Ficha do aluno** com o que importa para dar uma boa aula: série e escola, temas de interesse, objetivo, cuidados (alergias, dificuldades, restrições) e aniversário.
- **Histórico de aulas** com o resumo do conteúdo de cada encontro (no inglês, por exemplo, o tema e o vocabulário trabalhado), mais as faltas, remarcações e cancelamentos com o motivo.
- Com o conteúdo registrado aula a aula, o professor pode acompanhar a trajetória de cada aluno quando quiser: o que já foi visto, o que precisa ser retomado e como ele vem evoluindo.

### 📅 Organizar a rotina
- **Horários fixos** por aluno, que preenchem a agenda sozinhos com as aulas das próximas semanas.
- **Agenda** da semana e do dia, com aulas avulsas, remarcações e o registro rápido de cada aula (realizada ou falta).
- **Sino de notificações** com o que precisa de atenção: aulas sem registro, saldos para cobrar e aniversários chegando.

### 💰 Cobrar sem confusão
O valor que os pais pagam nem sempre bate com o valor nominal da aula, por causa de descontos, pacotes, atrasos ou arredondamentos no Pix. Por isso, o Kanima controla o saldo de cada aluno em **créditos de aula**, e não em reais:
- cada pagamento vale os créditos que o professor decidir;
- cada aula realizada desconta seus créditos sozinha;
- o saldo é sempre a soma do histórico, nunca um número digitado à mão, e as correções viram novos lançamentos, sem apagar nada.

O professor vê quem está devendo, quem pagou adiantado e quanto recebeu acima ou abaixo do valor nominal, por aluno e por período.

### 📈 Mostrar a evolução aos pais 🔜 *(planejado)*
**Relatórios de acompanhamento** por aluno e período, feitos a partir do histórico de aulas: temas e conteúdos trabalhados, frequência e observações do professor. O professor manda o relatório aos pais, que acompanham o aprendizado sem precisar de login.

## Quem usa
- **Professores** são os únicos usuários com login, e cada um só vê os próprios dados.
- **Alunos e responsáveis não têm login.** São cadastros feitos pelo professor, que recebem o que ele escolhe enviar (como os relatórios).

## Documentação

Todo o contexto de projeto, decisões e regras de trabalho estão em:

- **[`CLAUDE.md`](./CLAUDE.md)** — ponto de entrada: visão do projeto, como a dupla trabalha e o que está em aberto.
- **[`docs/banco.md`](./docs/banco.md)** — modelo completo do banco de dados (tabelas, campos, relações, regras de negócio).
- **[`docs/decisoes.md`](./docs/decisoes.md)** — registro de decisões tomadas e o porquê.
- **[`docs/glossario.md`](./docs/glossario.md)** — termos do domínio (crédito, saldo, lançamento, estorno etc.).

## Equipe

Projeto feito em dupla por **Davi** e **Rodrigo**, cada um com sua conta Claude e seu computador. O repositório no GitHub é a fonte única da verdade — veja o fluxo de trabalho em `CLAUDE.md`.

## Como rodar localmente

Pré-requisitos (Etapa 0 do plano): Docker Desktop rodando, Node 22 ou mais (usamos o 24) e a CLI do Supabase.

1. Suba o banco local (Supabase com Docker):

   ```bash
   supabase start
   ```

2. Copie as variáveis de ambiente e preencha com os valores que o `supabase status` mostra (URL da API em `API_URL` e a chave pública em `PUBLISHABLE_KEY`, ou `ANON_KEY` nas versões antigas da CLI; vão em `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`):

   ```bash
   cp app/.env.example app/.env.local
   supabase status
   ```

3. Em outro terminal, sirva as Edge Functions (sem isso o login responde "Algo deu errado"):

   ```bash
   supabase functions serve
   ```

4. Instale e rode o app:

   ```bash
   cd app
   npm install
   npm run dev
   ```

5. Abra http://localhost:5173.

Verificações: `npm run lint`, `npm run typecheck`, `npm test` e `npm run build` (dentro de `app/`).

### Login por usuário e dados de demonstração

As Edge Functions `login` e `reenviar-confirmacao` ficam em `supabase/functions/`. Para rodá-las localmente (em um terminal separado, deixe aberto):

```bash
supabase functions serve
```

Dados de demonstração (usuário `davi`, senha `demo1234`, cinco alunos com histórico; só funciona no Supabase local). O jeito mais rápido recria o banco do zero e já carrega a demonstração:

```bash
cd app
npm run db:reset
```

Para rodar só o seed, sem apagar o banco, exporte as chaves a partir do `supabase status -o env`:

```bash
cd app
export SUPABASE_URL=$(supabase status -o env | grep '^API_URL=' | cut -d'"' -f2)
export SUPABASE_ANON_KEY=$(supabase status -o env | grep '^ANON_KEY=' | cut -d'"' -f2)
export SUPABASE_SERVICE_ROLE_KEY=$(supabase status -o env | grep '^SERVICE_ROLE_KEY=' | cut -d'"' -f2)
npm run seed:demo
```

O seed imprime os cinco saldos e falha se algum não bater.

**Conta de teste na nuvem** (app publicado em https://kanima.pages.dev): `cd app && npm run seed:nuvem` cria no Supabase da nuvem uma conta com os mesmos dados da demonstração. Ele pede usuário, e-mail (não precisa existir) e senha, que não aparece na tela e não fica salva, e precisa de `supabase login`. Na nuvem a senha `demo1234` é recusada. A chave de serviço só é usada por esse script e pelas Edge Functions, nunca pelo front.

Teste de integração do login (precisa do banco, das funções servidas e do seed, com as variáveis acima exportadas): `npm run test:integracao`.

### Testes de ponta a ponta (Playwright)

Os testes em `app/e2e/` abrem o app de verdade no navegador (Chromium) e incluem a verificação automática de acessibilidade (axe). Ficam **fora** do `npm test` e da CI por enquanto: rode na mão antes de abrir um PR que mexa em telas.

Precisam de: Docker aberto, `supabase start` e `supabase functions serve` rodando (sem ele ninguém consegue entrar). Eles **recriam o banco sozinhos** com `npm run db:reset` (dados de demonstração) antes de começar, então não rode com dados que você queira guardar. Se o app não estiver no ar, o Playwright sobe o `npm run dev` por conta própria.

```bash
cd app
npx playwright install chromium   # só na primeira vez
npm run e2e
```

O cadastro de conta nova pega o link de confirmação na API do Mailpit local (`MAILPIT_URL`, padrão http://127.0.0.1:54324).

E-mails de teste (confirmação de cadastro, recuperação de senha) não saem de verdade: o Supabase local tem uma caixa de entrada de teste, o Mailpit, no endereço `MAILPIT_URL` do `supabase status` (normalmente http://127.0.0.1:54324).

## Status

Modelo de banco, stack e telas definidos. A implementação segue o [`docs/plano-implementacao.md`](./docs/plano-implementacao.md), em etapas.
