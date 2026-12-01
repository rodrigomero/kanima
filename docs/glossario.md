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
