# Sistema de design do Kanima

Fonte única das decisões visuais, para os dois devs e os dois Claudes. O sistema e as telas também existem como artefatos no Claude (privados do Rodrigo, que precisa compartilhá-los para o Davi abrir), mas **este arquivo é o que vale para o repositório**. Os valores partem do protótipo (`prototipo/index.html`) e foram refeitos em cima da paleta escolhida, com contraste conferido (ver "Ajustes").

- Sistema de design (tokens e componentes): https://claude.ai/artifact/KvBtkTnWKEVekSQkxq198U
- Telas do MVP (12 artboards, na paleta final): https://claude.ai/artifact/78hVt7Cix4d7v3F8fWUd33

## Princípios

- Ferramenta de trabalho calma, direta e confiável com dinheiro. Português do Brasil, tratando por "você".
- **Computador primeiro**, depois celular. Menu lateral de 210px; abaixo de 1100px vira faixa no topo e as colunas empilham.
- **Largura máxima do conteúdo: 1230px**, centralizado na área à direita do menu (menu + conteúdo = os 1440px dos desenhos). Em telas mais largas sobra fundo creme dos lados; em telas menores nada muda.
- Cartões brancos com filete de 1px sobre fundo creme. **Sem sombras**, exceto no login e no modal.
- Estado nunca só por cor: sempre uma palavra junto ("devendo aulas", "Sem registro").
- Ícones: família **Iconoir** (pacote `iconoir-react`), de linha, traço 1,75px, 20px, sempre com o texto ao lado e decorativos (`aria-hidden`). O padrão vem do `IconoirProvider` em `main.tsx`. Onde aparecem: sino de notificações (`Bell`), menu e Meu perfil (Agenda `Calendar`, Alunos `Group`, Pagamentos `Wallet`, Relatórios `GraphUp`, Horários fixos `Clock`, Meu perfil `ProfileCircle`), avisos (`InfoCircle`, `WarningTriangle`, `WarningCircle`, `Hourglass`) e botões principais (`Plus` em Nova aula, Novo aluno e Novo horário; `HandCash` em Registrar pagamento). Os emojis do protótipo são provisórios.

## Paleta

Parte de quatro cores: **lavanda** `#F3E5F5`, **pêssego** `#FFE0B2`, **ciano** `#80DEEA` e **rosa claríssimo** `#FFEEFF`. Como pastel não serve de texto, há tons escuros de apoio: o roxo `accent-ink`, o teal `ok` e o marrom `notice-ink`. O fundo da página é um **creme derivado do pêssego** (`#FFF7EE`), escolhido entre três opções por ser menos rosado.

| Token | Valor | Uso |
|---|---|---|
| `bg` | `#fff7ee` | Fundo da página (creme) |
| `surface` | `#ffffff` | Cartões, tabelas, modais, campos |
| `ink` | `#261f2b` | Texto principal |
| `ink-muted` | `#6a5f73` | Texto secundário |
| `line` | `#ebddec` | Filetes decorativos |
| `line-strong` | `#85798a` | Borda de campos (4,1:1) |
| `accent` | `#ab47bc` | Roxo claro: preenchimento do botão principal, barra de progresso, dia selecionado. Texto branco (`on-accent`) sobre ele: 4,8:1 |
| `accent-hover` | `#9c27b0` | Botão principal em hover |
| `accent-ink` | `#7b1fa2` | Roxo escuro para o que se lê: links, item ativo do menu, avisos informativos, anel de foco |
| `accent-soft` | `#f3e5f5` | A lavanda: fundo do item ativo do menu e de avisos informativos |
| `on-accent` | `#ffffff` | Texto sobre `accent` |
| `ok` / `ok-soft` | `#00616b` / `#d6f4f8` | Estado bom (aula realizada, pagamento, saldo em dia) |
| `cyan` | `#80deea` | O ciano, só decorativo |
| `warn` / `warn-soft` | `#8d4a00` / `#fff0d9` | Atenção (saldo baixo, falta) |
| `danger` / `danger-soft` | `#b42318` / `#fde8e6` | Perigo (saldo negativo, cancelar, erro) |
| `info` / `info-soft` | `#6a1b9a` / `#f3e5f5` | Informação (aula agendada) |
| `plum` / `plum-soft` | `#a3185a` / `#fce4f3` | Ajuste manual |
| `neutral-soft` | `#eee8ef` | Cancelada, remarcada, trilha de progresso |
| `notice` / `notice-line` / `notice-ink` / `notice-mark` | `#ffe0b2` / `#e0a04a` / `#6b3a00` / `#ffb74d` | Pendências (texto do contador: `ink`) |
| `hover`, `table-head`, `row-line`, `scrim` | `#f3e5f5`, `#fbf4fc`, `#f2e8f3`, `rgba(38,31,43,.4)` | Apoio |
| `aluno-1` a `aluno-10` (+ `-soft`) | ver abaixo | Cor de identificação de cada aluno |

