# Kanima

**Kanima** é uma plataforma web para professores particulares autônomos organizarem a própria rotina de ensino: alunos, responsáveis, horários, registro de aulas e cobrança.

## O problema

Professores particulares costumam ter um problema prático: o valor que os pais pagam nem sempre bate com o valor nominal da aula (descontos, pacotes, atrasos, arredondamentos no Pix). Controlar isso em uma planilha ou de cabeça é fácil de perder o fio.

O Kanima resolve isso trabalhando com **créditos de aula**, e não com reais, para controlar o saldo de cada aluno. O professor registra quanto um pagamento "vale" em créditos — o sistema cuida da matemática e do histórico.

## Quem usa

- **Professores** são os únicos usuários com login. Cada um só acessa seus próprios dados (alunos, aulas, lançamentos).
- **Alunos e responsáveis não têm login** — são apenas cadastros feitos pelo professor.

## Como funciona, em resumo

1. O professor cadastra seus alunos (e, quando aplicável, o responsável que paga).
2. Cada aula dada gera automaticamente um lançamento de crédito negativo no saldo do aluno.
3. Cada pagamento recebido (ex.: Pix) gera um lançamento de crédito positivo, no valor que o professor definir.
4. O saldo de créditos de cada aluno é sempre a soma de todos os seus lançamentos — nunca um número editado à mão.
5. O professor acompanha quem está devendo aula, quem pagou adiantado, e a diferença entre o que recebeu e o valor nominal das aulas.

## Persona de referência

O Davi é professor particular de inglês para crianças, com aulas temáticas (dinossauros, sistema solar, Egito Antigo etc.) usando jogos interativos. A plataforma também atende professores de outras matérias (matemática, português, música, geografia, história...).

## Documentação

Todo o contexto de projeto, decisões e regras de trabalho estão em:

- **[`CLAUDE.md`](./CLAUDE.md)** — ponto de entrada: visão do projeto, como a dupla trabalha e o que está em aberto.
- **[`docs/banco.md`](./docs/banco.md)** — modelo completo do banco de dados (tabelas, campos, relações, regras de negócio).
- **[`docs/decisoes.md`](./docs/decisoes.md)** — registro de decisões tomadas e o porquê.
- **[`docs/glossario.md`](./docs/glossario.md)** — termos do domínio (crédito, saldo, lançamento, estorno etc.).

## Equipe

Projeto feito em dupla por **Davi** e **Rodrigo**, cada um com sua conta Claude e seu computador. O repositório no GitHub é a fonte única da verdade — veja o fluxo de trabalho em `CLAUDE.md`.

## Status

Projeto em fase de modelagem. O modelo de banco de dados está fechado; a stack (framework, hospedagem, serviço de login) ainda está em aberto.
