# Decisões tomadas

Registro das decisões de modelagem do Kanima, com o motivo de cada uma. Novas decisões (ou mudanças) devem ser adicionadas aqui, com data, sempre que acontecerem.

> As decisões abaixo vieram de uma sessão de design anterior à criação deste repositório, sem data individual registrada por decisão.

---

### Histórico de créditos como livro-razão
**Decisão:** o histórico de créditos de um aluno é um livro-razão (tabela Lançamento) ligado ao Aluno, com o saldo **derivado** pela soma dos lançamentos — e não um saldo salvo em campo, nem dois livros separados (um de pagamentos e outro de aulas).
**Motivo:** sempre auditável e nunca dessincroniza.

### Créditos desacoplados do dinheiro
**Decisão:** o professor decide quantos créditos cada pagamento vale, independente do valor nominal da aula.
**Motivo:** os pais muitas vezes pagam valores diferentes do nominal (descontos, pacotes, arredondamentos).

### Desconto automático ao registrar a aula
**Decisão:** ao registrar uma aula como realizada, o sistema cria automaticamente o lançamento de desconto de crédito; a aula pode ser editada depois.
**Motivo:** menos trabalho para o professor no dia a dia, mas permite corrigir casos em que o cancelamento só foi percebido/registrado depois.

### Edição gera estorno, nunca apaga
**Decisão:** nenhuma edição de aula ou lançamento apaga dados; toda correção gera um novo lançamento (estorno ou ajuste).
**Motivo:** histórico completo e auditável.

### Um único responsável pagador por aluno
**Decisão:** relação simples via `responsavel_id` no Aluno, sem tabela de vínculo N:N.
**Motivo:** cobre o caso real (um responsável paga por aluno; irmãos compartilham o mesmo responsável) sem a complexidade de uma tabela de junção.

### Crédito decimal
**Decisão:** créditos aceitam valores decimais (ex.: 0,5), com padrão 1 por aula.
**Motivo:** cobre casos como aula de 30 minutos ou aula dupla sem precisar de lógica especial.

### Aviso ao editar aula com mais de 60 dias
**Decisão:** editar uma aula registrada há mais de 60 dias mostra um aviso antes de salvar.
**Motivo:** evitar correções silenciosas em histórico antigo sem o professor perceber o impacto.

### Alerta de saldo baixo
**Decisão:** campo `limite_alerta` por aluno (padrão 1 crédito) dispara aviso quando o saldo cai abaixo dele.
**Motivo:** ajudar o professor a cobrar a tempo, sem precisar monitorar manualmente cada aluno.

### Campo `ativo` em Aluno
**Decisão:** aluno tem campo booleano `ativo` para esconder ex-alunos da lista principal sem apagar o histórico.
**Motivo:** preservar dados e relatórios antigos mesmo quando o aluno para de ter aula.

### `remarcada_para_id` em Aula
**Decisão:** aula remarcada recebe status `remarcada` e um link (`remarcada_para_id`) para a nova aula criada em seu lugar.
**Motivo:** manter rastreabilidade entre a aula original e a remarcação, sem duplicar ou perder registros.

### UUID + RLS no PostgreSQL
**Decisão:** todas as tabelas usam id em UUID e Row Level Security com a regra `professor_id = professor logado`.
**Motivo:** UUID evita expor contagens ou permitir adivinhar ids de outro professor; RLS garante o isolamento por professor mesmo se o código de aplicação esquecer o filtro.

### Campo `vocabulario` removido
**Decisão:** não existe campo separado para vocabulário em inglês na tabela Aula; ele entra dentro do campo `conteudo`.
**Motivo:** simplificar o modelo — o vocabulário já é parte natural do resumo da aula, não precisa de campo próprio.

### Campo `atualizado_por` removido
**Decisão:** a tabela Aula não tem campo para registrar quem fez a última edição.
**Motivo:** só o professor dono dos dados pode editar, então o campo seria sempre redundante; `atualizado_em` já basta.

### Mudanças em relação ao protótipo original
**Decisão:** em relação a uma versão anterior do modelo, foram feitos os seguintes ajustes:
- a tabela "Movimentação" virou **Lançamento** (ligado ao Aluno, não só à Aula);
- o campo "Alunos" saiu de Professor (a relação já existe implicitamente por `professor_id` em Aluno);
- o "Timestamp FK" de Aula virou o campo simples `data_hora` (sem ser chave estrangeira);
- o saldo "Créditos" saiu da tabela Aluno — passou a ser **derivado** dos lançamentos, não armazenado;
- os dados dos pais saíram de Aluno e foram para a tabela **Responsável**.
**Motivo:** corrigir redundâncias e dados que ficavam dessincronizados no protótipo original, concentrando cada informação em um único lugar.

### Contexto do Claude compartilhado pelo repositório
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** todo o contexto do projeto para o Claude fica no repo (`CLAUDE.md` + `docs/`), atualizado por commits. Fatos do projeto não ficam só na memória pessoal do Claude. Há um diário de passagem de bastão (`docs/progresso.md`), skills compartilhadas (`/registrar-decisao`, `/fim-de-sessao`) e um hook que avisa no início da sessão se a branch está atrás do GitHub.
**Motivo:** cada dev usa sua própria conta Claude, e conversa e memória não são compartilhadas entre elas; o git é o único canal comum.