Cores dos alunos (10, sem vermelho nem verde, que lembram erro e aprovado): 1 `accent`, 2 `#b45309`, 3 `#00838f`, 4 `#ad1457`, 5 `#0e7490`, 6 `#a16207`, 7 `#be185d`, 8 `#475569`, 9 `#4f46e5` (índigo), 10 `#2563eb` (azul); fundos `-soft` na mesma ordem, 50% mais claros que os tons da paleta: `#f9f2fa`, `#fff0d8`, `#eafafc`, `#fef2f9`, `#f0f8fb`, `#fdf8ea`, `#fdf2f6`, `#f4f6f8`, `#f2f2fd`, `#eff5ff`. O nome do aluno sempre aparece escrito junto da cor.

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

- Um botão primário por área, com texto branco sobre `accent`. Rótulos em verbo no infinitivo ("Registrar pagamento").
- Texto, links e item ativo do menu em roxo usam **`accent-ink`**, nunca `accent` (o roxo claro não tem contraste de texto sobre a lavanda).
- Campos: borda `line-strong`, rótulo acima, ajuda abaixo, erro em `danger` dizendo como corrigir.
- Foco: anel sólido de 2px em `accent-ink`, com 2px de afastamento.
- Hover usa `hover`; desativado usa 50% de opacidade; aula realizada usa `ink-muted`; cancelada fica riscada.
- Números com vírgula decimal ("0,5 crédito"), datas "Ter, 01/12", valores "R$ 100,00".
- Erro de login sempre genérico: "Usuário ou senha incorretos."

## Componentes

Button, Field (e Check), Badge (e SaldoBadge), Notice, Card, Table, Modal, Toast, AulaChip, NavItem, ActionRow, Steps (e Progress) e SaldoBox. Mapas de status:
- Aula: agendada `info`, realizada `ok`, falta `warn`, cancelada e remarcada `neutral`.
- Lançamento: pagamento `ok`, aula `info`, estorno `warn`, ajuste `plum`.
- Saldo: em dia `ok`, abaixo do limite `warn`, negativo `danger`.
- Botão de perigo (`danger`, ex.: Cancelar): contorno e texto `danger` em negrito, fundo `danger-soft` no hover.
- `Badge outline`: fundo branco, borda de 1,5px e texto na cor do tom, com ícone opcional. Usado no status da aula sobre o fundo colorido do cartão (Sem registro com ampulheta, Agendada com calendário, Realizada, Falta, Cancelada, Remarcada).

## Telas do MVP

Redesenhadas no Design, com os componentes do sistema e a paleta final. As variações descartadas ficaram no canvas anterior ("Kanima · Agenda e ficha do aluno").

| Linha | Telas |
|---|---|
| Acesso | Entrar, Criar conta, Recuperar senha |
| Dia a dia | Agenda, Boas-vindas (conta nova), Sino de notificações (balão, em todas as telas) |
| Cadastros | Alunos (lista), Ficha do aluno, Horários fixos |
| Conta e janelas | Meu perfil, Registrar pagamento, Registrar aula |

