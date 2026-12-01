# Modelo do banco de dados (FECHADO)

> Este modelo está fechado. Não alterar sem confirmar com o usuário. Veja o porquê de cada escolha em [`decisoes.md`](./decisoes.md).

## Visão geral

- 5 tabelas: **Professor, Responsável, Aluno, Aula, Lançamento**.
- Banco: **PostgreSQL**.
- **Isolamento por professor:** toda tabela de dados tem `professor_id`. Toda consulta filtra por ele, e um professor nunca vê dado de outro.
- **Row Level Security (RLS)** em todas as tabelas, com a regra `professor_id = professor logado`, para o isolamento valer mesmo se o código esquecer o filtro.
- **IDs em UUID**, para não expor contagens nem permitir adivinhar ids de outro professor.
- **Tipos numéricos:** dinheiro em `numeric(10,2)` (reais) e créditos em `numeric(6,2)`. **Nunca `float`**, para não perder centavos nem acumular erro no saldo.
- **Login:** e-mail e senha. A senha nunca é salva em texto, só o hash. Alternativa em aberto: usar um serviço pronto (Supabase Auth, Firebase Auth ou Auth0), e nesse caso `senha_hash` sai da tabela.

## 👩‍🏫 Professor (usuário que faz login)

| Campo | Tipo | Regra |
|---|---|---|
| id | uuid | Chave primária |
| nome | text | Obrigatório |
| email | text | Obrigatório e único, usado no login |
| senha_hash | text | Hash da senha, nunca a senha. Some se o login for de serviço pronto |
| celular | text | Opcional |
| endereco | text | Opcional |
| criado_em | timestamptz | Automático |

## 👨‍👩‍👧 Responsável

| Campo | Tipo | Regra |
|---|---|---|
| id | uuid | Chave primária |
| professor_id | uuid → Professor | Obrigatório, dono do cadastro |
| nome | text | Obrigatório |
| celular | text | Contato para cobrança |
| email | text | Opcional |
| observacoes | text | Opcional |
| criado_em | timestamptz | Automático |

## 🧒 Aluno

| Campo | Tipo | Regra |
|---|---|---|
| id | uuid | Chave primária |
| professor_id | uuid → Professor | Obrigatório |
| responsavel_id | uuid → Responsável | Opcional (aluno adulto não tem). Irmãos apontam para o mesmo responsável |
| nome | text | Obrigatório |
| escola | text | Opcional |
| serie | text | Opcional |
| endereco | text | Local da aula, opcional |
| contato | text | Celular do próprio aluno, opcional |
| valor_aula | numeric(10,2) | Valor nominal da aula em R$, obrigatório |
| data_vinculo | date | Início com o professor |
| cobrar_falta | boolean | Padrão do aluno: falta desconta crédito ou não |
| ativo | boolean | Esconde ex-alunos sem apagar histórico. Padrão: true |
| limite_alerta | numeric(6,2) | Saldo que dispara o alerta. Padrão 1 |
| observacoes | text | Opcional |

> ⚠️ O **saldo de créditos NÃO é um campo**. É calculado pela soma dos lançamentos do aluno.

## 📚 Aula

| Campo | Tipo | Regra |
|---|---|---|
| id | uuid | Chave primária |
| professor_id | uuid → Professor | Obrigatório |
| aluno_id | uuid → Aluno | Obrigatório |
| data_hora | timestamptz | Data e hora da aula (campo simples, não FK) |
| duracao_min | integer | Opcional |
| disciplina | text | Matéria, ex.: Inglês, Matemática |
| conteudo | text | Resumo do que foi dado. O vocabulário em inglês entra aqui |
| status | enum | `realizada`, `cancelada`, `falta_aluno`, `remarcada` |
| creditos | numeric(6,2) | Quanto a aula consome. Padrão 1, aceita 0,5 |
| cobrar_falta | boolean | Opcional. Vazio = usa o padrão do aluno |
| remarcada_para_id | uuid → Aula | Liga a aula remarcada à nova |
| criado_em | timestamptz | Automático |
| atualizado_em | timestamptz | Quando a aula foi editada |

## 💰 Lançamento (livro-razão de créditos)

| Campo | Tipo | Regra |
|---|---|---|
| id | uuid | Chave primária |
| professor_id | uuid → Professor | Obrigatório |
| aluno_id | uuid → Aluno | Obrigatório, de quem é o saldo |
| aula_id | uuid → Aula | Opcional, preenchido em aula dada e estornos de aula |
| estorno_de_id | uuid → Lançamento | Opcional, aponta o lançamento que este anula |
| tipo | enum | `pagamento`, `aula`, `ajuste`, `estorno` |
| creditos | numeric(6,2) | Com sinal: + entra (pagamento), − sai (aula). Aceita 0,5 |
| valor_pago | numeric(10,2) | Dinheiro recebido, só em pagamento |
| valor_nominal | numeric(10,2) | Cópia do `valor_aula` do aluno nesse dia (snapshot) |
| data | date | Data do pagamento ou da aula |
| descricao | text | Ex.: "Pix de novembro" |
| comprovante_url | text | Arquivo do comprovante Pix |
| criado_em | timestamptz | Automático |

