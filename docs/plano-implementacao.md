# Plano de implementação do Kanima (MVP)

Este documento é o roteiro da fase de código. Ele foi escrito pelo **Opus** (planejamento e revisão) para o **Sonnet** (implementação). Cada etapa é feita em uma sessão do Sonnet, vira um pull request e só segue para a próxima depois da revisão do Opus.

> **Sonnet:** antes de qualquer etapa, leia as seções 1 a 6 inteiras. Elas valem para todas as etapas. Depois leia só a etapa que foi pedida.

---

## 📊 Status das etapas

O Sonnet atualiza esta tabela no próprio PR da etapa (coluna Status e PR). O Opus confere na revisão.

| # | Etapa | Status | PR |
|---|---|---|---|
| 0 | Preparar a máquina (Rodrigo) | ✅ aprovada | — |
| 1 | Esqueleto do projeto | ✅ aprovada | [#15](https://github.com/davicalheiros/Proj-Kanima/pull/15) |
| 2 | Banco: tabelas, segurança e testes | ✅ aprovada | [#17](https://github.com/davicalheiros/Proj-Kanima/pull/17) |
| 3 | Banco: funções das regras de negócio | ✅ aprovada | [#18](https://github.com/davicalheiros/Proj-Kanima/pull/18) |
| 4 | Login por usuário e dados de demonstração | ✅ aprovada | [#19](https://github.com/davicalheiros/Proj-Kanima/pull/19) |
| 5 | Base do front: componentes, layout e rotas | ✅ aprovada | [#20](https://github.com/davicalheiros/Proj-Kanima/pull/20) |
| 6 | Telas de acesso | ✅ aprovada | [#23](https://github.com/davicalheiros/Proj-Kanima/pull/23) |
| 7 | Alunos: lista e cadastro | ✅ aprovada | [#24](https://github.com/davicalheiros/Proj-Kanima/pull/24) |
| 8 | Ficha do aluno, pagamentos e extrato | ✅ aprovada | [#26](https://github.com/davicalheiros/Proj-Kanima/pull/26) |
| 9 | Horários fixos | ✅ aprovada | [#28](https://github.com/davicalheiros/Proj-Kanima/pull/28) |
| 10 | Agenda | ✅ aprovada | [#29](https://github.com/davicalheiros/Proj-Kanima/pull/29) |
| 11 | Notificações e boas-vindas | ✅ aprovada | [#30](https://github.com/davicalheiros/Proj-Kanima/pull/30) |
| 12 | Meu perfil | ✅ aprovada | [#31](https://github.com/davicalheiros/Proj-Kanima/pull/31) |
| 13 | Pagamentos e relatório de diferença | ✅ aprovada | [#32](https://github.com/davicalheiros/Proj-Kanima/pull/32) |
| 14 | Acabamento, acessibilidade e teste de ponta a ponta | ✅ aprovada | [#33](https://github.com/davicalheiros/Proj-Kanima/pull/33) |
| 15 | Publicação (Supabase na nuvem e Cloudflare Pages) | ✅ aprovada (no ar em https://kanima.pages.dev; itens de lançamento no `docs/backlog.md`) | [kanima#1](https://github.com/rodrigomero/kanima/pull/1) |

Legenda: ⬜ a fazer · 🟡 em revisão · ✅ aprovada.

---

## 1. 🔁 Como trabalhamos nesta fase

1. **Rodrigo** abre uma sessão do Sonnet e cola o prompt da seção 1.1, trocando `N` pelo número da etapa.
2. **Sonnet** faz só aquela etapa, numa branch própria, roda todas as verificações e abre um PR (sem mergear).
3. **Rodrigo** abre uma sessão do Opus e cola o prompt da seção 1.2.
4. **Opus** revisa o PR contra este plano. Se houver correções, o Rodrigo leva a lista de volta ao Sonnet, na mesma branch.
5. Com a aprovação do Opus, o Rodrigo mergeia e passa para a próxima etapa.

Nunca duas etapas ao mesmo tempo: cada etapa parte da `main` já com a anterior mergeada.

### 1.1 Prompt para o Sonnet (copiar e colar)

```text
Você vai implementar a Etapa N do Kanima.

1. Rode git checkout main && git pull.
2. Leia, nesta ordem: CLAUDE.md; docs/plano-implementacao.md (seções 1 a 6 inteiras e a Etapa N); e todos os arquivos que a Etapa N manda ler.
3. Crie a branch indicada na etapa e faça somente o que a Etapa N pede. Não adiante nada de etapas seguintes.
4. Siga as regras de ouro (seção 2). Se algo do plano estiver ambíguo, contraditório ou impossível, PARE e me pergunte antes de decidir. Não invente regra de negócio e não altere o modelo do banco.
5. Ao terminar, rode todas as verificações da seção 6 e as da etapa. Só abra o PR com tudo passando.
6. Atualize a tabela de status do plano (Status 🟡 em revisão e o número do PR) no mesmo PR.
7. Abra o PR com o modelo da seção 6.2 e me diga o link. Não mergeie.
```

### 1.2 Prompt para o Opus revisar (copiar e colar)

```text
Revise o PR <link> da Etapa N do Kanima.

1. Leia CLAUDE.md, docs/plano-implementacao.md (seções 1 a 6 e a Etapa N) e o diff completo do PR (gh pr diff).
2. Confira cada item de "Critérios de aceite" e "Pontos de revisão" da etapa, as regras de ouro e as verificações da seção 6.
3. Rode localmente as verificações (seção 6.1) na branch do PR.
4. Responda com: aprovado ou não; a lista de problemas por gravidade, cada um com arquivo e linha e a correção esperada; e o texto pronto para eu colar no Sonnet com as correções.
5. Não altere o código nem mergeie.
```

---

## 2. 🥇 Regras de ouro (valem para todas as etapas)

1. **O modelo do banco é fechado.** Não crie, renomeie nem remova tabelas, colunas, tipos ou valores de enum. O que este plano manda acrescentar (restrições, índices, gatilhos, funções, views, políticas) é permitido; qualquer outra mudança de modelo, **pare e pergunte**.
2. **Não invente regra de negócio.** As regras estão em `docs/banco.md` (regras 1 a 19) e nas decisões da seção 3. Na dúvida, pare e pergunte.
3. **Créditos e dinheiro:**
   - No banco, sempre `numeric`. Nunca `float`, `real` ou `double precision`.
   - O **saldo nunca é calculado no front**: vem da view `saldo_aluno` (e o "saldo após" do extrato vem da view `extrato_aluno`, Etapa 8). Os relatórios vêm das funções do banco.
   - No front, contas só para exibição (pré-visualização "o saldo passa de 3 para 2", total de uma tabela) usam **apenas** os auxiliares de `app/src/lib/numeros.ts`, que trabalham em centésimos inteiros. Nunca some ou multiplique valores com `+`/`*` direto.
   - Entrada do usuário aceita vírgula ("0,5"); exibição sempre com vírgula ("0,5 crédito(s)", "R$ 1.080,00").
4. **Toda escrita em aula, lançamento e horário passa por uma função SQL (RPC).** O front nunca faz `insert`/`update` direto nessas três tabelas. Aluno, responsável e professor podem ser gravados direto pela API (com RLS).
5. **Lançamento nunca é editado nem apagado.** Correção é sempre por estorno ou ajuste.
6. **Isolamento por professor:** toda tabela de dados tem RLS. Um professor nunca vê nem grava dado de outro. Nunca use a chave de serviço (service role) no front.
7. **Fuso horário único: `America/Sao_Paulo`.** Datas e horas exibidas e as contas de "hoje" no banco usam esse fuso.
8. **Visual:** siga `docs/design.md` e as referências em `docs/referencia/`. Não use o token `--rose`. Não use ícones nem emojis (a família de ícones está em aberto), exceto o "⏳" que o componente `AulaChip` já usa para aula sem registro.
9. **Textos da interface em português do Brasil**, com as regras de conteúdo do `docs/design.md` (verbos no infinitivo nos botões, "crédito(s)", datas "Ter, 01/12", valores "R$ 100,00", erro de login sempre genérico).
10. **Testes não são opcionais.** Cada etapa lista os testes obrigatórios. Não desative, pule nem afrouxe testes, lint ou tipagem para fazer passar.
11. **Segredos:** nunca commite `.env`, `.env.local` nem chaves. Só `.env.example` com nomes de variáveis, sem valores reais.
12. **Commits** com gitmoji em português (ver `CLAUDE.md`), pequenos e com mensagem clara. **Uma branch e um PR por etapa.** Nada direto na `main`.
13. **Dependências:** instale a versão estável mais recente de cada biblioteca listada na seção 3.2 e não acrescente outras sem necessidade. Se precisar de outra, justifique no PR.
14. **Se um comando falhar**, investigue a causa. Não contorne desligando verificações, apagando arquivos de lock ou rodando com `--force`. Se não conseguir resolver, pare e relate.
15. **Toda tela nova ou mudança em componente visual é conferida no navegador nas resoluções comuns** (seção 6.1): nada cortado, sobreposto, escondido ou estourando a largura da página. Anexe as capturas ao PR.

---

## 3. 🧭 Decisões técnicas desta fase

Registradas também em `docs/decisoes.md`. Não mude nenhuma sem pedir.

### 3.1 Decisões de produto tomadas para o código

| Tema | Decisão |
|---|---|
| Banco no desenvolvimento | **Supabase local com Docker**. Cada dev tem um banco isolado (`supabase start`). O projeto na nuvem só entra na Etapa 15. |
| Formulário "Registrar aula" | Só **resumo do conteúdo** e **créditos**. Os campos "Jogo ou atividade" e "Observação sobre o aluno" do desenho **foram removidos**. |
| Aviso de aniversário dispensado | Guardado no **navegador** (`localStorage`), sem tabela nova. Em outro aparelho o aviso volta a aparecer. |
| Escopo | As 12 telas do MVP **mais** uma tela de Pagamentos (lista) e o relatório de diferença (regras 10 e 11). |
| Estorno na ficha | O botão **Estornar** aparece só em lançamentos de **pagamento** e **ajuste**. Lançamento de aula se corrige mudando o status da aula (regra 5), que gera o estorno sozinho. |
| Relatório de diferença | Considera só pagamentos **não estornados**. |
| Padrões do aluno | `cobrar_falta` padrão **false** (como no protótipo); `limite_alerta` padrão **1**; `data_vinculo` padrão **hoje**. |
| Geração de aulas | Não cria ocorrências **anteriores ao momento em que o horário foi criado** (para um horário novo não nascer com aula "sem registro"). |
| Disciplina da aula | O campo `aula.disciplina` existe mas **fica vazio** no MVP (sem tela). |
| Limite de tentativas de login | Usa o limite nativo do Supabase Auth. Quando estoura, a tela mostra "Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo." Ver o risco na Etapa 15. |
| Comprovante Pix | Bucket **privado** `comprovantes` no Supabase Storage. Caminho `<professor_id>/<uuid>.<extensão>`. Imagens (JPEG, PNG, WEBP, HEIC) e PDF, até 5 MB. `lancamento.comprovante_url` guarda o **caminho** (não uma URL pública); para abrir, gera-se uma URL assinada de 60 segundos. |
| Cor de cada aluno | Fixa por aluno: `(soma dos códigos dos caracteres do id) % 10 + 1`, usando os tokens `--aluno-1` a `--aluno-10` (vermelho e verde trocados por índigo e azul em 2026-12-03). Não muda quando outros alunos são cadastrados. |
| "Parabenizar" no aniversário | Abre o WhatsApp Web (`https://wa.me/55<celular só com dígitos>?text=...`) com "Feliz aniversário, <nome>!" para o celular do responsável. Sem celular, o botão não aparece. |
| Dias da agenda | A semana começa na segunda. Mostra de segunda a sábado; a coluna de domingo só aparece se houver aula no domingo daquela semana. |

### 3.2 Pilha e bibliotecas

| Parte | Escolha |
|---|---|
| Linguagem | TypeScript em modo `strict` |
| Front | React + Vite (template `react-ts`) |
| Rotas | React Router usado como biblioteca (sem o modo framework), com `createBrowserRouter` |
| Dados do servidor | TanStack Query |
| Banco, login e arquivos | `@supabase/supabase-js` v2 |
| Formulários | React Hook Form + Zod (`@hookform/resolvers`) |
| Datas | `date-fns` e `@date-fns/tz` (fuso `America/Sao_Paulo`), formatação com `Intl` em `pt-BR` |
| Estilo | CSS puro com os tokens (`tokens.css`) e as classes `kn-*` (`componentes.css`), mais CSS Modules por tela quando preciso. **Sem Tailwind** e sem bibliotecas de componentes. |
| Testes do front | Vitest + Testing Library (`@testing-library/react`, `@testing-library/user-event`, `jsdom`) |
| Teste de ponta a ponta | Playwright (só na Etapa 14) |
| Testes do banco | pgTAP com `supabase test db` |
| Funções no servidor | Supabase Edge Functions (Deno) |
| Qualidade | ESLint (do template) + Prettier |
| Hospedagem | Cloudflare Pages (front) e Supabase (banco, login, arquivos, funções) |

### 3.3 Estrutura de pastas

```text
/
├── app/                      # front (Vite + React + TS)
│   ├── src/
│   │   ├── main.tsx, App.tsx, rotas.tsx
│   │   ├── styles/           # tokens.css, componentes.css, base.css
│   │   ├── ui/               # componentes do sistema de design (Button, Field, ...)
│   │   ├── layout/           # AppLayout (menu lateral), AuthLayout
│   │   ├── lib/              # supabase.ts, queryClient.ts, numeros.ts, datas.ts, cores.ts, erros.ts
│   │   ├── auth/             # contexto de sessão e guarda de rotas
│   │   ├── api/              # hooks do TanStack Query por assunto (alunos, aulas, ...)
│   │   ├── telas/            # uma pasta por tela (agenda, alunos, ficha, ...)
│   │   └── types/database.ts # tipos gerados pelo Supabase (não editar à mão)
│   ├── scripts/seed-demo.ts  # dados de demonstração (Etapa 4)
│   ├── e2e/                  # Playwright (Etapa 14)
│   └── public/_redirects     # roteamento da SPA no Cloudflare (Etapa 15)
├── supabase/
│   ├── config.toml
│   ├── migrations/           # SQL versionado, em ordem
│   ├── functions/            # Edge Functions (login, reenviar-confirmacao)
│   ├── tests/                # testes pgTAP (*.test.sql)
│   └── seed.sql              # SOMENTE auxiliares de teste locais (schema tests)
├── docs/
└── prototipo/
```

---

## 4. 🗄️ Desenho do banco (referência obrigatória)

Este é o SQL de referência das tabelas. Ele reproduz `docs/banco.md` e acrescenta só restrições, índices e chaves compostas (permitido pela regra de ouro 1). Implemente fiel a ele na Etapa 2. Se encontrar um erro aqui, **pare e avise**, não corrija por conta própria.

### 4.1 Tipos e tabelas

```sql
create type public.status_aula as enum ('agendada', 'realizada', 'cancelada', 'falta_aluno', 'remarcada');
create type public.tipo_lancamento as enum ('pagamento', 'aula', 'ajuste', 'estorno');

create table public.professor (
  id         uuid primary key references auth.users (id),
  nome       text not null check (btrim(nome) <> ''),
  usuario    text not null unique check (usuario ~ '^[a-z0-9]{3,30}$'),
  email      text not null unique,
  celular    text,
  endereco   text,
  criado_em  timestamptz not null default now()
);

create table public.responsavel (
  id              uuid primary key default gen_random_uuid(),
  professor_id    uuid not null default auth.uid() references public.professor (id),
  nome            text not null check (btrim(nome) <> ''),
  celular         text,
  email           text,
  observacoes     text,
  forma_pagamento text,
  dia_vencimento  smallint check (dia_vencimento between 1 and 31),
  criado_em       timestamptz not null default now(),
  unique (id, professor_id)
);

create table public.aluno (
  id               uuid primary key default gen_random_uuid(),
  professor_id     uuid not null default auth.uid() references public.professor (id),
  responsavel_id   uuid,
  nome             text not null check (btrim(nome) <> ''),
  escola           text,
  serie            text,
  endereco         text,
  contato          text,
  valor_aula       numeric(10,2) not null check (valor_aula >= 0),
  data_vinculo     date default current_date,
  cobrar_falta     boolean not null default false,
  ativo            boolean not null default true,
  limite_alerta    numeric(6,2) not null default 1,
  observacoes      text,
  data_nascimento  date,
  temas_interesses text,
  objetivo         text,
  restricoes       text,
  unique (id, professor_id),
  foreign key (responsavel_id, professor_id) references public.responsavel (id, professor_id)
);

create table public.horario (
  id            uuid primary key default gen_random_uuid(),
  professor_id  uuid not null default auth.uid() references public.professor (id),
  aluno_id      uuid not null,
  dia_semana    smallint not null check (dia_semana between 0 and 6),
  hora_inicio   time not null,
  duracao_min   smallint not null check (duracao_min > 0),
  creditos      numeric(6,2) not null default 1 check (creditos > 0),
  vigente_de    date not null default current_date,
  vigente_ate   date check (vigente_ate is null or vigente_ate >= vigente_de),
  criado_em     timestamptz not null default now(),
  unique (id, professor_id),
  foreign key (aluno_id, professor_id) references public.aluno (id, professor_id)
);

create table public.aula (
  id                 uuid primary key default gen_random_uuid(),
  professor_id       uuid not null default auth.uid() references public.professor (id),
  aluno_id           uuid not null,
  data_hora          timestamptz not null,
  duracao_min        integer check (duracao_min is null or duracao_min > 0),
  disciplina         text,
  conteudo           text,
  status             public.status_aula not null default 'agendada',
  creditos           numeric(6,2) not null default 1 check (creditos > 0),
  cobrar_falta       boolean,
  remarcada_para_id  uuid,
  motivo             text,
  horario_id         uuid,
  ocorrencia_em      timestamptz,
  criado_em          timestamptz not null default now(),
  atualizado_em      timestamptz,
  unique (id, professor_id),
  constraint aula_horario_ocorrencia_unica unique (horario_id, ocorrencia_em),
  check ((horario_id is null) = (ocorrencia_em is null)),
  foreign key (aluno_id, professor_id) references public.aluno (id, professor_id),
  foreign key (horario_id, professor_id) references public.horario (id, professor_id),
  foreign key (remarcada_para_id, professor_id) references public.aula (id, professor_id)
);

create table public.lancamento (
  id              uuid primary key default gen_random_uuid(),
  professor_id    uuid not null default auth.uid() references public.professor (id),
  aluno_id        uuid not null,
  aula_id         uuid,
  estorno_de_id   uuid,
  tipo            public.tipo_lancamento not null,
  creditos        numeric(6,2) not null check (creditos <> 0),
  valor_pago      numeric(10,2) check (valor_pago is null or valor_pago >= 0),
  valor_nominal   numeric(10,2),
  data            date not null,
  descricao       text,
  comprovante_url text,
  criado_em       timestamptz not null default now(),
  unique (id, professor_id),
  check ((tipo = 'pagamento') = (valor_pago is not null)),
  check (tipo <> 'pagamento' or creditos > 0),
  check ((tipo = 'estorno') = (estorno_de_id is not null)),
  foreign key (aluno_id, professor_id) references public.aluno (id, professor_id),
  foreign key (aula_id, professor_id) references public.aula (id, professor_id),
  foreign key (estorno_de_id, professor_id) references public.lancamento (id, professor_id)
);

-- um lançamento só pode ser estornado uma vez
create unique index lancamento_estorno_unico on public.lancamento (estorno_de_id) where estorno_de_id is not null;
```

Os padrões de data (`current_date`) são só uma rede de segurança: o banco está em UTC, então o front **sempre envia** as datas já calculadas no fuso de São Paulo.

Por que as chaves compostas `(id, professor_id)`: o RLS só confere o `professor_id` da própria linha. Sem elas, um cliente mal-intencionado poderia gravar um aluno apontando para o responsável de outro professor. Com elas, o banco recusa.

Índices mínimos (além dos criados pelas restrições): `aula (professor_id, data_hora)`, `aula (aluno_id, data_hora)`, `aula (status, data_hora)`, `lancamento (aluno_id, data)`, `lancamento (aula_id)`, `horario (aluno_id)`, `aluno (responsavel_id)`.

### 4.2 Segurança (RLS e permissões)

| Tabela | Leitura | Escrita direta pela API |
|---|---|---|
| `professor` | a própria linha (`id = auth.uid()`) | `update` só das colunas `nome`, `usuario`, `celular`, `endereco` da própria linha. A linha nasce pelo gatilho de cadastro. |
| `responsavel` | do professor | `insert` e `update` do professor (sem `delete`) |
| `aluno` | do professor | `insert` e `update` do professor (sem `delete`; desativar é `ativo = false`) |
| `horario` | do professor | **nenhuma** (só pelas funções) |
| `aula` | do professor | **nenhuma** (só pelas funções) |
| `lancamento` | do professor | **nenhuma** (só pelas funções) |

- `alter table ... enable row level security` em todas as seis.
- Políticas usam `(select auth.uid())` (forma recomendada pelo Supabase para desempenho).
- Na `professor`: `revoke update on public.professor from authenticated, anon;` e depois `grant update (nome, usuario, celular, endereco) on public.professor to authenticated;`.
- Usuário anônimo (`anon`) não lê nem grava nada nas tabelas.

### 4.3 Gatilhos

| Gatilho | Comportamento |
|---|---|
| `bloquear_alteracao_lancamento` | `before update or delete on public.lancamento`: sempre gera erro "Lançamentos não podem ser alterados nem apagados. Use estorno ou ajuste." Vale até para a chave de serviço. |
| `criar_professor_do_usuario` | `after insert on auth.users`: cria a linha em `public.professor` com `id = new.id`, `email = new.email` e, de `new.raw_user_meta_data`, `nome`, `usuario` (em minúsculas, sem espaços nas pontas) e `celular`. Usuário inválido ou repetido faz o cadastro inteiro falhar. Função `security definer`, `set search_path = ''`. |
| `sincronizar_email_professor` | `after update of email on auth.users`: quando o e-mail muda (confirmação de troca concluída), atualiza `public.professor.email`. |

### 4.4 View de saldo

```sql
create view public.saldo_aluno with (security_invoker = true) as
select a.id as aluno_id,
       a.professor_id,
       coalesce(sum(l.creditos), 0)::numeric(10,2) as saldo
from public.aluno a
left join public.lancamento l on l.aluno_id = a.id
group by a.id, a.professor_id;
```

`security_invoker = true` é obrigatório: faz a view respeitar o RLS de quem consulta.

### 4.5 Arquivos (Storage)

- Bucket `comprovantes`, **privado**, limite de 5 MB, tipos `image/jpeg`, `image/png`, `image/webp`, `image/heic`, `application/pdf`.
- Políticas em `storage.objects` para `authenticated`: `insert` e `select` só quando `bucket_id = 'comprovantes'` e `(storage.foldername(name))[1] = (select auth.uid())::text`. Sem `update` nem `delete`.

---

## 5. ⚙️ Funções do banco (contrato das regras de negócio)

Implementadas na Etapa 3 (exceto `usuario_disponivel`, na Etapa 2). Este é o **contrato**: nome, parâmetros, retorno e comportamento. O Sonnet escreve o SQL e prova cada regra com testes.

### 5.1 Regras comuns a todas as funções

- Linguagem `plpgsql`, `security definer`, `set search_path = ''`, todos os nomes qualificados (`public.aula`, `private.hoje()`).
- Primeira linha útil: `v_prof := auth.uid();` e, se for nulo, erro "Sessão expirada. Entre de novo."
- Todo registro lido por id é buscado **com** `professor_id = v_prof`. Não achou: erro "<Coisa> não encontrada." (ex.: "Aula não encontrada.").
- Toda linha inserida recebe `professor_id = v_prof` explicitamente.
- Erros com `raise exception '<mensagem em português, pronta para o usuário>'`. O front mostra a mensagem como veio.
- Permissões: `revoke execute on function ... from public, anon;` e `grant execute on function ... to authenticated;` (exceto `usuario_disponivel`, que também é para `anon`).
- Auxiliares internos ficam no schema `private` (não exposto pela API): `private.hoje()` devolve `(now() at time zone 'America/Sao_Paulo')::date`, e `private.acertar_lancamentos_aula(p_aula_id uuid)` (abaixo). `revoke all on schema private from public, anon, authenticated;`.
- "Data da aula" sempre é `(aula.data_hora at time zone 'America/Sao_Paulo')::date`.
- Descrições geradas: "Aula de DD/MM", "Falta cobrada de DD/MM", "Estorno: <descrição original>".

### 5.2 Auxiliar central: `private.acertar_lancamentos_aula(p_aula_id uuid) returns void`

Garante que os lançamentos de uma aula batam com o status dela, **sem apagar nada** (regras 3, 5 e 7). É chamado por toda função que cria ou muda uma aula.

1. Calcula o **devido**:
   - `realizada` → `-aula.creditos`;
   - `falta_aluno` → `-aula.creditos` se `coalesce(aula.cobrar_falta, aluno.cobrar_falta)` for verdadeiro, senão `0`;
   - qualquer outro status → `0`.
2. Calcula o **atual** = soma dos `creditos` de todos os lançamentos com `aula_id = p_aula_id` (inclusive estornos).
3. Se `atual = devido`, não faz nada.
4. Senão:
   - para cada lançamento `tipo = 'aula'` dessa aula **ainda não estornado**, insere um estorno: `tipo = 'estorno'`, `creditos = -creditos do original`, `estorno_de_id = original.id`, `aula_id`, `data = private.hoje()`, `valor_nominal = original.valor_nominal`, `descricao = 'Estorno: ' || original.descricao`;
   - se `devido <> 0`, insere um lançamento `tipo = 'aula'`, `creditos = devido`, `data` = data da aula, `valor_nominal = aluno.valor_aula`, descrição "Aula de DD/MM" (realizada) ou "Falta cobrada de DD/MM" (falta).

### 5.3 Funções expostas (RPC)

| Função | Retorno | Comportamento e validações |
|---|---|---|
| `usuario_disponivel(p_usuario text)` | `boolean` | Normaliza (minúsculas, sem espaços nas pontas). Falso se não casar com `^[a-z0-9]{3,30}$` ou se já existir. Liberada para `anon`. |
| `gerar_aulas_agendadas(p_ate date)` | `integer` (quantas criou) | Erro se `p_ate < hoje`; limita `p_ate` a hoje + 56 dias. Para cada horário do professor com aluno **ativo** e vigente (`vigente_ate` nulo ou ≥ hoje), percorre os dias de `greatest(vigente_de, hoje)` até `least(p_ate, vigente_ate)` cujo dia da semana é `dia_semana` (0 = domingo). Para cada um: `ocorrencia_em = (dia + hora_inicio) at time zone 'America/Sao_Paulo'`; **pula** se `ocorrencia_em < horario.criado_em`; insere aula `agendada` com `data_hora = ocorrencia_em`, `duracao_min`, `creditos` e `horario_id` do horário, usando `on conflict on constraint aula_horario_ocorrencia_unica do nothing`. Pode ser chamada várias vezes sem duplicar (regra 12). |
| `criar_horarios(p_aluno_id uuid, p_dias smallint[], p_hora_inicio time, p_duracao_min smallint, p_creditos numeric, p_vigente_de date, p_vigente_ate date default null)` | `setof public.horario` | Aluno do professor e **ativo**; `p_dias` não vazio, valores de 0 a 6 sem repetição; duração > 0; créditos > 0; `p_vigente_ate` nulo ou ≥ `p_vigente_de`. Cria um horário por dia e, no fim, chama `gerar_aulas_agendadas(hoje + 28)`. |
| `alterar_horario(p_horario_id uuid, p_dia_semana smallint, p_hora_inicio time, p_duracao_min smallint, p_creditos numeric)` | `integer` (aulas ajustadas) | Horário do professor e não encerrado (`vigente_ate` nulo ou ≥ hoje). Atualiza o horário. Para cada aula dele com `status = 'agendada'` e `data_hora >= now()`: nova data = data local de `ocorrencia_em` + (`p_dia_semana` − dia antigo) dias; novo instante = (nova data + `p_hora_inicio`) no fuso de São Paulo; se o novo instante for **antes de agora**, mantém a aula como está; senão atualiza `data_hora`, `ocorrencia_em`, `duracao_min`, `creditos` e `atualizado_em`. Depois chama `gerar_aulas_agendadas(hoje + 28)`. Nunca toca em aula realizada, cancelada, com falta ou remarcada (regra 14). |
| `encerrar_horario(p_horario_id uuid, p_ultima_data date)` | `integer` (aulas canceladas) | Horário do professor; erro "A última aula não pode ser antes do início do horário." se `p_ultima_data < vigente_de`. Grava `vigente_ate = p_ultima_data`. Aulas `agendada` desse horário com data **depois** de `p_ultima_data` viram `cancelada`, `motivo = 'Professor: horário fixo encerrado'`, `atualizado_em = now()` (regra 15). Nada é apagado. |
| `criar_aula(p_aluno_id uuid, p_data_hora timestamptz, p_duracao_min integer, p_creditos numeric, p_status public.status_aula default 'agendada', p_conteudo text default null, p_motivo text default null, p_cobrar_falta boolean default null)` | `public.aula` | Aula avulsa (sem horário). Aluno do professor e ativo; créditos > 0; `p_status` só `agendada`, `realizada` ou `falta_aluno`. Para `realizada` ou `falta_aluno`, a data da aula não pode ser **depois de hoje** ("Uma aula de um dia futuro não pode ser registrada."). Insere e chama `private.acertar_lancamentos_aula` (regra 17: o lançamento usa a data da aula). |
| `registrar_aula(p_aula_id uuid, p_status public.status_aula, p_conteudo text default null, p_creditos numeric default null, p_motivo text default null, p_cobrar_falta boolean default null)` | `public.aula` | Muda o status de uma aula existente (registrar realizada, falta, cancelamento, e também corrigir um registro antigo). `p_status` só `realizada`, `falta_aluno` ou `cancelada`. Erro se a aula estiver `remarcada` ("Esta aula foi remarcada. Altere a nova aula."). Erro "Uma aula de um dia futuro não pode ser registrada." se `p_status` for `realizada` ou `falta_aluno` e a data da aula for **depois de hoje** (aula de hoje pode ser registrada a qualquer hora). Atualiza `status`, `conteudo` (se informado), `creditos` (se informado, > 0), `motivo` (se informado), `cobrar_falta` (o valor recebido, mesmo nulo, quando `p_status = 'falta_aluno'`) e `atualizado_em = now()`. Depois chama `private.acertar_lancamentos_aula`. Isso cobre as regras 3, 5 e 7. |
| `remarcar_aula(p_aula_id uuid, p_nova_data_hora timestamptz, p_motivo text default null)` | `public.aula` (a **nova**) | A aula precisa estar `agendada`. Cria uma aula nova `agendada` com o mesmo aluno, `duracao_min`, `creditos` e `disciplina`, sem `horario_id` nem `ocorrencia_em`. A original vira `remarcada`, com `remarcada_para_id` apontando a nova, `motivo` e `atualizado_em` (regra 8). A original mantém `horario_id` e `ocorrencia_em`, para a geração não recriá-la. |
| `registrar_pagamento(p_aluno_id uuid, p_valor_pago numeric, p_creditos numeric, p_data date, p_descricao text default null, p_comprovante_path text default null)` | `public.lancamento` | Aluno do professor (pode estar inativo). Valor > 0, créditos > 0, data não pode ser no futuro. Se houver comprovante, o caminho precisa começar com `<professor_id>/`. Insere `tipo = 'pagamento'`, `valor_nominal = aluno.valor_aula` (foto do valor no dia), descrição padrão "Pagamento" (regra 2). |
| `registrar_ajuste(p_aluno_id uuid, p_creditos numeric, p_data date, p_descricao text)` | `public.lancamento` | Créditos ≠ 0; descrição obrigatória ("Informe o motivo do ajuste."). Insere `tipo = 'ajuste'`. |
| `estornar_lancamento(p_lancamento_id uuid, p_descricao text default null)` | `public.lancamento` (o estorno) | Só `pagamento` ou `ajuste` ("Lançamentos de aula se corrigem pela própria aula."); erro "Este lançamento já foi estornado." se já houver estorno. Insere `tipo = 'estorno'`, `creditos = -original`, `estorno_de_id`, `data = hoje`, `valor_nominal = original.valor_nominal`, descrição informada ou "Estorno: <descrição original>". |
| `relatorio_diferenca(p_inicio date, p_fim date)` | `table (aluno_id uuid, aluno_nome text, pagamentos integer, creditos numeric, valor_recebido numeric, valor_esperado numeric, diferenca numeric)` | Pode ser `language sql stable security invoker` (lê com o RLS de quem chama); `pagamentos` precisa de `count(*)::integer`. Considera lançamentos `pagamento` com `data` entre as datas (inclusive) e **sem estorno**. `valor_esperado = Σ (creditos × valor_nominal)`; `diferenca = valor_recebido − valor_esperado` (regra 10). Ordena por nome do aluno. |
| `receita_mensal(p_inicio date, p_fim date)` | `table (mes date, valor_recebido numeric, valor_esperado numeric, diferenca numeric)` | Mesmos filtros, agrupado por `date_trunc('month', data)::date` (regra 11). Ordena por mês. |

> **Caso raro conhecido:** numa semana em que a aula da série foi cancelada ou remarcada, mudar o dia do horário fixo pode gerar a aula no novo dia daquela semana. Tratar quando houver a tela de horários (Etapa 9) ou se aparecer no uso.

---

## 6. ✅ Verificações e entrega (todas as etapas)

### 6.1 Comandos que precisam passar antes do PR

A partir da etapa em que existirem:

```bash
supabase start            # banco local no ar
supabase db reset         # aplica todas as migrations do zero (precisa passar sem erro)
supabase test db          # testes pgTAP
cd app && npm run lint && npm run typecheck && npm test && npm run build
```

**Conferência visual** (obrigatória quando a etapa cria tela ou mexe em componente visual). Abra o app no navegador, com `supabase functions serve` rodando e a demonstração carregada, e confira cada tela e janela tocada nestes tamanhos de janela:

| Tamanho | Representa | O que conferir |
|---|---|---|
| **1366×768** | notebook comum (medida principal) | tudo cabe; janelas longas deixam os botões de ação visíveis |
| **1920×1080** (área útil ~1920×950) | monitor Full HD | nada esticado a ponto de atrapalhar a leitura |
| **1024×768** | tela pequena, abaixo do ponto de quebra de 1100px | menu no topo, colunas empilhadas |
| **375×812** | celular | a página não passa da largura da tela (tabelas podem rolar dentro da própria caixa); o layout próprio de celular ainda não existe |
| 1440×900 | tamanho dos desenhos | só para comparar com `docs/referencia/telas/` |

Anexe ao PR uma captura por tamanho de cada tela tocada (a de 1440×900 é opcional) e descreva o que ajustou.

Depois das verificações, deixe o banco com os dados de demonstração para testar na mão: `cd app && npm run db:reset` (recria o banco e roda o seed). Para abrir o app no navegador do Claude, deixe `supabase functions serve` rodando (sem ele o login falha) e use a configuração `kanima-app` de `.claude/launch.json`.

Se a etapa mexeu no banco, rode `supabase gen types typescript --local > app/src/types/database.ts` e commite o resultado.

### 6.2 Modelo de descrição do PR

```markdown
## Etapa N: <nome>

### O que foi feito
- ...

### Como testar
1. ...

### Verificações
- [ ] supabase db reset
- [ ] supabase test db (N testes)
- [ ] npm run lint / typecheck / test / build
- [ ] conferência visual em 1366×768, 1920×1080, 1024×768 e 375×812 (capturas anexadas), se a etapa mexeu em tela

### Desvios do plano e dúvidas
- (nenhum) ou a lista, com o motivo

### Fora do escopo (fica para a etapa X)
- ...
```

Título do PR: `<gitmoji> Etapa N: <nome>`. Termine a descrição com a linha de atribuição do Claude Code.

---

## 7. 🛠️ As etapas

### Etapa 0 · Preparar a máquina (feita pelo **Rodrigo**, não pelo Sonnet)

**Objetivo:** ter Docker, Node e a CLI do Supabase funcionando. Hoje a máquina não tem nenhum dos três.

1. **Docker Desktop:** `brew install --cask docker`. Abra o app Docker uma vez, aceite os termos e espere o ícone ficar "running".
2. **Node.js 24 LTS:** `brew install node@24` e siga a instrução que o Homebrew mostrar para colocá-lo no PATH. Se o pacote `node@24` não existir, use `brew install node`. Confira com `node -v` (precisa ser 22 ou mais) e `npm -v`.
3. **CLI do Supabase:** `brew install supabase/tap/supabase`. Confira com `supabase --version`.
4. Teste o Docker: `docker run --rm hello-world` precisa imprimir "Hello from Docker!".

**Critério de aceite:** os quatro comandos de conferência funcionam. Marque a etapa como ✅ na tabela.

---

### Etapa 1 · Esqueleto do projeto

**Branch:** `rodrigo/etapa-01-esqueleto` · **Commit principal:** `🔧 chore: ...`

**Ler antes:** seção 3 deste plano; `docs/design.md` (só para saber o que vem).

**Tarefas**

1. Na raiz, rode `supabase init` (cria `supabase/`). Não crie projeto na nuvem.
2. Ajuste `supabase/config.toml` para o desenvolvimento local:
   - `site_url = "http://localhost:5173"` e as URLs de redirecionamento liberando `http://localhost:5173/**`;
   - confirmação de e-mail **ligada** no cadastro;
   - senha mínima de **8** caracteres;
   - confirmação dupla na troca de e-mail ligada;
   - use as chaves que existirem na versão instalada da CLI (confira os nomes no próprio `config.toml` gerado).
3. Crie o app: `npm create vite@latest app -- --template react-ts`. Dentro de `app/`, instale as bibliotecas da seção 3.2 (exceto Playwright).
4. Configure TypeScript `strict` (e `noUncheckedIndexedAccess`), Prettier, ESLint e os scripts no `app/package.json`: `dev`, `build`, `preview`, `lint`, `typecheck` (`tsc -b --noEmit` ou equivalente que funcione com o template), `test` (`vitest run`), `test:watch`, `format`.
5. Configure o Vitest com `jsdom` e Testing Library (arquivo de setup com `@testing-library/jest-dom`).
6. Crie `app/.env.example` com `VITE_SUPABASE_URL=` e `VITE_SUPABASE_ANON_KEY=` (sem valores) e garanta no `.gitignore` da raiz: `node_modules/`, `dist/`, `.env`, `.env.*` (exceto `.env.example`), `supabase/.temp/`, `supabase/.branches/`, `playwright-report/`, `test-results/`.
7. Troque a página inicial do template por uma tela simples "Kanima" (apague o conteúdo de exemplo do Vite) e um teste de exemplo que passe.
8. Crie a CI em `.github/workflows/ci.yml`, rodando em todo PR: Node 24, `npm ci` em `app/`, `lint`, `typecheck`, `test`, `build`.
9. Acrescente ao `README.md` da raiz uma seção "Como rodar localmente" (pré-requisitos da Etapa 0, `supabase start`, copiar `.env.example` para `.env.local` com os valores do `supabase status`, `npm install`, `npm run dev`).

**Testes obrigatórios:** o teste de exemplo do Vitest.

**Critérios de aceite**
- [ ] `supabase start` sobe sem erro e `supabase status` mostra a URL da API e a chave pública.
- [ ] `npm run dev` abre a tela "Kanima" em `http://localhost:5173`.
- [ ] `lint`, `typecheck`, `test` e `build` passam, localmente e na CI.
- [ ] Nenhum segredo commitado.

**Pontos de revisão (Opus):** TypeScript estrito de verdade; `.gitignore` cobre `.env*`; CI roda no PR; nenhuma dependência fora da lista.

**Fora do escopo:** banco, telas, componentes.

---

### Etapa 2 · Banco: tabelas, segurança e testes

**Branch:** `rodrigo/etapa-02-banco` · **Commit principal:** `🗃️ db: ...`

**Ler antes:** `docs/banco.md` inteiro; seções 4 e 5.1 deste plano.

**Tarefas**

1. Migrations em `supabase/migrations/` (crie com `supabase migration new <nome>`), nesta ordem lógica:
   1. tipos e tabelas da seção 4.1, com os índices;
   2. RLS e permissões da seção 4.2;
   3. gatilhos da seção 4.3;
   4. view `saldo_aluno` da seção 4.4;
   5. bucket e políticas de Storage da seção 4.5;
   6. schema `private` com `private.hoje()`, e a função `public.usuario_disponivel` (seção 5.3).
2. Auxiliares de teste **só locais** em `supabase/seed.sql` (nunca em migration): habilite `pgtap` (`create extension if not exists pgtap with schema extensions;`) e crie o schema `tests` com:
   - `tests.criar_professor(p_usuario text) returns uuid`: insere em `auth.users` (id novo, e-mail `<usuario>@teste.local`, `raw_user_meta_data` com `nome` e `usuario`, `aud` e `role` `authenticated`), o que dispara o gatilho, e devolve o id;
   - `tests.entrar_como(p_id uuid)`: `set local role authenticated` e `request.jwt.claims` com `sub` e `role`;
   - `tests.sair()`: volta para o papel `postgres` e limpa as claims.
3. Testes pgTAP em `supabase/tests/` (cada arquivo com `begin; ... select * from finish(); rollback;`).
4. Gere os tipos: `supabase gen types typescript --local > app/src/types/database.ts`.
5. Estenda a CI com um job de banco: instalar a CLI do Supabase, subir o banco, garantir que migrations e `seed.sql` foram aplicados (por exemplo, `supabase db start` seguido de `supabase db reset`) e rodar `supabase test db`.

**Testes obrigatórios (pgTAP)**
- Estrutura: as seis tabelas, os dois enums e a view existem; RLS ligado nas seis tabelas.
- Cadastro: inserir em `auth.users` cria o professor com `usuario` em minúsculas; usuário inválido (`"Davi!"`, `"ab"`) ou repetido faz o insert falhar.
- Isolamento: o professor A não vê alunos, responsáveis, aulas, lançamentos nem saldos do B; não consegue gravar aluno com `responsavel_id` do B (a chave composta recusa); não consegue ler a linha `professor` do B.
- Escrita bloqueada: `insert` direto em `aula`, `horario` e `lancamento` como `authenticated` gera erro de RLS. `delete` em aluno e responsável e `update` em linhas de outro professor **não geram erro** (o RLS apenas não encontra linhas): o teste confere que a linha continua lá, inalterada.
- Professor: consegue mudar `nome` e `celular` da própria linha, mas não `email` nem `id`.
- Imutabilidade: `update` e `delete` em `lancamento` falham **até como `postgres`** (insira um lançamento de teste como `postgres` para isso).
- Restrições: pagamento sem `valor_pago` falha; estorno sem `estorno_de_id` falha; dois estornos do mesmo lançamento falham; `creditos = 0` falha.
- `saldo_aluno`: soma correta com lançamentos positivos, negativos e decimais (ex.: +3, −1, −0,5 → 1,5); aluno sem lançamentos tem saldo 0.
- `usuario_disponivel`: falso para usuário existente (em maiúsculas também), falso para formato inválido, verdadeiro para livre; chamável como `anon`.
- Trigger de e-mail: atualizar `auth.users.email` atualiza `professor.email`.

**Critérios de aceite**
- [ ] `supabase db reset` aplica tudo do zero sem erro.
- [ ] Todos os testes acima passam em `supabase test db`, localmente e na CI.
- [ ] O SQL bate com as seções 4 e 5.1 (nomes, tipos, restrições, padrões).
- [ ] `app/src/types/database.ts` gerado e commitado.

**Pontos de revisão (Opus):** nenhuma coluna a mais ou a menos que `docs/banco.md`; `security definer` sempre com `search_path = ''`; nenhuma política de `insert/update/delete` em `aula`, `horario` e `lancamento`; view com `security_invoker`; auxiliares de teste fora das migrations.

**Fora do escopo:** funções de regra de negócio (Etapa 3).

---

### Etapa 3 · Banco: funções das regras de negócio

**Branch:** `rodrigo/etapa-03-funcoes` · **Commit principal:** `🗃️ db: ...`

**Ler antes:** `docs/banco.md` (regras 1 a 19); seção 5 inteira deste plano.

**Tarefas**

1. Uma migration por grupo: horários e geração (`gerar_aulas_agendadas`, `criar_horarios`, `alterar_horario`, `encerrar_horario`); aulas (`private.acertar_lancamentos_aula`, `criar_aula`, `registrar_aula`, `remarcar_aula`); dinheiro (`registrar_pagamento`, `registrar_ajuste`, `estornar_lancamento`); relatórios (`relatorio_diferenca`, `receita_mensal`).
2. Siga o contrato da seção 5 à risca: nomes, ordem e tipos dos parâmetros, retornos, mensagens de erro.
3. Regere os tipos do front.

**Testes obrigatórios (pgTAP)**, um arquivo por grupo, sempre logado como professor de teste:

*Geração e horários*
- Horário de terça às 15h gera aulas às 18:00 UTC (15:00 em São Paulo) só em terças, até a data pedida.
- Chamar `gerar_aulas_agendadas` duas vezes não duplica.
- Não gera para aluno inativo, nem depois de `vigente_ate`, nem antes de `vigente_de`.
- Não gera ocorrência anterior ao `criado_em` do horário.
- `criar_horarios` com `{2,4}` cria dois horários e as aulas das próximas 4 semanas; recusa dia 7, lista vazia e aluno de outro professor.
- `alterar_horario` de terça 15h para quinta 16h move as aulas agendadas futuras, mantém a aula realizada e a já passada, e não duplica na próxima geração.
- `encerrar_horario` cancela as agendadas depois da data com o motivo "Professor: horário fixo encerrado" e não apaga nenhuma aula.

*Aulas e lançamentos*
- `registrar_aula` realizada cria um lançamento de −1 com a **data da aula** e `valor_nominal` igual ao `valor_aula` do aluno; o saldo cai 1.
- Realizada com 0,5 crédito: lançamento de −0,5.
- Realizada → cancelada: cria estorno de +1 apontando o original; saldo volta; nada apagado (regra 5).
- Cancelada → realizada: cria novo −1.
- Realizada, depois corrigida para 2 créditos: estorno do −1 e novo −2.
- Falta com `aluno.cobrar_falta = true` e aula sem preferência: −1. Com `p_cobrar_falta = false`: nenhum lançamento. Com aluno `false` e `p_cobrar_falta = true`: −1 (regra 7).
- Registrar como realizada uma aula de amanhã: erro; uma aula de hoje mais tarde: permitido. Mexer em aula remarcada: erro.
- `remarcar_aula`: original vira `remarcada` com `remarcada_para_id`; a nova é `agendada` sem horário; nenhum lançamento; a geração não recria a original.
- `criar_aula` realizada no passado: cria a aula e o lançamento na data da aula (regra 17); em dia futuro: erro; `agendada` no passado: permitido (vira "sem registro").

*Dinheiro*
- `registrar_pagamento` de R$ 280 por 3 créditos com aula a R$ 100: lançamento +3, `valor_pago` 280, `valor_nominal` 100.
- Data futura, valor 0, créditos 0 e comprovante com caminho de outro professor: erro.
- `registrar_ajuste` sem descrição: erro; com −0,5: saldo cai 0,5.
- `estornar_lancamento` de pagamento: cria −3; estornar de novo: erro; estornar lançamento de aula: erro.

*Relatórios*
- O exemplo da regra 10: R$ 280 por 3 créditos a R$ 100 → diferença −20; R$ 320 → +20.
- Pagamento estornado não entra; pagamento fora do período não entra.
- `receita_mensal` agrupa por mês certo, inclusive em virada de mês no fuso de São Paulo.

*Segurança*
- Toda função chamada com id de registro de outro professor dá "não encontrado".
- `anon` não consegue executar nenhuma função (exceto `usuario_disponivel`).

**Critérios de aceite**
- [ ] Todos os testes acima passam, localmente e na CI.
- [ ] Nenhuma função faz `update` ou `delete` em `lancamento`.
- [ ] Mensagens de erro em português, prontas para o usuário.

**Pontos de revisão (Opus):** conferir à mão `private.acertar_lancamentos_aula` (é o coração do saldo); fuso de São Paulo em todas as contas de data; `on conflict` usando a restrição nomeada; nenhuma função acessível a `anon` por engano.

**Fora do escopo:** telas.

---

### Etapa 4 · Login por usuário e dados de demonstração

**Branch:** `rodrigo/etapa-04-login-seed` · **Commit principal:** `✨ feat: ...`

**Ler antes:** decisão "Login por nome de usuário" em `docs/decisoes.md`; regra 13 do `docs/banco.md` (seção "Login"); seção 3.1 deste plano.

**Tarefas**

1. Edge Function `supabase/functions/login/index.ts` (com `verify_jwt = false` no `config.toml`):
   - recebe `POST { identificador, senha }` e responde a `OPTIONS` com os cabeçalhos de CORS;
   - se o identificador tem `@`, usa como e-mail (minúsculas); senão, busca o e-mail do professor pelo `usuario` (minúsculas) com o cliente de serviço;
   - não achou: responde `401 { "erro": "credenciais" }`;
   - achou: faz `signInWithPassword` com um cliente comum (chave pública);
   - sucesso: `200 { "access_token", "refresh_token" }`. **Nunca** devolva o e-mail nem dados do usuário;
   - e-mail não confirmado: `403 { "erro": "email_nao_confirmado" }`; limite de tentativas (429): `429 { "erro": "muitas_tentativas" }`; qualquer outro erro de login: `401 { "erro": "credenciais" }`.
   - Use os nomes de variáveis de ambiente que a versão instalada do Supabase fornece às funções (confira na documentação da CLI instalada).
2. Edge Function `supabase/functions/reenviar-confirmacao/index.ts` (`verify_jwt = false`): recebe `{ identificador }`, resolve o e-mail como acima e, se existir, chama o reenvio do e-mail de confirmação de cadastro. **Sempre** responde `200 { "ok": true }`, exista ou não a conta.
3. Script `app/scripts/seed-demo.ts` (rodar com `npx tsx scripts/seed-demo.ts`, comando `npm run seed:demo`):
   - recusa rodar se a URL do Supabase não for `localhost` ou `127.0.0.1`;
   - cria (pela API de administração, com a chave de serviço lida de variável de ambiente local) o usuário confirmado `davi@exemplo.com`, senha `demo1234`, `nome` "Davi", `usuario` "davi";
   - **entra como esse usuário** e cria todo o resto pela API normal e pelas funções da Etapa 3 (assim o seed também testa as funções);
   - dados (datas **relativas a hoje**, para a demonstração nunca envelhecer):

| Aluno | Responsável (celular) | Valor | Falta cobra | Nascimento | Horários (início hoje) | Histórico | Saldo final |
|---|---|---|---|---|---|---|---|
| Ana | Marina Souza ((11) 91234-5678, Pix, dia 5) | 100 | não | hoje, 9 anos atrás | ter e qui 15:00, 60 min | pagamento de 6 créditos por R$ 580 há 29 dias; 3 aulas realizadas nas últimas semanas | **3** |
| Bruno | Carlos Lima ((11) 98888-1122, transferência, dia 10) | 100 | sim | — | ter 16:00, 60 min | pagamento de 3 por R$ 300; aulas de 1, 1 e 0,5 crédito realizadas | **0,5** |
| Clara | Marina Souza (a mesma da Ana) | 100 | sim | — | qui 17:00, 60 min | pagamento de 5 por R$ 500; 1 aula realizada | **4** |
| Lia | Paulo Dias ((11) 96666-5566, dinheiro, dia 15) | 90 | não | — | seg e sex 14:00, 60 min | pagamento de 2 por R$ 180; 3 aulas realizadas; **1 aula agendada ontem às 14:00, sem registro** | **−1** |
| Pedro | Júlia Ramos ((11) 97777-3344, Pix) | 60 | sim | daqui a 4 dias, 7 anos atrás | qua 16:00, 30 min, 0,5 crédito | pagamento de 3 por R$ 180; 2 aulas de 0,5 realizadas | **2** |

   - use `criar_aula` com datas passadas para o histórico; textos de conteúdo no formato das "aulas 1 a 11" de `docs/banco.md` (ex.: dinossauros com vocabulário em inglês);
   - no fim, imprime os saldos lidos da view `saldo_aluno` e falha se algum não bater com a tabela.
4. Documente no `README.md`: como rodar as funções localmente, o `seed:demo` e onde ver os e-mails locais (o Supabase local abre uma caixa de e-mails de teste; a porta aparece no `supabase status`).

**Testes obrigatórios**
- Teste de integração em `app/src/integracao/login.test.ts`, num comando separado `npm run test:integracao` (precisa do Supabase local no ar e do seed). Exclua a pasta `integracao` do `npm test` padrão, para a CI não depender do banco: entra com `davi`/`demo1234` e com `DAVI`; entra com `davi@exemplo.com`; senha errada e usuário inexistente devolvem exatamente o mesmo corpo `{ erro: "credenciais" }`; a resposta de sucesso não contém `email`.
- O próprio `seed:demo` conferindo os saldos.

**Critérios de aceite**
- [ ] `supabase db reset && npm run seed:demo` funciona do zero e imprime os 5 saldos certos.
- [ ] `npm run test:integracao` passa.
- [ ] Nenhuma resposta das funções revela se um usuário existe.

**Pontos de revisão (Opus):** chave de serviço só no script local e nas funções, nunca no front; script trava fora de `localhost`; respostas idênticas para usuário inexistente e senha errada.

---

### Etapa 5 · Base do front: componentes, layout e rotas

**Branch:** `rodrigo/etapa-05-base-front` · **Commit principal:** `✨ feat: ...`

**Ler antes:** `docs/design.md` inteiro; `docs/referencia/README.md`; `docs/referencia/design-system/*`; `docs/referencia/telas/Agenda.dc.html` (para o menu lateral).

**Tarefas**

1. **Estilos:** copie `docs/referencia/design-system/tokens.css` para `app/src/styles/tokens.css` **sem** a linha `--rose`, e `componentes.css` para `app/src/styles/componentes.css` sem mudanças. Crie `base.css` (margem zero no `body`, `font: var(--text-body)`, `color: var(--ink)`, `background: var(--bg)`, `box-sizing: border-box` geral, foco visível padrão em `--accent-ink`).
2. **Componentes** em `app/src/ui/`, em TSX, com as mesmas classes e props de `componentes.js`/`componentes.d.ts`, tipados de verdade (sem `any`): `Button`, `Field` (`input`, `select`, `textarea`; também deve funcionar com React Hook Form via `forwardRef`/`register`), `Check`, `Badge`, `SaldoBadge`, `Notice`, `Card`, `Table`, `Modal`, `Toast`, `AulaChip`, `NavItem`, `ActionRow`, `Progress`, `Steps`, `SaldoBox`. Ajustes obrigatórios:
   - `Modal`: use o elemento nativo `<dialog>` com `showModal()` (foco preso, Esc fecha, foco volta ao botão que abriu), fundo com `::backdrop` em `--scrim`, título ligado por `aria-labelledby`;
   - `NavItem`: é um link de rota (`NavLink` do React Router), não um `<a>` sem `href`;
   - `Toast`: sistema global (`useToast()`), some sozinho após 4 segundos, `role="status"`;
   - `SaldoBadge` e `SaldoBox` recebem o saldo e o limite já calculados pelo banco.
3. **Utilitários com testes** em `app/src/lib/`:
   - `numeros.ts`: `formatarCreditos(1.5) → "1,5"`, `formatarReais(1080) → "R$ 1.080,00"`, `lerDecimal("0,5") → 0.5` (aceita vírgula e ponto, recusa texto inválido), `somarCreditos(a, b)` em centésimos inteiros;
   - `datas.ts`: tudo no fuso `America/Sao_Paulo`: `hojeSP()`, `inicioDaSemana(data)` (segunda), `formatarDiaCurto → "Ter, 01/12"`, `formatarDataHora`, `diasEntre`, `proximoAniversario(dataNascimento, hoje)` (com 29/02 indo para 28/02 em ano não bissexto);
   - `cores.ts`: `corDoAluno(id) → 1..10` (regra da seção 3.1);
   - `erros.ts`: extrai a mensagem de erro do Supabase (RPC e Edge Function) para mostrar ao usuário, com fallback "Algo deu errado. Tente de novo.".
4. **Supabase e dados:** `lib/supabase.ts` (cliente com `flowType: 'pkce'`, `persistSession`, `detectSessionInUrl`, tipado com `Database`), `lib/queryClient.ts`.
5. **Sessão:** `auth/SessaoProvider` (escuta `onAuthStateChange`, carrega a linha `professor` e expõe `carregando` até a sessão inicial estar resolvida, **inclusive a troca do código que vem nos links de e-mail**), `auth/RotaProtegida` (espera `carregando` terminar; sem sessão vai para `/entrar`) e `auth/RotaPublica` (com sessão vai para `/agenda`).
6. **Layout:** `AppLayout` igual ao desenho (menu lateral de 210px com "Kanima", os itens Agenda, Notificações, Alunos, Pagamentos, Relatórios, Horários fixos, e no rodapé nome, @usuário, "Meu perfil" e "Sair"); abaixo de 1100px o menu vira faixa no topo. `AuthLayout` com o cartão central do login.
7. **Rotas** (páginas ainda vazias, só com o título): públicas `/entrar`, `/criar-conta`, `/confirme-seu-email`, `/recuperar-senha`; `/redefinir-senha` usa o `AuthLayout` mas **exige sessão** (a sessão criada pelo link de recuperação) e **não** usa a `RotaPublica` (senão seria mandada para a agenda); protegidas `/agenda` (também `/`), `/notificacoes`, `/alunos`, `/alunos/:id`, `/pagamentos`, `/relatorios`, `/horarios`, `/perfil`, e uma página 404.
8. Uma página interna de vitrine `/_componentes`, **só no modo de desenvolvimento**, mostrando todos os componentes e estados, para revisão visual.

**Testes obrigatórios (Vitest)**
- Todos os utilitários de `lib/` com casos de borda (vírgula, negativos, decimais, virada de ano, fuso).
- `SaldoBadge`: tom `ok`, `warn` e `danger` conforme saldo e limite, e o texto acessível ("Saldo negativo: −1 crédito(s)").
- `Modal`: abre, fecha com Esc e com "Voltar", devolve o foco.
- Rota protegida redireciona sem sessão.

**Critérios de aceite**
- [ ] `/_componentes` mostra todos os componentes iguais às referências.
- [ ] Menu lateral idêntico ao desenho, com item ativo e contador (contador ainda fixo em 0, preenchido na Etapa 11).
- [ ] Sem `any` nos componentes; sem cores escritas à mão (tudo por token).

**Pontos de revisão (Opus):** fidelidade visual aos tokens; acessibilidade do `Modal`; `formatarReais` e `lerDecimal` corretos; fuso nas datas.

---

### Etapa 6 · Telas de acesso

**Branch:** `rodrigo/etapa-06-acesso` · **Commit principal:** `✨ feat: ...`

**Ler antes:** `docs/referencia/telas/Login.dc.html`, `Cadastro.dc.html`, `Recuperar.dc.html`; no protótipo `prototipo/index.html`, as funções `authLogin`, `entrar`, `authCadastro`, `criarConta`, `authConfirmar`, `authEsqueci`, `authReset`; decisão "Telas do MVP" em `docs/decisoes.md`.

**Tarefas**

1. **Entrar** (`/entrar`): campos "Usuário ou e-mail" e "Senha" (com botão mostrar/ocultar); chama a função `login`; com sucesso, `supabase.auth.setSession(...)` e vai para `/agenda`. Mensagens: `credenciais` → "Usuário ou senha incorretos."; `muitas_tentativas` → "Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo."; `email_nao_confirmado` → vai para `/confirme-seu-email` (com o identificador guardado em memória para o reenvio). Links "Esqueci minha senha" e "Criar conta".
2. **Criar conta** (`/criar-conta`): campos do desenho, em pares. Validação com Zod: nome obrigatório; usuário com regra do banco, convertido para minúsculas enquanto digita, e checagem `usuario_disponivel` (com espera de 400 ms entre teclas) mostrando "✓ Disponível" ou "Esse nome de usuário já está em uso."; e-mail válido; senha ≥ 8; confirmação igual; termos marcados. Envia `supabase.auth.signUp` com `nome`, `usuario` e `celular` nos metadados e `emailRedirectTo` para `/agenda`. Sucesso: `/confirme-seu-email`. Se o cadastro falhar no banco (por exemplo, usuário tomado por outra pessoa no mesmo instante), mostre "Não foi possível criar a conta. Confira o nome de usuário e tente de novo.".
3. **Confirme seu e-mail** (`/confirme-seu-email`): texto do protótipo, botão "Reenviar e-mail" (pelo `auth.resend` quando o e-mail é conhecido, ou pela função `reenviar-confirmacao` quando veio do login) e link "Voltar para entrar".
4. **Recuperar senha** (`/recuperar-senha`): campo e-mail; `resetPasswordForEmail` com `redirectTo` para `/redefinir-senha`; **sempre** mostra o aviso "Se existir uma conta com esse e-mail, enviamos o link agora. Confira a caixa de entrada e o spam."
5. **Redefinir senha** (`/redefinir-senha`): nova senha e confirmação (≥ 8); `updateUser({ password })`; sucesso volta para `/entrar` com o aviso "Senha alterada. Entre com a nova senha."
6. **Sair** no menu: `signOut` e volta para `/entrar`.

**Testes obrigatórios**
- Formulários: validações do cadastro (usuário inválido, senhas diferentes, termos), mensagem genérica de login para `credenciais`.
- Manual (descrever no PR): cadastro novo → e-mail na caixa local → link → entra logado; recuperação de senha completa; login com usuário e com e-mail da demo.

**Critérios de aceite**
- [ ] Fluxos acima funcionando no Supabase local.
- [ ] Nenhuma tela revela se um usuário ou e-mail existe (exceto a checagem de disponibilidade no cadastro, que é esperada).
- [ ] Visual igual às referências.

**Pontos de revisão (Opus):** tratamento de erros da função `login`; uso do PKCE e do redirecionamento; nenhum dado sensível em `localStorage` além da sessão do próprio Supabase.

---

### Etapa 7 · Alunos: lista e cadastro

**Branch:** `rodrigo/etapa-07-alunos` · **Commit principal:** `✨ feat: ...`

**Ler antes:** `docs/referencia/telas/Alunos.dc.html`; no protótipo, `renderAlunos`, `abrirAluno` e `salvarAluno`; `docs/banco.md` (Aluno e Responsável; regra 19).

**Tarefas**

1. **Lista** (`/alunos`), como no desenho: busca por nome do aluno ou do responsável; "Só com saldo para cobrar" (saldo < limite); "Mostrar inativos" (desligado por padrão); colunas Aluno (ponto na cor do aluno, nome, escola · série, selo "inativo" quando for o caso), Responsável pagador (nome e celular), Horários fixos (vigentes, ex.: "Ter 15:00 · Qui 15:00"), Valor da aula, Saldo (`SaldoBadge`). Linha clicável abre a ficha. Ordem alfabética. Estado vazio: "Você ainda não tem alunos. Clique em + Novo aluno para começar."
2. **Novo e editar aluno** (janela): os campos do protótipo, nos dois blocos:
   - Aluno: nome*, escola, série, contato do aluno, aluno desde (padrão hoje), local da aula, valor da aula*, alertar com saldo abaixo de (padrão 1), "Falta do aluno desconta crédito (padrão)", data de nascimento, objetivo, temas e interesses, restrições e cuidados, observações;
   - Responsável pagador: escolher um **existente** (lista dos responsáveis do professor), **"Novo responsável"** (nome*, celular, e-mail, forma de pagamento, dia de vencimento de 1 a 31, observações) ou **"Sem responsável (aluno adulto)"**.
   - Ao criar um responsável novo junto com o aluno, grave primeiro o responsável e depois o aluno; se o segundo falhar, mostre o erro (o responsável fica cadastrado e pode ser escolhido de novo).
3. **Desativar e reativar** aluno (feito na ficha, Etapa 8; aqui só o hook `useAtualizarAluno`).
4. Hooks em `app/src/api/`: `useAlunos` (com responsável, horários e saldo; se a junção automática da API for ambígua, use o nome da chave estrangeira na consulta; o saldo pode vir de uma consulta à parte em `saldo_aluno`, juntada por `aluno_id`), `useResponsaveis`, `useSalvarAluno`, `useSalvarResponsavel`. Após gravar, invalide as consultas afetadas.

**Testes obrigatórios**
- Filtros da lista (busca por responsável, saldo para cobrar, inativos).
- Validação do formulário (nome e valor obrigatórios, valor com vírgula, dia de vencimento 1 a 31).

**Critérios de aceite**
- [ ] Lista igual ao desenho, com os 5 alunos da demonstração e os saldos certos.
- [ ] Criar aluno com responsável novo, com responsável existente (irmãos) e sem responsável.

**Pontos de revisão (Opus):** saldo vindo da view (nunca calculado); cor do aluno pela regra fixa; nenhuma gravação em tabela proibida.

---

### Etapa 8 · Ficha do aluno, pagamentos e extrato

**Branch:** `rodrigo/etapa-08-ficha` · **Commit principal:** `✨ feat: ...`

**Ler antes:** `docs/referencia/telas/Ficha.dc.html` e `ModalPagamento.dc.html`; seção "Ficha do aluno" de `docs/design.md`; no protótipo, `renderFicha`, `abrirPagamento`, `salvarPagamento`, `abrirAjuste`, `abrirEstorno`; regras 1, 2, 9, 10 e 19.

**Tarefas**

1. **Cabeçalho**: "Voltar para Alunos", ponto de cor, nome, selo "Ativa"/"Inativa", escola · série · idade · "aluno desde dd/mm/aaaa"; botões "Editar dados" (abre a janela da Etapa 7), "Desativar aluno"/"Reativar aluno" (com confirmação) e "Registrar pagamento" (primário).
2. **Faixa de resumo** (4 cartões): `SaldoBox`; "Próxima aula" (a próxima `agendada` futura, ou "Sem aulas agendadas"); resumo do **mês atual** (aulas realizadas, quantidade de pagamentos, valor recebido e diferença para o nominal, vindos de `relatorio_diferenca` e de uma contagem de aulas); responsável pagador (nome, celular, forma de pagamento e "vence todo dia N").
3. **Abas** (o estado fica na URL: `?aba=extrato|horarios|dados|responsavel`; padrão `extrato`):
   - **Extrato de créditos:** filtros Tudo, Aulas, Pagamentos, Estornos e ajustes; botão "Ajuste manual"; tabela Data, Tipo (`Badge`: pagamento `ok`, aula `info`, estorno `warn`, ajuste `plum`), Descrição (com "Comprovante anexado" e link "Ver comprovante" quando houver; selo "estornado" quando já tiver estorno), Créditos (com sinal; positivos em `--ok`), Valor pago, **Saldo após** (vindo da view `extrato_aluno`, abaixo), botão "Estornar" só em pagamento e ajuste não estornados. Mais recentes primeiro, paginado de 20 em 20 ("Ver lançamentos anteriores"). Aviso fixo: "Lançamentos nunca são editados nem apagados. Correções geram um estorno ou ajuste."
   - **Horários fixos:** os horários do aluno (dia, horário, duração, créditos, vigência) e o botão "Gerenciar horários", que leva a `/horarios?aluno=<id>`.
   - **Dados do aluno:** todos os campos do aluno em lista de definição, com "—" nos vazios; restrições com destaque de atenção.
   - **Responsável:** dados do responsável, botão "Editar responsável" e o aviso "Este responsável também paga por: …" quando houver irmãos.
4. **View `public.extrato_aluno`** (migration nova desta etapa, `with (security_invoker = true)`): todas as colunas de `lancamento` mais `saldo_apos` = `sum(creditos) over (partition by aluno_id order by data, criado_em, id)`, `estornado` (existe estorno apontando para a linha) e `valor_esperado` (`creditos * valor_nominal` quando `tipo = 'pagamento'`, senão nulo). Teste pgTAP do `saldo_apos` com o exemplo de extrato do `docs/banco.md`. Regere os tipos.
5. **Registrar pagamento** (janela, igual ao desenho): valor pago, créditos (sugestão automática = valor ÷ valor da aula, arredondado para o 0,5 mais próximo, até o usuário editar o campo), data (padrão hoje), comprovante (arquivo opcional), descrição. Aviso ao vivo: "Esperado pelo valor nominal: R$ X (N × R$ Y). Diferença: ±R$ Z (desconto concedido / acima do nominal). O saldo de <aluno> passa de A para B." Ao salvar: se houver arquivo, envia para `comprovantes/<professor_id>/<uuid>.<ext>` e depois chama `registrar_pagamento` com o caminho.
6. **Ajuste manual** (janela): créditos (aceita negativo), data, motivo obrigatório → `registrar_ajuste`.
7. **Estornar** (janela de confirmação, texto do protótipo) → `estornar_lancamento`.
8. Depois de cada operação: toast com o resultado (ex.: "Pagamento registrado: +3 crédito(s). Saldo de Ana: 6.") e invalidação de saldo, extrato, lista de alunos e notificações.

**Testes obrigatórios**
- Sugestão de créditos (R$ 280 com aula a R$ 100 → 3; R$ 150 → 1,5; R$ 130 → 1,5).
- Cálculo do aviso de diferença no formulário.
- Filtros do extrato e a regra de exibição do botão "Estornar".

**Critérios de aceite**
- [ ] Ficha da Ana da demonstração igual ao desenho (saldo 3, extrato coerente).
- [ ] Pagamento com comprovante: o arquivo vai para o bucket certo e abre pelo "Ver comprovante".
- [ ] Estorno de pagamento atualiza o saldo e marca o original como estornado.

**Pontos de revisão (Opus):** view `extrato_aluno` com `security_invoker` e ordem estável; upload restrito à pasta do professor; nenhuma conta de saldo no front.

---

### Etapa 9 · Horários fixos

**Branch:** `rodrigo/etapa-09-horarios` · **Commit principal:** `✨ feat: ...`

**Ler antes:** `docs/referencia/telas/Horarios.dc.html`; no protótipo, `renderHorarios`, `abrirHorario`, `salvarHorario`, `abrirEncerrar`, `encerrar`, `conflitos`; regras 12 a 15.

**Tarefas**

1. Tela igual ao desenho: semana-modelo (segunda a sábado, domingo só se houver horário), filtro por aluno (lê `?aluno=`), "Mostrar encerrados", tabela com Aluno, Dia, Horário, Duração, Créditos, Vigência, Aulas futuras (contagem de aulas `agendada` futuras do horário) e botões "Editar" e "Encerrar".
2. **Novo horário** (janela): aluno (só ativos), dias da semana (vários de uma vez), hora de início, duração, créditos (sugestão = duração ÷ 60 arredondado para 0,5, mínimo 0,5, até o usuário editar), vigente desde (padrão hoje), vigente até (opcional) → `criar_horarios`.
3. **Editar horário:** dia (um só), hora, duração, créditos → `alterar_horario`. Aviso: "N aula(s) futura(s) agendada(s) serão ajustadas. Aulas realizadas, canceladas, com falta ou remarcadas não mudam."
4. **Encerrar:** última aula da série (padrão hoje) → `encerrar_horario`, com o aviso de quantas agendadas depois dessa data serão canceladas (não apagadas).
5. **Conflito:** ao escolher dia, hora e duração, avise (sem bloquear) se houver sobreposição com outro horário vigente: "Qua 16:00: conflita com Pedro (16:00–16:30)."
6. Ao abrir a tela, chame `gerar_aulas_agendadas(hoje + 28)`.

**Testes obrigatórios:** a função de sobreposição (encostado não conflita: 15:00–16:00 e 16:00–17:00); a sugestão de créditos.

**Critérios de aceite**
- [ ] Criar, editar e encerrar funcionam e a agenda (Etapa 10) reflete o resultado.
- [ ] Os horários da demonstração aparecem iguais ao desenho.

**Pontos de revisão (Opus):** nenhuma escrita direta na tabela `horario`; textos dos avisos.

---

### Etapa 10 · Agenda

**Branch:** `rodrigo/etapa-10-agenda` · **Commit principal:** `✨ feat: ...`

**Ler antes:** `docs/referencia/telas/Agenda.dc.html` e `ModalAula.dc.html`; seção "Agenda (variação C)" de `docs/design.md`; no protótipo, `render`, `renderLado`, `abrirRealizada`, `abrirFalta`, `abrirCancelar`, `abrirRemarcar` e o modal de nova aula (`$('nova').onclick`, `criarAvulsa`, `usarExistente`); regras 3 a 8, 12, 16 e 17.

**Tarefas**

1. Ao abrir, chame `gerar_aulas_agendadas(hoje + 28)` uma vez por carregamento da tela.
2. **Topo:** título, "Semana anterior", intervalo "30/11 – 05/12", "Próxima semana", "Hoje", alternador "Semana e dia | Só a semana" e "Nova aula" (primário). A semana e o dia selecionados ficam na URL (`?dia=AAAA-MM-DD`).
3. **Semana:** colunas de segunda a sábado (domingo só se houver aula), cabeçalho de cada dia é um botão que seleciona o dia; hoje com o número em `--accent`; dia selecionado com contorno. Chips `AulaChip` com hora, nome e duração, cor do aluno, status, e `pending` para aula `agendada` que já passou. Clicar num chip seleciona o dia dele.
4. **Dia selecionado** (some no modo "Só a semana"): linha do tempo por hora, da hora da primeira aula menos 1 até o fim da última; horas vazias com "Livre"; sem aulas: "Sem aulas neste dia." Cartão por aula com barra na cor do aluno, nome e "15:00 às 16:00", duração, créditos, "série" ou "avulsa", saldo (`SaldoBadge`) e o selo de status:
   - `agendada` futura: "Agendada" (`info`), botões Realizada, Falta, Remarcar, Cancelar;
   - `agendada` passada: "Sem registro" (`warn`), mesmos botões;
   - `realizada`: "Realizada" (`ok`), o conteúdo e "Alterar registro";
   - `falta_aluno`: "Falta do aluno" (`warn`), o motivo e "Alterar registro";
   - `cancelada`: "Cancelada" (`neutral`), o motivo e "Alterar registro";
   - `remarcada`: "Remarcada" (`neutral`) e "para dd/mm às hh:mm".
5. **Coluna da direita:** "Resumo do dia" (aulas, excluindo canceladas e remarcadas; créditos previstos; "Registradas X de Y") e "Ações necessárias" (as mesmas da Etapa 11, no máximo 5, com "Ver todas" levando a `/notificacoes`). Nesta etapa, faça os hooks de notificações (`useNotificacoes`) que a Etapa 11 reaproveita.
6. **Janelas** (textos e listas de motivos do protótipo):
   - **Realizada:** resumo do conteúdo (texto longo) e créditos da aula; aviso "Ao salvar, o sistema gera um lançamento de −N crédito(s) para <aluno>. O saldo passa de A para B." → `registrar_aula(…, 'realizada', …)`. **Sem** os campos de jogo e observação.
   - **Falta:** motivo (Doença, Viagem / compromisso da família, Esqueceu da aula, Avisou com antecedência, Não avisou, Outro), detalhe opcional, "Descontar o crédito desta aula" (marcado conforme o padrão do aluno). O motivo é gravado como "Motivo — detalhe".
   - **Cancelar:** quem cancelou (Aluno / responsável, Professor), motivo (Doença, Viagem / compromisso, Feriado, Imprevisto do professor, Outro) e detalhe, gravado como "Quem: Motivo — detalhe" (decisão de manter isso no texto do `motivo`).
   - **Remarcar:** nova data e hora, quem pediu e motivo (Compromisso do aluno, Compromisso do professor, Feriado, Doença, Outro) e detalhe → `remarcar_aula`.
   - **Alterar registro:** status (Realizada, Falta do aluno, Cancelada), conteúdo, créditos e campos de motivo conforme o status → `registrar_aula`. Se a aula tem **mais de 60 dias**, mostre antes o aviso "Esta aula é de N dias atrás. Confirme se quer mesmo alterar o registro." (regra 6).
   - **Nova aula:** "Agendar aula" (padrão) ou "Registrar aula que já aconteceu" (a data muda para ontem se estava em hoje ou no futuro); aluno (ativos), data, hora, duração (padrão 60) e créditos (padrão 1); no modo "já aconteceu", o resultado (realizada, com conteúdo; ou falta, com motivo e desconto). Se o aluno já tiver aula `agendada` nesse dia, avise e ofereça "Registrar nessa aula" (abre a janela Realizada dela) em vez de duplicar (regra 17). Aviso de mais de 60 dias. → `criar_aula`.
7. Depois de cada operação: toast e invalidação de aulas, saldos e notificações.

**Testes obrigatórios**
- Montagem da semana (segunda a sábado, domingo condicional, chip `pending` para agendada passada).
- Faixa de horas da linha do tempo.
- Formatação do motivo nas três janelas.
- Detecção de aula agendada no mesmo dia na "Nova aula".
- Aviso de 60 dias.

**Critérios de aceite**
- [ ] Agenda da demonstração igual ao desenho (Lia com aula sem registro ontem, Ana e Bruno hoje quando for terça, etc.).
- [ ] Marcar realizada derruba o saldo em 1; trocar para cancelada devolve; falta respeita o padrão do aluno.
- [ ] Remarcar cria a nova aula e marca a original.

**Pontos de revisão (Opus):** todas as datas no fuso de São Paulo (teste com o relógio do computador em outro fuso); nenhuma conta de saldo no front; janelas sem os campos removidos.

---

### Etapa 11 · Notificações e boas-vindas

**Branch:** `rodrigo/etapa-11-notificacoes` · **Commit principal:** `✨ feat: ...`

**Ler antes:** `docs/referencia/telas/Notificacoes.dc.html` e `BemVindo.dc.html`; no protótipo, `renderNotif`, `aniversarios`, `renderWelcome`; regras 9, 17 e 18.

**Tarefas**

1. **Notificações** (`/notificacoes`), igual ao desenho, em três grupos com contagem:
   - **Aulas aguardando registro:** aulas `agendada` com `data_hora` no passado, mais antigas primeiro, com Realizada, Falta, Remarcar, Cancelar (as janelas da Etapa 10) e "Ver na agenda" (`/agenda?dia=…`);
   - **Saldo para cobrar:** alunos **ativos** com saldo < `limite_alerta`; negativos primeiro (tom `danger`, "Saldo negativo", "está devendo aulas"), depois baixos (tom `pending`, "Saldo baixo", "abaixo do limite de alerta (N)"); botões "Registrar pagamento" (janela da Etapa 8) e "Ver extrato" (ficha);
   - **Aniversários:** alunos ativos com `data_nascimento` cujo aniversário é hoje ou nos próximos 7 dias ("Ana faz 9 anos hoje" / "Pedro faz 7 anos em 4 dias (05/12/2026)"), com os temas favoritos; "Parabenizar" (regra da seção 3.1), "Ver ficha" e "Dispensar". Dispensa no `localStorage` com chave `kanima:aniversario-dispensado:<professor_id>:<aluno_id>:<ano>`.
   - Grupo vazio, num `Notice` de tom `info`: "Nenhuma aula aguardando registro.", "Todos os alunos com saldo em dia." ou "Nenhum aniversário nos próximos 7 dias.".
2. **Contador no menu:** soma dos três grupos (aniversários dispensados não contam), atualizado após cada operação.
3. **Boas-vindas** na Agenda (desenho `BemVindo`): aparece enquanto os 4 passos não estiverem feitos **e** o guia não foi dispensado. Passos: tem aluno; tem horário; tem pagamento; visitou o perfil (marca no `localStorage` ao abrir `/perfil`). Cada passo com o botão do desenho. "Dispensar este guia" grava no `localStorage` (`kanima:guia-dispensado:<professor_id>`). Com tudo feito, mostra "Tudo pronto!" com "Fechar".

**Testes obrigatórios:** janela de aniversário (hoje, em 7 dias, em 8 dias não aparece, 29/02); ordenação e tom do grupo de saldo; regra de exibição do guia.

**Critérios de aceite**
- [ ] Com a demonstração: 1 aula sem registro, 2 saldos (Lia negativo, Bruno baixo) e os aniversários de Ana (hoje) e Pedro (em 4 dias); contador do menu igual a 5.
- [ ] Conta nova mostra o guia e ele avança conforme os passos.

---

### Etapa 12 · Meu perfil

**Branch:** `rodrigo/etapa-12-perfil` · **Commit principal:** `✨ feat: ...`

**Ler antes:** `docs/referencia/telas/Perfil.dc.html`; no protótipo, `renderPerfil`, `salvarPerfil`, `alterarSenha`.

**Tarefas**

1. **Dados da conta:** nome, nome de usuário (mesma validação e checagem de disponibilidade do cadastro; o usuário atual conta como disponível), celular e endereço gravados direto na tabela `professor`.
2. **E-mail:** trocar chama `supabase.auth.updateUser({ email })`; mostre "Enviamos um link de confirmação para o novo e-mail. Até confirmar, o e-mail atual continua valendo." O `professor.email` só muda quando o gatilho da Etapa 2 detectar a confirmação.
3. **Alterar senha:** senha atual, nova (≥ 8, diferente da atual) e confirmação. Confira a senha atual com `signInWithPassword` usando o e-mail do professor; se falhar, "A senha atual está incorreta."; depois `updateUser({ password })`.
4. "Sair da conta".

**Testes obrigatórios:** validações do formulário de senha; usuário atual tratado como disponível.

**Critérios de aceite:** [ ] os três fluxos funcionando no Supabase local (troca de e-mail confirmada pela caixa de e-mails local).

---

### Etapa 13 · Pagamentos e relatório de diferença

**Branch:** `rodrigo/etapa-13-pagamentos-relatorios` · **Commit principal:** `✨ feat: ...`

**Ler antes:** regras 2, 10 e 11 do `docs/banco.md`; funções `relatorio_diferenca` e `receita_mensal` (seção 5). **Estas telas não têm desenho aprovado:** monte com os componentes do sistema, no mesmo padrão das outras (título, filtros em linha, cartões de resumo e `Table`), e anexe capturas de tela no PR para o Rodrigo aprovar.

**Tarefas**

1. **Pagamentos** (`/pagamentos`):
   - filtros: mês (padrão o atual, com navegação mês anterior/próximo) e aluno (todos ou um);
   - 3 cartões: Recebido, Esperado pelo nominal, Diferença. Sem filtro de aluno, vêm de `receita_mensal` do mês; com um aluno, da linha dele em `relatorio_diferenca`;
   - tabela a partir da view `extrato_aluno` (`tipo = 'pagamento'`): Data, Aluno, Descrição, Créditos, Valor pago, Esperado (`valor_esperado`), Diferença (com os auxiliares de centésimos), Comprovante ("Ver"), situação ("Estornado" em `neutral` quando `estornado`);
   - botão "Registrar pagamento" (a janela da Etapa 8, com escolha do aluno).
2. **Relatórios** (`/relatorios`):
   - período com atalhos "Este mês", "Mês passado", "Últimos 3 meses" e datas livres;
   - **Diferença por aluno** (`relatorio_diferenca`): Aluno, Pagamentos, Créditos, Recebido, Esperado, Diferença, e linha de total. Diferença negativa com a palavra "abaixo do nominal" e positiva com "acima do nominal" (estado nunca só por cor);
   - **Receita por mês** (`receita_mensal`): Mês, Recebido, Esperado, Diferença.
3. Estados vazios e de carregamento.

**Testes obrigatórios:** formatação das diferenças com palavra; cálculo dos atalhos de período (virada de ano).

**Critérios de aceite**
- [ ] Na demonstração, escolhendo um período que inclua a data do pagamento da Ana (R$ 580 por 6 créditos a R$ 100, feito há 29 dias), ele aparece com diferença −R$ 20,00 "abaixo do nominal".
- [ ] Pagamento estornado não entra nos totais nem no relatório.
- [ ] Capturas de tela no PR.

---

### Etapa 14 · Acabamento, acessibilidade e teste de ponta a ponta

**Branch:** `rodrigo/etapa-14-acabamento` · **Commit principal:** `✅ test: ...` e `🎨 style: ...`

**Tarefas**

1. **Revisão de estados** em todas as telas: carregando, vazio, erro (com "Tentar de novo"), sem conexão.
2. **Responsivo:** abaixo de 1100px o menu vira faixa no topo e as colunas empilham; tabelas largas com rolagem horizontal; nada cortado em 390px de largura.
3. **Acessibilidade:** tudo navegável pelo teclado; foco visível em `--accent-ink`; rótulos em todos os campos; `aria-current` no menu e no dia de hoje; contraste conforme `docs/design.md`. Rode uma verificação automática (ex.: `@axe-core/playwright`) nas telas principais e corrija o que aparecer.
4. **Playwright** (`app/e2e/`, comando `npm run e2e`), com Supabase local, `db reset` e `seed:demo` antes:
   - login com `davi`, abre a Agenda, registra a aula sem registro da Lia como realizada e confere o saldo dela passar de −1 para −2 na lista de alunos;
   - registra um pagamento para a Lia e confere o saldo e a notificação sumir;
   - cadastro de conta nova até o guia de boas-vindas (pegando o link na caixa de e-mails local).
5. Atualize o `prototipo/` com um aviso no topo do `index.html`: "Protótipo antigo. O app real está em `app/`." (sem mudar o resto).

**Critérios de aceite**
- [ ] `npm run e2e` passa.
- [ ] Sem erros na verificação automática de acessibilidade nas telas principais.

---

### Etapa 15 · Publicação

**Branch:** `rodrigo/etapa-15-publicacao` · **Commit principal:** `🔧 chore: ...`

Esta etapa tem passos que **só o Rodrigo** pode fazer (criar contas, aceitar termos, colar chaves). O Sonnet prepara os arquivos e o passo a passo; o Rodrigo executa as partes marcadas com 👤.

**Tarefas**

1. ✅ 👤 Criar o projeto no Supabase na região **South America (São Paulo)** e a conta na Cloudflare.
2. ✅ `supabase link`, `supabase db push` (migrations) e `supabase functions deploy login reenviar-confirmacao`. **Não** rode o `seed.sql` nem o `seed:demo` na nuvem. Exceção: contas de teste pelo `npm run seed:nuvem`, que exige usuário, e-mail e senha próprios (ver `docs/decisoes.md`).
3. 🟡 👤 No painel do Supabase (✅ feito em 2026-12-03: Site URL `https://kanima.pages.dev`, redirecionamento `https://kanima.pages.dev/**`, confirmação de e-mail, senha mínima 8 e troca de senha segura; **falta o SMTP próprio**): `Site URL` e URLs de redirecionamento com o domínio do Cloudflare Pages; confirmação de e-mail ligada; senha mínima 8; **troca de senha segura ligada** ("Secure password change", `secure_password_change`), para que trocar a senha exija login recente (a conferência da senha atual na tela Meu perfil é só da interface: com a sessão aberta, a API aceitaria a troca sem a senha atual); **SMTP próprio** configurado (o envio padrão do Supabase tem limite baixo de e-mails por hora e não serve para usuários reais).
4. ✅ **Risco verificado em 2026-12-03** (o bloqueio geral não acontece; mas o limite também não disparou direto na API, ver `docs/backlog.md`): como a função `login` faz o login a partir do servidor, o limite de tentativas do Supabase Auth pode contar todas as tentativas como vindas do mesmo endereço. Teste com várias tentativas seguidas e, se o limite travar o login de todos, ajuste o limite no painel e registre a decisão em `docs/decisoes.md`.
5. ✅ Cloudflare Pages (projeto `kanima`, ligado ao GitHub, publica a cada merge na `main`; também `NODE_VERSION=24`): diretório raiz `app`, comando `npm run build`, saída `dist`, variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (chave **pública**), e o arquivo `app/public/_redirects` com `/* /index.html 200` para as rotas da SPA.
   - ✅ **Repositório em SHA-1:** em 2026-12-03 o projeto foi migrado de `davicalheiros/Proj-Kanima` (SHA-256, arquivado) para `rodrigomero/kanima` (SHA-1), então a integração Git do Cloudflare Pages funciona direto. O plano B (`wrangler pages deploy` pela CI) não é mais necessário.
6. ✅ Teste manual completo na URL publicada (Rodrigo, 2026-12-03): cadastro, confirmação, login por usuário, aluno, horário, aula, pagamento com comprovante, relatório.
7. ✅ Atualize `CLAUDE.md` e `docs/progresso.md` com o endereço publicado e o que falta.

**Critérios de aceite**
- [x] App publicado funcionando com o banco da nuvem.
- [x] Nenhuma chave de serviço no front nem no repositório (o pacote publicado só tem a chave `sb_publishable_`).

---

## 8. 🚫 Fora do escopo do MVP (não implementar)

Bot de WhatsApp; acesso de responsáveis; tema escuro; família de ícones; versão de celular desenhada (só o responsivo básico da Etapa 14); exclusão de conta; exportação de dados; outras abas e relatórios além dos descritos aqui.