Sem desenho próprio, mas já implementadas no padrão do sistema: Pagamentos e Relatórios (visual aprovado pelas capturas do PR #32), as outras abas da ficha e as janelas de Falta, Remarcar e Cancelar (textos do protótipo). Ainda sem desenho: a versão de celular (hoje só o responsivo básico).

### Agenda (variação C, escolhida)

Em três variações (A semana e lista do dia, B dia em linha do tempo, C mistura). **A C é a adotada.**

- **Topo:** título, navegação de semana (Semana anterior, Próxima semana, Hoje), alternador "Semana e dia | Só a semana" e botão primário "Nova aula".
- **Semana:** seis colunas (seg a sáb) com chips de aula (`AulaChip`). O dia de hoje tem o número em `accent`; o dia selecionado tem contorno de 2px em `accent`. O cabeçalho de cada dia é um botão que troca o dia mostrado embaixo. Aula passada sem registro usa `pending` (⏳ e contorno tracejado).
- **Dia selecionado:** linha do tempo por hora, com cartão grande por aula (barra lateral na cor do aluno, nome e horário, duração e créditos, `SaldoBadge`, selo de status com contorno (`SeloDaAula`) e os botões Realizada, Falta, Remarcar e Cancelar). Horário sem aula mostra "Livre".
- **Resumo do dia:** faixa horizontal acima do dia selecionado, com o título e, na mesma linha, Aulas, Créditos previstos e Registradas (quebra a linha em telas estreitas). O dia ocupa a largura toda; não há coluna à direita nem cartão de ações. As pendências ficam no sino do topo, que substitui a faixa amarela e o contador do menu.
- **Só a semana:** grade de horários, com os dias em colunas e as horas em linhas (sempre das 8h às 19h, estendendo se alguma aula sair desse horário). A altura de cada hora se ajusta para a grade caber inteira na tela (entre 40 e 96px); cada bloco mostra o nome e, se couber, o horário com a duração e o selo. Sem espaço para o selo, aparece só o ícone do status (círculo branco com borda na cor do status) ao lado do nome. Mouse ou foco num bloco abre um balão branco com nome, dia, horário, duração e selo; cada aula ocupa a altura da sua duração (nome, horário, duração e selo) e aulas no mesmo horário dividem a largura. Clicar numa aula ou no dia abre esse dia em "Semana e dia". Abaixo de 700px, mostra a lista por dia.

### Sino de notificações

- **Posição:** canto superior direito do conteúdo, em todas as telas logadas, numa faixa própria (não flutua sobre o conteúdo).
- **Contador:** selo em `accent-ink` com o total de pendências; some quando é zero. O total também vai no rótulo do botão ("Notificações, 3 pendências").
- **Balão:** abre para baixo, alinhado à direita, com até 460px (no celular, a largura da tela menos as margens), título e botão de fechar.
- **Abas:** Sem registro, Saldo e Aniversários, com contadores; abre na primeira que tiver itens. Cada item é um `ActionRow` com todos os botões; a lista rola por dentro. Aba vazia mostra "Tudo em dia!" (`CheckCircle` em `ok`).
- **Foco e fechamento:** ao abrir, o foco vai para o balão. Esc e o botão de fechar devolvem o foco ao sino. Também fecha ao clicar fora, ao mudar de tela e ao abrir a janela de uma ação.

### Alunos (lista)

Redesenhada em 2026-12-03 a partir de uma proposta do Claude, aprovada pelo Rodrigo como estava.

- **Topo:** título com a contagem de ativos e o botão primário "Novo aluno". Abaixo, a busca (aluno, responsável ou escola), os filtros em botões com contador (Ativos, Saldo para cobrar, Aniversário perto, Inativos) e o "Ordenar" (Precisam de atenção, Nome, Próxima aula, Saldo).
- **Aviso de saldo:** caixa `warn` acima da lista. Com um aluno abaixo do limite, diz o nome e o saldo e oferece "Registrar pagamento"; com vários, oferece "Ver só eles" (liga o filtro).
- **Linha do aluno:** avatar redondo com a inicial na cor do aluno, nome (link para a ficha), selo de aniversário (`BirthdayCake`), detalhes (escola, série, horários fixos resumidos e valor da aula); responsável com o celular como link do WhatsApp (`Whatsapp`, em `ok`); próxima aula ("Hoje" em `accent-ink`, "Amanhã" ou "Ter, 08/12", com hora e duração); saldo grande com "em dia", "abaixo do limite" (`warn`) ou "negativo" (`danger`); botão "Pagamento" e menu "⋯" (Ver extrato, Editar dados, Desativar aluno). Quem está abaixo do limite tem faixa `notice-line` à esquerda e fundo `warn-soft` em degradê. Clicar na linha abre a ficha.
- **Rodapé:** quantidade de alunos e o total de créditos pagos e ainda não usados.
- **Tamanhos:** entre 701 e 1180px some a coluna do responsável; no celular, cada aluno vira um cartão (saldo à direita, próxima aula no meio, responsável e ações embaixo) e o "Ordenar" some.

### Ficha do aluno

Redesenhada em 2026-12-03 a partir de uma proposta do Claude (substitui a variação B, com o Extrato aberto primeiro).

- **Coluna do perfil (300px, à esquerda, fixa ao rolar):** avatar com a inicial na cor do aluno, nome, selo Ativo/Inativo, série, escola, idade, próximo aniversário ("faz 10 em 12/03") e "desde". **Cuidados** (restrições) numa caixa `warn` logo abaixo. Botão "Editar dados" e menu "⋯" (Desativar/Reativar aluno). Blocos: **Para as aulas** (temas em etiquetas `accent-soft`, separados por vírgula no cadastro; objetivo, local, contato e observações, só os preenchidos), **Responsável pagador** (nome, celular, forma de pagamento e vencimento; botões WhatsApp e E-mail; "Editar"; "Também paga por" com links) e **Combinado** (valor da aula, se a falta desconta e o limite do aviso).
- **Topo do conteúdo:** "Nova aula" (abre a janela da Agenda já com o aluno) e o primário "Registrar pagamento".
- **Três cartões:** **Saldo** em fundo degradê no tom do saldo (`ok`, `warn`, `danger`), número grande, estado ("Em dia.", "Abaixo do limite.", "Devendo aulas.") e até quando o saldo dá ("Dá para 3 aulas, até Ter, 15/12", descontando antes as aulas sem registro); **Próxima aula** e a seguinte; **Mês** com setas ‹ › (aulas dadas, faltas, valor recebido e diferença para o nominal).
- **Abas:** **Aulas** (padrão, com contador de aulas sem registro em `notice-mark`), **Extrato de créditos** e **Horários fixos**, com ícone. A aba fica na URL (`?aba=extrato`).
- **Aba Aulas:** "Próximas" em até 4 blocos tracejados (link para o dia na Agenda; selo `warn` "sem crédito" nas que o saldo não cobre). "Já aconteceram" com filtros (Todas, Realizadas, Faltas, Canceladas e remarcadas) e uma linha por aula: data grande, dia e hora, `SeloDaAula`, disciplina e duração, o conteúdo (ou o motivo, ou "Remarcada para…"), "Alterar registro" e os créditos à direita ("−1 crédito", "não descontou" ou "—"). Aula sem registro tem faixa `notice-line` e os botões Realizada, Falta, Remarcar e Cancelar. "Ver aulas anteriores" carrega de 20 em 20.
- **Extrato e Horários fixos:** iguais aos de antes.
- **Tamanhos:** até 1180px o perfil vira uma faixa no topo, em três colunas (quem é; para as aulas e combinado; responsável). No celular, a faixa mostra só quem é e o responsável, com "Mais dados do aluno" para abrir o resto; os cartões ficam com o saldo na largura toda e os outros dois lado a lado, seguidos dos botões.

## Ajustes em relação ao protótipo (contraste, WCAG)

- Paleta trocada pela baseada em lavanda, pêssego, ciano e rosa; fundo creme `#FFF7EE`.
- O **roxo da marca foi dividido em dois**: `accent` (claro, `#ab47bc`) para preencher o botão e `accent-ink` (escuro, `#7b1fa2`) para texto, links e foco. Foi escolhido entre três opções, e o `#ab47bc` é o roxo mais claro que ainda mantém o texto branco legível (4,5:1).
- O **estado bom deixou de usar a cor da marca**: passou para o teal `ok`.
- Texto secundário, atenção (`warn`) e borda de campos (`line-strong`) ajustados para ao menos 4,5:1 (texto) e 3:1 (bordas).
- Contador de pendências com texto `ink` em vez de branco sobre `notice-mark` (2,4:1 para 9,2:1).
- Linhas de ação com selo de estado, em vez de borda colorida só de um lado.

## Pendências

Sem tema escuro nem de alto contraste; versão de celular desenhada. No sistema há um token `rose` (`#ea8484eb`, sem uso nem descrição) que alguém adicionou: remover ou documentar.
