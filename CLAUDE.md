# CLAUDE.md — Kanima

## 🎯 O que é o Kanima

Plataforma web que ajuda **professores particulares autônomos** a organizar a própria rotina: alunos, responsáveis, horários, registro de aulas e **cobrança**.

- **Quem usa:** somente professores. Cada professor tem login próprio e só ele acessa seus dados.
- **Quem não usa:** alunos e responsáveis não têm login. São apenas cadastros feitos pelo professor.
- **Problema central:** o valor que os pais pagam nem sempre bate com o valor nominal da aula. Por isso o sistema trabalha com **créditos**, não com reais, para controlar o saldo de aulas de cada aluno.

### Persona de referência

O Davi é professor particular de **inglês para crianças**. As aulas são **temáticas** (dinossauros, sistema solar, Egito Antigo etc.) e usam **jogos interativos**. O registro de cada aula é um resumo curto do conteúdo com o vocabulário em inglês trabalhado. A plataforma também deve atender professores de outras matérias (matemática, português, música, geografia, história etc.).

Nome escolhido entre ~90 opções (finalistas citadas: Prumo, Cadência, Lumio, Sabiá, Farol, Trilha, Aprumo, Plena).

## 👥 Como trabalhamos

- Projeto feito em **dupla: Davi e Rodrigo**, cada um com sua própria conta Claude e seu computador.
- **O repositório no GitHub é a fonte única da verdade.** Este `CLAUDE.md` e a pasta `docs/` são o contexto compartilhado — a conversa e a memória de cada Claude **não** são compartilhadas entre eles.
- Toda decisão nova ou alterada **precisa ser registrada** em [`docs/decisoes.md`](./docs/decisoes.md) (e aqui, se for importante) e commitada, para o outro receber no próximo `git pull`.
- Fluxo de git com **`dev` e `main`** (2026-12-04):
  - `dev` é a branch padrão, onde o trabalho se junta. Cada tarefa sai da `dev` numa branch `<nome-do-dev>/<assunto>` e volta por **pull request para a `dev`**; o outro revisa.
  - `main` é o que está no ar: só recebe a `dev` por um PR `dev` → `main` quando a dupla decide publicar.
  - Nada direto na `dev` nem na `main`: um hook do Claude (`.claude/hooks/proteger-branches.py`) bloqueia commit e push nelas. O GitHub não protege as branches (repositório privado no plano gratuito).
- **Commits com gitmoji** no começo da mensagem, em português: `📝 docs:` documentação, `✨ feat:` funcionalidade nova, `🐛 fix:` correção, `♻️ refactor:` refatoração, `🗃️ db:` banco de dados, `🎨 style:` visual/telas, `✅ test:` testes, `🔧 chore:` configuração.
- **Antes de começar qualquer tarefa:** `git pull` na `dev` e leia este arquivo.
- **Telas:** toda tela nova ou mudança visual é conferida no navegador em 1366×768, 1920×1080, 1024×768 e 375×812 antes do PR (seção 6.1 do plano).

### 🧠 Contexto compartilhado: regras para o Claude

Cada dev tem seu próprio Claude, e **o único contexto que os dois enxergam é o que está commitado neste repositório**. Por isso:

- **Nunca guardar fatos do projeto só na memória pessoal do Claude** (auto-memory). Decisão, regra, mudança de escopo ou pendência vai para um arquivo do repo:
  - decisão nova ou alterada → [`docs/decisoes.md`](./docs/decisoes.md) (com data e autor) e, se for importante, o resumo aqui no `CLAUDE.md`;
  - termo novo do domínio → [`docs/glossario.md`](./docs/glossario.md);
  - mudança no banco (só com confirmação) → [`docs/banco.md`](./docs/banco.md);
  - o que foi feito, o que está em andamento e o que o outro precisa saber → [`docs/progresso.md`](./docs/progresso.md).
