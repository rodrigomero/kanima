# Sistema de design do Kanima

Fonte única das decisões visuais, para os dois devs e os dois Claudes. O sistema também existe como artefato no Claude (link privado do Rodrigo), mas **este arquivo é o que vale para o repositório**. Valores extraídos do CSS do protótipo (`prototipo/index.html`) e ajustados para contraste (ver "Ajustes").

## Princípios

- Ferramenta de trabalho calma, direta e confiável com dinheiro. Português do Brasil, tratando por "você".
- **Computador primeiro**, depois celular. Menu lateral de 210px; abaixo de 1100px vira faixa no topo e as colunas empilham.
- Cartões brancos com filete de 1px sobre fundo off-white. **Sem sombras**, exceto no login e no modal.
- Estado nunca só por cor: sempre uma palavra junto ("devendo aulas", "Sem registro").
- Ícones: família de linha única (ex.: Lucide), traço 1,75px, 20px, sempre com rótulo. Os emojis do protótipo são provisórios.

## Cores

| Token | Valor | Uso |
|---|---|---|
| `bg` | `#f6f5f2` | Fundo da página |
| `surface` | `#ffffff` | Cartões, tabelas, modais, campos |
| `ink` | `#1f2328` | Texto principal |
| `ink-muted` | `#626977` | Texto secundário |
| `line` | `#e5e3dd` | Filetes decorativos |
| `line-strong` | `#878b92` | Borda de campos (3,4:1) |
| `accent` / `accent-hover` / `accent-soft` / `on-accent` | `#2f6f5e` / `#285f50` / `#e3f0ec` / `#ffffff` | Marca, ação principal, estado bom, foco |
| `warn` / `warn-soft` | `#9a4a06` / `#fdf0dc` | Atenção (saldo baixo, falta) |
| `danger` / `danger-soft` | `#b42318` / `#fde8e6` | Perigo (saldo negativo, cancelar, erro) |
| `info` / `info-soft` | `#2b4a9b` / `#e8eefc` | Informação (aula agendada) |
| `plum` / `plum-soft` | `#8a3ea8` / `#f3e8f8` | Ajuste manual |
| `neutral-soft` | `#eeeeee` | Cancelada, remarcada |
| `notice` / `notice-line` / `notice-ink` / `notice-mark` | `#fff3cd` / `#e6c14d` / `#7a5b00` / `#d69e00` | Pendências (texto do contador: `ink`) |
| `hover`, `table-head`, `row-line`, `scrim` | `#f3f2ee`, `#faf9f6`, `#f0eee8`, `rgba(20,20,20,.4)` | Apoio |
| `aluno-1` a `aluno-10` (+ `-soft`) | ver abaixo | Cor de identificação de cada aluno |

Cores dos alunos: 1 `accent`, 2 `#b45309`, 3 `info`, 4 `plum`, 5 `danger`, 6 `#0e7490`, 7 `#a16207`, 8 `#4d7c0f`, 9 `#be185d`, 10 `#475569`; fundos `-soft` na mesma ordem: `accent-soft`, `warn-soft`, `info-soft`, `plum-soft`, `danger-soft`, `#e0f2f7`, `#fbf1d6`, `#eaf3d9`, `#fbe4ee`, `#e8ecf1`. O nome do aluno sempre aparece escrito junto da cor.

## Tipografia

Família: `system-ui, -apple-system, "Segoe UI", sans-serif` (sem arquivo de fonte).

| Estilo | Tamanho / linha / peso | Uso |
|---|---|---|
| `body` | 15 / 22 / 400 | Texto corrente |
| `body-small` | 13 / 18 / 400 | Metadados e avisos |
| `caption` | 12 / 16 / 400 | Selos e validação |
| `label` | 13 / 18 / 600 | Rótulo de campo, cabeçalho de tabela |
| `title-page` | 22 / 28 / 700 | Título de tela |
| `title-profile` | 24 / 30 / 700 | Nome na ficha |
| `title-section` | 17 / 24 / 600 | Seção e cartão |
| `figure` | 34 / 38 / 700 | Número do saldo |
| `logo` | 26 / 30 / 700 | Login e cadastro |

## Espaços, raios e sombra

- Espaços: 4, 6, 8, 12, 16, 20, 24 e 32px (`space-1` a `space-8`).
- Raios: 6 (chip), 8 (botão, campo, aviso), 10 (linha de ação), 12 (cartão, tabela), 14 (modal), 16 (login), 999 (selo).
- Sombra única: `0 10px 30px rgba(0,0,0,.06)` no login e no modal.

## Regras de uso

