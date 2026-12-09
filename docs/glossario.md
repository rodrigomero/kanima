# Glossário

Termos do domínio do Kanima. Veja o modelo completo em [`banco.md`](./banco.md) e as decisões em [`decisoes.md`](./decisoes.md).

- **Professor** — único tipo de usuário com login no sistema. Dono dos seus próprios dados (alunos, responsáveis, aulas, lançamentos).

- **Responsável** — pai, mãe ou responsável financeiro de um aluno. Não tem login; é um cadastro feito pelo professor. É quem paga as aulas. Irmãos podem compartilhar o mesmo responsável.

- **Aluno** — pessoa que recebe as aulas. Não tem login. Pode ter um responsável (criança) ou não (aluno adulto).

- **Aula** — um encontro entre professor e aluno, com data, conteúdo e status (realizada, cancelada, falta do aluno, remarcada).

- **Lançamento** — um registro no livro-razão de créditos de um aluno. Pode ser de pagamento, aula, ajuste ou estorno. É o único lugar onde o saldo de créditos "existe" — nunca é um número salvo direto no aluno.

- **Crédito** — a unidade que o Kanima usa para medir "quantas aulas" um aluno tem disponíveis, desacoplada do valor em reais. Uma aula consome créditos (padrão 1); um pagamento adiciona créditos (quantidade decidida pelo professor).

- **Saldo** — soma de todos os créditos dos lançamentos de um aluno. Pode ser positivo (aulas pagas e não dadas) ou negativo (aulas dadas e não pagas).

- **Valor nominal** — o preço "de tabela" de uma aula daquele aluno (campo `valor_aula`), guardado como referência no momento do lançamento (`valor_nominal`), mesmo que o valor pago tenha sido diferente.

- **Valor pago** — o dinheiro de fato recebido num pagamento (ex.: valor do Pix). Pode não ter relação direta com o valor nominal — o professor decide quantos créditos esse valor vale.

- **Estorno** — lançamento que anula outro lançamento (geralmente o desconto de uma aula que foi cancelada depois de registrada). Nunca se edita ou apaga um lançamento: corrige-se criando um novo lançamento de estorno.

- **Ajuste** — lançamento manual que não vem de pagamento nem de aula, usado para correções pontuais de saldo.

- **Responsável pagador** — o responsável vinculado a um aluno (`responsavel_id`), que é quem efetua os pagamentos daquele aluno. Um aluno tem no máximo um.

- **Falta** — aula marcada como `falta_aluno`: o aluno não compareceu. Pode ou não descontar crédito, conforme a regra `cobrar_falta` do aluno (ou da aula, se sobrescrita).

- **Aula remarcada** — aula com status `remarcada`, ligada à nova aula agendada em seu lugar via `remarcada_para_id`.

- **Isolamento por professor** — regra de que todo dado pertence a um professor (`professor_id`) e nenhum professor vê dado de outro, reforçada por Row Level Security no banco.

- **RLS (Row Level Security)** — recurso do PostgreSQL que aplica a regra de isolamento por professor diretamente no banco, como segunda camada de proteção além do código.

- **Horário fixo** — regra semanal de um aluno ("toda terça, 15h, 60 min"), tabela `Horario`. As aulas reais são geradas a partir dele para as próximas 4 semanas.

- **Aula agendada** — aula futura ainda não dada (status `agendada`). Não gera lançamento até ser marcada como realizada, falta etc.

- **Ocorrência** — a aula gerada por um horário fixo. O campo `ocorrencia_em` guarda o horário original da série e nunca muda na edição, para a geração não duplicar a aula se ela for movida.

- **Aula sem registro** — aula da série que já passou e continua `agendada`, porque o professor esqueceu de marcar. Aparece como ação necessária no sino de notificações.

- **Notificações (ações necessárias)** — o que o professor precisa resolver, aberto pelo sino no topo de qualquer tela: aulas sem registro, saldos para cobrar e aniversários dos próximos 7 dias.

- **Motivo** — campo de texto da aula que explica por que ela não aconteceu (falta, cancelamento ou remarcação), incluindo quem pediu.

- **Sistema de design** — conjunto de cores, tipografia, espaços e componentes que padroniza o visual do app, descrito em `docs/design.md`. O `accent` é o roxo de preenchimento do botão e o `accent-ink` é o roxo escuro usado para texto, links e foco.

- **Guia de boas-vindas** — cartão no topo da Agenda de uma conta nova com quatro passos (cadastrar aluno, criar horário fixo, registrar pagamento e conferir o perfil). Some quando o professor o dispensa.