- **Início de sessão:** rodar `/inicio-de-sessao`, que sincroniza com o GitHub, confere o ambiente e lê onde o outro parou. Além disso, um hook avisa se a branch está atrás do GitHub. Se estiver, sugerir `git pull` antes de começar. Ler a última entrada de `docs/progresso.md` para saber onde o outro parou. Depois, apresentar ao usuário uma **lista numerada dos passos pendentes, por ordem de prioridade** (PRs abertos, pendências do `progresso.md`, decisões em aberto e próximo trabalho), sem incluir os itens de "Antes do lançamento" do `docs/backlog.md`. Se o ambiente estiver parado, a skill pergunta (s/n) se quer ligá-lo.
- **Fim de sessão:** rodar `/fim-de-sessao`, que atualiza os docs, commita na branch do dev e sugere o PR. No fim, pergunta (s/n) se quer desligar o ambiente.
- **Ambiente:** `/ligar` abre o Docker, o Supabase local e o app; `/desligar` fecha tudo, guardando os dados. Os dois aceitam deixar algo de fora, desde que a pessoa diga o quê (ex.: `/desligar deixa o Docker`).
- Para registrar uma decisão no meio do trabalho: `/registrar-decisao`.
- Ao atualizar os docs, **mantê-los curtos e sem duplicar**: o `CLAUDE.md` resume, os arquivos de `docs/` detalham.

### Preferências de resposta do Claude

- Responder em **português**.
- Usar **emojis** para facilitar a leitura.
- Fazer **perguntas de esclarecimento** antes de respostas longas ou de mudanças grandes.
- **Não alterar o modelo do banco** sem confirmar com o usuário: ele está fechado.

## 🗄️ Modelo do banco (resumo)

**Modelo fechado.** Detalhe completo em [`docs/banco.md`](./docs/banco.md).

- 6 tabelas: **Professor, Responsável, Aluno, Horário, Aula, Lançamento**. Banco: **PostgreSQL**.
- Toda tabela de dados tem `professor_id`; isolamento reforçado por **Row Level Security**.
- **IDs em UUID.** Dinheiro em `numeric(10,2)`, créditos em `numeric(6,2)`. **Nunca `float`.**
- O **saldo de créditos de um aluno não é um campo** — é a soma dos lançamentos dele (tabela Lançamento funciona como livro-razão).
- **Lançamento nunca é editado nem apagado.** Correções geram novos lançamentos (estorno ou ajuste).
- Login por **nome de usuário ou e-mail** + senha, via Supabase Auth (Edge Function converte usuário em e-mail). Usuário: só letras e números.

## ⚖️ Regras de negócio (resumo)

Detalhe completo, com exemplos e extrato de aluno, na seção "⚖️ Regras de negócio" de [`docs/banco.md`](./docs/banco.md).

1. Saldo = soma dos créditos dos lançamentos do aluno. Pode ser positivo ou negativo.
2. Pagamento: o professor informa quantos créditos o valor pago vale, mesmo que fuja do nominal.
3. Aula realizada gera automaticamente um lançamento de −1 crédito (ou o valor definido na aula).
4. Créditos aceitam decimais (ex.: 0,5 para aula de 30 min).
5. Editar aula não apaga lançamento: gera estorno (+1) ou novo lançamento (−1), conforme o caso.
6. Editar aula com mais de 60 dias mostra aviso antes de salvar.
7. Falta do aluno desconta ou não crédito, conforme `cobrar_falta` (do aluno ou da aula).
8. Aula remarcada liga à nova aula via `remarcada_para_id`.
9. Alerta quando o saldo do aluno fica abaixo do `limite_alerta` (padrão 1).
10. Relatório de diferença: quanto o professor recebeu acima/abaixo do valor nominal, por aluno e período.
11. O sistema deve mostrar receita real (recebida) separada da receita "esperada" (nominal).

## ✅ Decisões importantes já tomadas

Lista completa com o motivo de cada uma em [`docs/decisoes.md`](./docs/decisoes.md). Destaques:

- Livro-razão de créditos ligado ao Aluno, saldo sempre derivado (nunca salvo).
- Créditos desacoplados do dinheiro — o professor decide o valor de cada pagamento em créditos.
- Edição nunca apaga: sempre gera estorno ou novo lançamento.
- Um único responsável pagador por aluno (FK simples, sem tabela de vínculo).
- UUID + Row Level Security no PostgreSQL.
- Aulas recorrentes: tabela **Horário** (regra semanal por aluno) gera aulas `agendada` nas próximas 4 semanas; aulas da série são canceladas, nunca apagadas.
- **Stack:** Supabase (Postgres + Auth + Storage + Edge Functions) + Vite + React + TypeScript. Login via Supabase Auth, comprovantes no Supabase Storage, regras críticas em funções SQL. Front hospedado na Cloudflare Pages (gratuito, a revisar antes do lançamento) em https://kanima.pages.dev, publicado a cada merge na `main` (a `dev` tem prévia em https://dev.kanima.pages.dev); Supabase na região São Paulo.
- **Visual:** sistema de design em [`docs/design.md`](./docs/design.md): paleta lavanda, pêssego, ciano e rosa com fundo creme `#FFF7EE`; botão principal roxo claro `#AB47BC` (texto branco) e roxo escuro `#7B1FA2` para texto, links e foco; estado bom em teal. Agenda na variação C; Ficha do aluno com coluna do perfil e a aba Aulas aberta primeiro (2026-12-03). Ícones **Iconoir** (linha, 20px, sempre com texto).
- **Repositório:** migrado para SHA-1 em [`rodrigomero/kanima`](https://github.com/rodrigomero/kanima) (2026-12-03); o antigo `davicalheiros/Proj-Kanima` (SHA-256) fica arquivado, só para consultar os PRs #1 a #34.
- **Foco atual: construir e solidificar a aplicação.** O app está no ar em https://kanima.pages.dev só para a dupla testar; o lançamento (SMTP próprio, domínio, proteção contra tentativas de senha, apagar contas de teste) fica para depois, no [`docs/backlog.md`](./docs/backlog.md). **Não lembrar desses itens a cada sessão.**
- **Planos futuros (não decididos):** bot de WhatsApp para comprovantes e dados dos alunos; acesso de responsáveis é só uma ideia distante, fora da premissa atual (continuam sem login). Detalhe em [`docs/decisoes.md`](./docs/decisoes.md).

## ❓ Em aberto — não decidir sem o usuário

- Versão de celular desenhada (hoje só o responsivo básico da Etapa 14).
- Formato e conteúdo dos relatórios além do relatório de diferença.
- Bot de WhatsApp (plano futuro): API oficial da Meta ou não oficial.

## 📚 Documentação detalhada

- [`docs/plano-implementacao.md`](./docs/plano-implementacao.md) — **plano da fase de código**, em 16 etapas (0 a 15): o Sonnet implementa uma etapa por vez e o Opus revisa cada PR. Comece por ele antes de escrever código.
- [`docs/referencia/`](./docs/referencia/) — cópias fiéis do sistema de design e das 12 telas, para quem implementa.
- [`prototipo/index.html`](./prototipo/index.html) — protótipo clicável das telas (abrir no navegador; dados fictícios, nada é salvo; conta de teste `davi` / `demo1234`).

- [`docs/backlog.md`](./docs/backlog.md) — o que vamos fazer, mas não agora (lançamento, pequenas pendências técnicas).
- [`docs/design.md`](./docs/design.md) — sistema de design: cores, tipografia, espaços, componentes e regras visuais.
- [`docs/banco.md`](./docs/banco.md) — modelo completo do banco, campos, relações, regras de negócio, exemplo de extrato e dados de teste.
- [`docs/decisoes.md`](./docs/decisoes.md) — registro de decisões (ADR simplificado), uma entrada por decisão, com o motivo.
- [`docs/glossario.md`](./docs/glossario.md) — termos do domínio (crédito, saldo, lançamento, estorno, valor nominal, responsável pagador etc.).