- Um botão primário por área. Rótulos em verbo no infinitivo ("Registrar pagamento").
- Campos: borda `line-strong`, rótulo acima, ajuda abaixo, erro em `danger` dizendo como corrigir.
- Foco: anel sólido de 2px em `accent`, com 2px de afastamento.
- Hover usa `hover`; desativado usa 50% de opacidade; aula realizada usa `ink-muted`; cancelada fica riscada.
- Números com vírgula decimal ("0,5 crédito"), datas "Ter, 01/12", valores "R$ 100,00".
- Erro de login sempre genérico: "Usuário ou senha incorretos."

## Componentes

Button, Field (e Check), Badge (e SaldoBadge), Notice, Card, Table, Modal, Toast, AulaChip, NavItem, ActionRow, Steps (e Progress) e SaldoBox. Mapas de status:
- Aula: agendada `info`, realizada `ok`, falta `warn`, cancelada e remarcada `neutral`.
- Lançamento: pagamento `ok`, aula `info`, estorno `warn`, ajuste `plum`.
- Saldo: em dia `ok`, abaixo do limite `warn`, negativo `danger`.

## Tela: Agenda (variação C, escolhida)

Redesenhada no Design com os componentes do sistema, em três variações (A semana e lista do dia, B dia em linha do tempo, C mistura). **A C é a adotada.**

- **Topo:** título, navegação de semana (Semana anterior, Próxima semana, Hoje), alternador "Semana e dia | Só a semana" e botão primário "Nova aula".
- **Semana:** seis colunas (seg a sáb) com chips de aula (`AulaChip`). O dia de hoje tem número em `accent`; o dia selecionado tem contorno de 2px em `accent`. O cabeçalho de cada dia é um botão que troca o dia mostrado embaixo. Aula passada sem registro usa `pending` (⏳ e contorno tracejado).
- **Dia selecionado:** linha do tempo por hora, com cartão grande por aula (barra lateral na cor do aluno, nome e horário, duração e créditos, `SaldoBadge`, `Badge` "Agendada" e os botões Realizada, Falta, Remarcar e Cancelar). Horário sem aula mostra "Livre".
- **Coluna à direita:** cartão "Resumo do dia" (aulas, créditos previstos, registradas) e cartão "Ações necessárias" com `ActionRow` (sem registro, saldo baixo, aniversário). A faixa amarela de pendência no topo deixa de existir: o contador do menu e este cartão a substituem.
- **Responsivo:** menu de 210px à esquerda; abaixo de 1100px o menu vira faixa e as colunas empilham.
- **Pendente:** versão "Só a semana" do alternador, versão de celular e escolha dos ícones.

## Tela: Ficha do aluno (variação B, com abas)

Redesenhada no Design com duas variações (A página única, B com abas). **A B é a adotada.**

- **Cabeçalho:** link "Voltar para Alunos", cor do aluno, nome, selo `Badge` "Ativa", escola, série, idade e "aluno desde". Ações: Editar dados, Desativar aluno e o botão primário "Registrar pagamento".
- **Faixa de resumo (4 cartões):** `SaldoBox`; próxima aula; resumo do mês (aulas, pagamentos, valor recebido e diferença para o nominal); responsável pagador (celular, forma de pagamento e dia de vencimento). O resumo do mês é calculado a partir dos lançamentos, sem campo novo no banco.
- **Abas:** Extrato de créditos (aberta por padrão), Horários fixos, Dados do aluno e Responsável. A aba ativa usa `accent` com sublinhado de 3px.
- **Extrato:** filtros por tipo (Tudo, Aulas, Pagamentos, Estornos e ajustes), botão "Ajuste manual", tabela com data, tipo (`Badge`), descrição, créditos, valor pago e saldo após cada lançamento, botão "Estornar" por linha e "Ver lançamentos anteriores". Créditos positivos em `accent`, negativos em `ink`, sempre com sinal. Aviso fixo: lançamentos nunca são editados nem apagados.
- **Pendente:** conteúdo das outras três abas, versão de celular e ícones.

## Ajustes em relação ao protótipo (por contraste, WCAG)

- `ink-muted` de `#6b7280` para `#626977` (4,4:1 para 5,1:1 sobre `bg`).
- `warn` de `#b45309` para `#9a4a06` no texto (4,5:1 para 5,6:1 sobre `warn-soft`); `#b45309` ficou só como cor do aluno 2.
- Borda de campos de `line` para `line-strong` (1,3:1 para 3,4:1).
- Contador de pendências com texto `ink` em vez de branco sobre `notice-mark` (2,4:1 para 6,6:1).
- Linhas de ação com selo de estado, em vez de borda colorida só de um lado.

## Pendências

Sem tema escuro nem de alto contraste; família de ícones a escolher; telas ainda não redesenhadas em alta fidelidade (Agenda, Alunos e ficha, Horários, Login).