> 🔒 **Lançamento nunca é editado nem apagado.** Correções são feitas com novos lançamentos (estorno ou ajuste).

## 🔗 Relações

- Professor 1 → N Responsável, Aluno, Aula e Lançamento.
- Responsável 1 → N Aluno (irmãos compartilham o responsável).
- Aluno 1 → N Aula e 1 → N Lançamento.
- Aula 1 → N Lançamento (o desconto e seus estornos).
- Lançamento 1 → 1 Lançamento, pelo `estorno_de_id`.
- Aula 1 → 1 Aula, pelo `remarcada_para_id`.

## ⚖️ Regras de negócio

1. **Saldo = soma dos créditos dos lançamentos do aluno.** Pode ser **positivo** (o responsável pagou adiantado) ou **negativo** (ficou devendo aulas). Os créditos funcionam como um balanço.
2. **Pagamento:** o professor registra o Pix (com comprovante) e **informa quantos créditos ele vale**, mesmo que o valor fuja do nominal. Ex.: aula a R$100; Pix de R$300 = 3 créditos; Pix de R$280 também pode valer 3 créditos. O lançamento guarda `valor_pago` e `valor_nominal` do dia.
3. **Aula realizada:** ao registrar, o sistema cria **automaticamente** um lançamento tipo `aula` com −1 crédito (ou o valor do campo `creditos` da aula).
4. **Créditos decimais:** padrão 1 por aula; o professor só altera em casos especiais (aula de 30 min = 0,5; aula dupla = 2). Não há regra automática por duração por enquanto (pode ser adicionada depois sem mudar o banco).
5. **Edição de aula:** a aula pode ser editada depois (ex.: foi cancelada e o professor não registrou na hora). A edição **nunca apaga lançamento**:
   - realizada → cancelada: cria **estorno +1** apontando o lançamento original (`estorno_de_id`);
   - cancelada → realizada de novo: cria **novo lançamento −1**.
6. **Aviso de edição antiga:** editar aula com **mais de 60 dias** mostra um aviso antes de salvar.
7. **Falta do aluno:** desconta ou não conforme `cobrar_falta` do aluno; o professor pode mudar só naquela aula (`cobrar_falta` da aula).
8. **Aula remarcada:** status `remarcada`, ligada à nova aula por `remarcada_para_id`.
9. **Alerta de saldo baixo:** quando o saldo do aluno fica abaixo de `limite_alerta` (padrão 1 crédito), o professor é avisado para cobrar.
10. **Relatório de diferença:** mostra quanto o professor recebeu acima ou abaixo do nominal, por aluno e período. Só entram lançamentos tipo `pagamento`:

    `diferença = Σ valor_pago − Σ (créditos × valor_nominal)`

    Ex.: Pix de R$280 por 3 créditos com aula a R$100 → diferença de −R$20 (desconto concedido). R$320 por 3 créditos → +R$20.
11. **Receitas:** o sistema deve conseguir mostrar a receita real (dinheiro recebido) por mês e por aluno, separada da receita "esperada" pelo valor nominal.

### Exemplo de extrato de um aluno (aula a R$100)

| Data | Tipo | Créditos | Valor pago | Saldo após |
|---|---|---|---|---|
| 05/11 | pagamento | +3 | R$280 | 3 |
| 07/11 | aula | −1 | | 2 |
| 12/11 | aula | −1 | | 1 |
| 14/11 | estorno (aula de 12/11 cancelada) | +1 | | 2 |
| 19/11 | aula | −1 | | 1 |
| 21/11 | aula | −1 | | 0 |
| 26/11 | aula | −1 | | −1 (devendo 1 aula) |

## 🧪 Dados de teste

Existem registros fictícios de aulas (aulas 1 a 11) criados para testar relatórios: dinossauros, vulcões e terremotos, sistema solar, vida marinha, Egito Antigo, insetos e polinização, frações (matemática), contação de histórias (português), continentes e países (geografia), ritmo e instrumentos (música) e história do Brasil. Cada um tem resumo do conteúdo, jogo/atividade usada, vocabulário em inglês e observação sobre o desempenho do aluno. Quando formos criar o seed do banco, usar esse formato.

Exemplo real de registro de aula (referência de formato e dado de teste):

> **Aula 1:** Aluno aprendeu sobre dinossauros, espécies, o que comiam, onde viviam, curiosidades, descendentes e como foram extintos. A aula foi ministrada com a ajuda de um jogo interativo onde o aluno aprendia sobre os bichos e ainda como pronunciar palavras-chave em inglês relacionadas ao tema, como: herbivore, carnivore, meteor, nature, plants.
