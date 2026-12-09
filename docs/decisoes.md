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
**Decisão:** todo o contexto do projeto para o Claude fica no repo (`CLAUDE.md` + `docs/`), atualizado por commits. Fatos do projeto não ficam só na memória pessoal do Claude. Há um diário de passagem de bastão (`docs/progresso.md`), skills compartilhadas (`/inicio-de-sessao`, `/registrar-decisao`, `/fim-de-sessao`) e um hook que avisa no início da sessão se a branch está atrás do GitHub.
**Motivo:** cada dev usa sua própria conta Claude, e conversa e memória não são compartilhadas entre elas; o git é o único canal comum.

### Stack: Supabase + Vite + React + TypeScript
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:**
- Backend: **Supabase** (PostgreSQL + Auth + Storage + Edge Functions), sem servidor próprio.
- Front: **Vite + React + TypeScript** (SPA), falando direto com o Supabase.
- Login: **Supabase Auth** (e-mail/senha).
- Comprovantes Pix: **Supabase Storage**.
- Regras de negócio críticas (ex.: aula realizada gera lançamento de crédito) ficam em **funções SQL** no banco, dentro de transação.
- Hospedagem do front: **Cloudflare Pages (plano gratuito)** por enquanto, a ser **revisada antes do lançamento**. A troca é simples (SPA estático): basta reconectar o repositório, copiar as variáveis de ambiente, apontar o domínio e atualizar as URLs permitidas no Supabase Auth.
- Região do projeto Supabase: **South America (São Paulo)**, para reduzir a latência das consultas.
- Para manter a troca fácil: não usar recursos exclusivos da hospedagem (como funções serverless dela); toda a parte de servidor fica no Supabase.
**Motivo:** o modelo já é PostgreSQL com UUID e RLS, que o Supabase usa nativamente; login e arquivos vêm prontos, o que acelera o trabalho de uma dupla. React já é familiar à dupla; Vite basta porque o Kanima é um painel logado, sem necessidade de SEO. TypeScript ajuda a evitar erros em valores monetários e créditos decimais.
**Alternativa descartada:** Next.js. Daria código de servidor em TypeScript, páginas públicas e uma camada extra de segurança, mas traz mais complexidade (Server Components, login do Supabase entre navegador e servidor) e hospedagem mais atrelada à Vercel. O bot de WhatsApp roda em Edge Function, e o acesso de responsáveis é só ideia distante, então nenhum dos dois exige Next hoje. Trocar depois é possível: os componentes e as chamadas ao Supabase se reaproveitam, e só mudam rotas e login.

### Planos futuros (ainda não decididos)
**Data:** 2026-12-01 · **Autor:** Rodrigo
- **Bot de WhatsApp** para receber comprovantes e pedir informações sobre os alunos, via Edge Function do Supabase. Falta decidir entre a API oficial da Meta e soluções não oficiais (risco de bloqueio do número).
- **Acesso dos responsáveis:** é só uma ideia distante, **fora da premissa atual**. Por enquanto, responsáveis continuam sem login. Se virar escopo, será uma decisão nova (exigiria novas regras de acesso).

### Aulas recorrentes: tabela Horário + status `agendada`
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** nova tabela **Horário** (horário fixo semanal por aluno) e, na tabela Aula, o status `agendada` e os campos `horario_id` e `ocorrencia_em`, com restrição única em (`horario_id`, `ocorrencia_em`). Uma função SQL gera as aulas `agendada` das próximas 4 semanas ao abrir a agenda. Aulas da série são canceladas, nunca apagadas. Alterar um horário só afeta as aulas futuras `agendada`.
**Motivo:** vários alunos têm aulas recorrentes, e a agenda precisa listar aulas futuras para o professor marcar como realizadas. A restrição usa `ocorrencia_em` (e não `data_hora`) para que mover uma aula não faça a geração criar outra no horário original, e para não bloquear aulas criadas à mão. Modelo alterado com confirmação do usuário.

### Tabela Professor integrada ao Supabase Auth
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** o campo `senha_hash` saiu da tabela Professor. O `id` do Professor é o mesmo do usuário em `auth.users` do Supabase Auth, que guarda a senha. O campo `email` continua na tabela como cópia do e-mail do Auth.
**Motivo:** consequência da escolha do Supabase Auth; evita guardar senha ou hash duas vezes e mantém o id do professor igual ao do login para o RLS (`professor_id = auth.uid()`).

### Login por nome de usuário (ou e-mail)
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** o professor escolhe um **nome de usuário** e entra com ele ou com o e-mail, mais a senha. A tabela Professor ganha o campo `usuario` (obrigatório, único, só letras sem acento e números, 3 a 30 caracteres, guardado em minúsculas). Uma Edge Function converte usuário em e-mail e conclui o login no Supabase Auth, com erro sempre genérico. O e-mail continua obrigatório no cadastro.
**Motivo:** o Supabase Auth só aceita e-mail + senha, mas o professor prefere um usuário próprio. O e-mail real é mantido para a recuperação de senha; a alternativa de e-mail falso por usuário foi descartada porque impediria a recuperação. O erro genérico evita revelar quais usuários existem.

### Commits com gitmoji
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** as mensagens de commit começam com um gitmoji seguido do tipo (ex.: `📝 docs:`, `✨ feat:`, `🐛 fix:`, `🗃️ db:`). Vale para os dois devs e para os dois Claudes. A lista de emojis está no `CLAUDE.md`.
**Motivo:** deixar o histórico mais fácil de ler e padronizado entre Davi e Rodrigo.

### Motivo na aula e registro de aula esquecida
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** a tabela Aula ganha o campo opcional `motivo` (texto), usado em falta, cancelamento e remarcação. Aula esquecida: a da série fica `agendada` e aparece como "sem registro"; a que nunca foi cadastrada pode ser criada já como `realizada` ou `falta_aluno`, com a data real e lançamento nessa data, avisando se já existe aula agendada do aluno no dia. Modelo alterado com confirmação do usuário.
**Motivo:** guardar por que a aula não aconteceu (e quem cancelou) e tornar fácil corrigir esquecimentos sem duplicar aulas nem distorcer o extrato.

### Novos atributos de Aluno e Responsável, e aviso de aniversário
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** campos opcionais novos. **Aluno:** `data_nascimento`, `temas_interesses`, `objetivo`, `restricoes`. **Responsável:** `forma_pagamento` e `dia_vencimento`. Quem tem `data_nascimento` gera um aviso de aniversário na aba Notificações (no dia e nos 7 dias anteriores, dispensável). Modelo alterado com confirmação do usuário.
**Motivo:** o professor quer conhecer melhor o aluno (idade, interesses, objetivo, cuidados), planejar aulas temáticas e lembrar aniversários. Forma de pagamento e vencimento ficam no Responsável porque irmãos compartilham o mesmo responsável e o mesmo combinado, evitando preencher e divergir em dois lugares. Texto livre foi escolhido para não limitar o jeito de cada professor.

### Alterar e encerrar horário fixo: ajustar no lugar, nunca apagar
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** ao alterar um horário fixo, as aulas `agendada` futuras dele são **ajustadas no lugar** (e não regeradas); se cair em data passada, a aula é mantida. Ao encerrar (`vigente_ate`), as aulas `agendada` depois da data viram `cancelada` com motivo "horário fixo encerrado". Conflito com outro aluno só avisa, não bloqueia. Isso corrige o texto da regra 14 e acrescenta a regra 15 no `banco.md`; a estrutura do banco não mudou.
**Motivo:** ajustar no lugar combina com a regra de que aula da série nunca é apagada, preserva o histórico e evita que a geração recrie aulas.

### Telas do MVP: escolhas de interface
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** protótipo clicável em `prototipo/index.html` (HTML único, sem código do app final). Tela inicial: **Agenda** (semana + lista do dia). **Computador primeiro**. A aba **Notificações** reúne as ações necessárias (aulas sem registro, saldos para cobrar e aniversários). Cadastro exige **confirmação de e-mail**; senha com no mínimo 8 caracteres; erro de login sempre genérico, com limite após 5 tentativas; recuperação de senha sem revelar quem tem conta. Conta nova começa vazia, com guia de boas-vindas de 4 passos. Existe tela de perfil (dados da conta e troca de senha; troca de e-mail exige confirmação do novo).
**Motivo:** validar o fluxo com os dois devs antes de escrever o app; a agenda é o que o professor mais usa no dia a dia, e concentrar o que está pendente numa aba única evita esquecimentos.

### Sistema de design do Kanima
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** o visual do app segue o sistema de design descrito em `docs/design.md` (tokens de cor, texto, espaços e raios, componentes e regras de uso), extraído do protótipo e com valores ajustados por contraste. Só tema claro por enquanto; ícones de linha (família a escolher) no lugar dos emojis do protótipo; sem sombras, exceto login e modal.
**Motivo:** manter as telas coerentes entre Davi e Rodrigo sem rediscutir cor tela por tela, garantir contraste legível (WCAG) e ter uma base pronta para virar componentes do app em React.

### Agenda: variação C (semana no topo, dia embaixo)
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** a tela Agenda adota a variação **C**: a semana em chips no topo, servindo de seletor do dia, e o dia selecionado em linha do tempo logo abaixo, com resumo do dia e ações necessárias na coluna da direita. A faixa de pendência do topo sai da Agenda. O detalhe está em `docs/design.md`. As variações A (semana e lista do dia) e B (só dia em linha do tempo) foram descartadas.
**Motivo:** a A dá a visão da semana mas deixa a resolução de pendências para outra aba; a B resolve o dia mas perde a semana. A C reúne as duas e deixa o professor ver a semana, trabalhar o dia e resolver pendências numa tela só.

### Ficha do aluno: variação B (com abas)
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** a ficha do aluno adota a variação **B**: faixa de resumo no topo (saldo, próxima aula, resumo do mês e responsável pagador) e abas Extrato de créditos, Horários fixos, Dados do aluno e Responsável, com o extrato aberto por padrão e filtros por tipo. O detalhe está em `docs/design.md`. A variação A (página única) foi descartada.
**Motivo:** o extrato cresce com o tempo e precisa de largura; as abas o deixam respirar, e a faixa de resumo já responde às perguntas de sempre (quanto deve, quando é a próxima aula, como o responsável paga), deixando os dados menos usados a um clique.

### Paleta de cores e roxo do botão
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** a interface troca a paleta verde por uma baseada em quatro cores escolhidas pelo Rodrigo (lavanda `#F3E5F5`, pêssego `#FFE0B2`, ciano `#80DEEA` e rosa `#FFEEFF`), com fundo creme `#FFF7EE` (escolhido entre três opções por ser menos rosado). O roxo da marca fica claro no botão (`accent` `#AB47BC`, texto branco) e escuro no que se lê (`accent-ink` `#7B1FA2`: links, item ativo do menu, avisos e foco). O estado bom (realizada, pagamento, saldo em dia) passa a usar o teal `ok` `#00616B`. Os valores completos estão em `docs/design.md`, que também lista as 12 telas do MVP redesenhadas nessa paleta.
**Motivo:** o Rodrigo quis um visual mais leve e próximo da paleta escolhida. Pastel não tem contraste para texto, então a marca foi dividida em um tom claro para preenchimento e um escuro para leitura; o `#AB47BC` é o roxo mais claro que ainda mantém o texto branco legível (4,8:1). O estado bom saiu da cor da marca para o roxo ficar só em ação e navegação.

### Plano de implementação e decisões técnicas da fase de código
**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** a implementação segue `docs/plano-implementacao.md`, em 16 etapas: o Sonnet implementa uma etapa por vez em PR próprio e o Opus revisa antes do merge. Decisões tomadas para o código:
- Banco de desenvolvimento: **Supabase local com Docker**; a nuvem só na publicação.
- Formulário "Registrar aula": só resumo do conteúdo e créditos (os campos "Jogo ou atividade" e "Observação" do desenho saem).
- Aviso de aniversário dispensado: guardado no navegador, sem tabela nova.
- Escopo: as 12 telas do MVP mais uma lista de Pagamentos e o relatório de diferença (regras 10 e 11).
- Toda escrita em aula, lançamento e horário passa por funções SQL; chaves compostas `(id, professor_id)` impedem referenciar dados de outro professor.
- Estorno pela ficha só em pagamento e ajuste; lançamento de aula se corrige mudando o status da aula. Relatório de diferença ignora pagamentos estornados.
- Fuso único `America/Sao_Paulo`; padrões do aluno: `cobrar_falta` falso, `limite_alerta` 1, `data_vinculo` hoje.
- Detalhes (comprovantes, cor do aluno, botão "Parabenizar", dias da agenda, limite de tentativas de login) na seção 3 do plano.
**Motivo:** o Rodrigo usa o Opus para planejar e revisar e o Sonnet para implementar; um plano detalhado, com contrato do banco e critérios de aceite por etapa, evita que o Sonnet invente regra ou altere o modelo. As quatro primeiras decisões foram escolhidas pelo Rodrigo; as demais preenchem lacunas entre as telas e o banco sem mudar o modelo.

### CI com clone manual (repositório SHA-256) e ferramentas do esqueleto
> ⚠️ A parte do clone manual foi substituída em 2026-12-03 pela migração para SHA-1 (ver "Repositório migrado para SHA-1").

**Data:** 2026-12-01 · **Autor:** Rodrigo
**Decisão:** como o repositório usa o formato de hash SHA-256, a CI não usa o `actions/checkout` (que só funciona com SHA-1) e faz um `git clone` manual pelo nome da branch; a CLI do Supabase na CI é fixada na mesma versão da máquina (3.5.0). No esqueleto, ficaram as ferramentas que vieram com os templates atuais: `oxlint` no lugar do ESLint e `supabase/config.jsonc` no lugar do `config.toml`.
**Motivo:** converter o repositório para SHA-1 exigiria criar outro repositório e migrar o histórico; o clone manual resolve sem custo. Fixar a versão da CLI evita que uma atualização quebre a CI sem mudança no código.

### Conferência visual nas resoluções comuns
**Data:** 2026-12-02 · **Autor:** Rodrigo
**Decisão:** toda tela nova ou mudança em componente visual é conferida no navegador antes do PR, em 1366×768 (notebook, medida principal), 1920×1080, 1024×768 (abaixo do ponto de quebra de 1100px) e 375×812 (celular, só para garantir que nada estoura a largura enquanto o layout próprio não existe), com capturas anexadas ao PR. O 1440×900 dos desenhos serve só para comparar. Detalhe na regra de ouro 15 e na seção 6.1 do plano.
**Motivo:** os desenhos foram feitos em 1440×900, mas o professor usa a tela do próprio computador. Na conferência das Etapas 6 e 7, a janela "Novo aluno" em 1366×768 escondia o botão Salvar no fim da rolagem, algo que não aparecia no tamanho dos desenhos.

### Largura máxima do conteúdo
**Data:** 2026-12-02 · **Autor:** Rodrigo
**Decisão:** a área de conteúdo das telas logadas tem largura máxima de 1230px, centralizada à direita do menu lateral (210px + 1230px = 1440px, o tamanho dos desenhos). Abaixo disso, nada muda. Escolhida entre três opções vistas em 1920×1080 (1230px, 1070px e tela toda).
**Motivo:** em monitor Full HD a tabela de Alunos esticava e as colunas ficavam longe do nome do aluno, difíceis de seguir na linha. Com o limite, qualquer monitor mostra a proporção dos desenhos aprovados, e a Agenda (seis dias e coluna lateral) continua com espaço.

### Visual de Pagamentos e Relatórios aprovado pelas capturas
**Data:** 2026-12-02 · **Autor:** Rodrigo
**Decisão:** as telas Pagamentos (visão do mês com cartões Recebido, Esperado e Diferença, e tabela de pagamentos) e Relatórios (diferença por aluno com total e receita por mês, com atalhos de período) ficam como implementadas na Etapa 13, sem desenho próprio. "Últimos 3 meses" vai do dia 1 do mês mais antigo até hoje; a janela de pagamento dessa tela lista só alunos ativos.
**Motivo:** o plano previa montá-las com os componentes do sistema e aprovar pelas capturas do PR (#32); o Rodrigo aprovou.

### Testes de ponta a ponta fora da CI e capturas em branches só de imagens
**Data:** 2026-12-02 · **Autor:** Rodrigo
**Decisão:** os testes de ponta a ponta (`npm run e2e`, Playwright) rodam só localmente, fora do `npm test` e da CI, e recriam o banco local com a demonstração. As capturas da conferência visual de cada PR ficam numa branch só de imagens (`rodrigo/etapa-NN-capturas`), que não entra na `main` e não deve ser apagada.
**Motivo:** os e2e precisam de Docker, Supabase local e das Edge Functions servidas, o que a CI ainda não tem. Guardar as imagens fora da `main` evita pesar o repositório, mas os links dos PRs dependem dessas branches.

### Repositório migrado para SHA-1
**Data:** 2026-12-03 · **Autor:** Rodrigo (aprovado pelo Davi)
**Decisão:** o código passa a morar num repositório novo em SHA-1, `rodrigomero/kanima` (privado, com o Davi como colaborador), com todo o histórico e as branches convertidos pelo `git fast-export | git fast-import`. O antigo `davicalheiros/Proj-Kanima` (SHA-256) fica **arquivado**, não apagado, porque os PRs #1 a #34 e os links das capturas continuam lá. A CI volta a usar o `actions/checkout`.
**Motivo:** várias ferramentas não suportam SHA-256, entre elas a integração Git do Cloudflare Pages e o `actions/checkout`. Migrar agora, antes da publicação, evita o plano B (publicar pelo `wrangler` na CI) e remendos futuros. Os hashes dos commits mudam, então referências antigas a hash só valem no repositório arquivado.

### Cloudflare Pages ligado ao GitHub e conta de teste na nuvem
**Data:** 2026-12-03 · **Autor:** Rodrigo
**Decisão:** o front é publicado pelo Cloudflare Pages ligado direto ao `rodrigomero/kanima` (o app do GitHub só enxerga esse repositório): cada merge na `main` publica em https://kanima.pages.dev, com `NODE_VERSION=24` e a chave **publishable** (`sb_publishable_`) do Supabase. Contas de teste na nuvem só pelo `npm run seed:nuvem`, que pede usuário, e-mail e senha na hora (a senha não aparece nem fica salva) e recusa a senha da demonstração local; o `seed:demo` continua só local por padrão.
**Motivo:** com o repositório em SHA-1, a integração do Git dispensa o `wrangler` na CI. A conta de teste com dados da demonstração permite percorrer o app publicado atrás de erros sem criar na nuvem uma conta com senha conhecida. As contas de teste ficam no banco de produção: apagar em Authentication → Users antes do lançamento.

### Foco em construir a aplicação; lançamento no backlog
**Data:** 2026-12-03 · **Autor:** Rodrigo
**Decisão:** a Etapa 15 fecha com o app no ar em https://kanima.pages.dev, só para a dupla testar. SMTP próprio, domínio próprio, proteção contra tentativas de senha (o teste do limite foi feito, e o resultado está no backlog) e limpeza das contas de teste vão para o `docs/backlog.md`, na seção "Antes do lançamento", e não devem ser lembrados a cada sessão. A prioridade agora é construir e solidificar a aplicação.
**Motivo:** o lançamento para professores de fora só vai acontecer depois de a aplicação estar mais madura. Esses itens só fazem diferença com clientes reais. O teste manual na URL publicada e o percurso na conta de teste não acharam erros.

### Família de ícones: Iconoir
**Data:** 2026-12-03 · **Autor:** Rodrigo
**Decisão:** o Kanima usa os ícones **Iconoir** (`iconoir-react`), de linha, com traço 1,75px e 20px, sempre ao lado do texto e escondidos dos leitores de tela. Entram no menu e no Meu perfil, nos quatro tipos de aviso e nos botões principais (Nova aula, Novo aluno, Novo horário e Registrar pagamento). Em Relatórios, o ícone é o `GraphUp`, porque o Iconoir não tem um gráfico de barras sem moldura.
**Motivo:** escolhido pelo Rodrigo depois de comparar, numa prévia com o menu, os avisos e os botões do Kanima, sete opções: Lucide, Phosphor regular e duotone, Tabler, Heroicons, Material Symbols Rounded e Iconoir. É fino e minimalista, combina com a tipografia, e o pacote aumentou o site em só cerca de 3 KB compactados.

### Cores dos alunos mais leves, sem vermelho nem verde
**Data:** 2026-12-03 · **Autor:** Rodrigo
**Decisão:** os fundos dos blocos de aula ficam 50% mais claros, e a cor forte (barra lateral e ponto) continua igual. Vermelho e verde saem das cores dos alunos, substituídos por índigo e azul, mantendo 10 cores (`corDoAluno` segue com `% 10`, então cada aluno mantém o número da cor que já tinha).
**Motivo:** os fundos fortes pesavam na agenda. Vermelho e verde lembram os avisos de erro ou cancelamento e de aprovado, e um aluno pintado com essas cores parecia ter um problema ou um status.

### Ajustes na Agenda: Cancelar, selo de status, Ações necessárias e "Só a semana"
**Data:** 2026-12-03 · **Autor:** Rodrigo
**Decisão:** quatro mudanças na Agenda, escolhidas numa página de opções:
- **Botões de perigo** (`variant="danger"`, como Cancelar) com contorno vermelho: borda e texto `danger`, negrito, e fundo `danger-soft` no hover. Vale para todos os botões de perigo do app.
- **Selo de status da aula** com fundo branco, borda e texto na cor do status e um ícone (ampulheta em Sem registro, calendário em Agendada etc.). Fica no novo `Badge outline` e no componente `SeloDaAula`.
- **Ações necessárias** com abas por tipo (Sem registro, Saldo, Aniversários, cada uma com contador) e lista de altura limitada que rola por dentro. Some o limite de 5 itens; "Ver todas" continua levando a Notificações. Aba vazia mostra "Tudo em dia!" com uma frase própria (ex.: "Todas as aulas que já passaram estão registradas."), e sem nenhuma ação o cartão mostra "Pendências concluídas! Nada a fazer por aqui.".
- **"Só a semana"** vira uma grade de horários: dias em colunas, horas em linhas (sempre das 8h às 19h, estendendo se alguma aula sair desse horário), cada aula com a altura da sua duração, mostrando o nome e, se couber, o horário, a duração e o selo; quando o selo não cabe, só o ícone do status aparece ao lado do nome. Passar o mouse (ou o foco do teclado) num bloco abre um balão com nome, dia, horário, duração e status. A grade cabe inteira na altura da tela. Aulas no mesmo horário dividem a largura. Clicar numa aula ou no dia abre esse dia em "Semana e dia". Abaixo de 700px de largura, a grade não cabe e o modo mostra a lista por dia.
**Motivo:** o Cancelar não parecia uma ação de cancelamento; o selo sumia sobre o fundo colorido do cartão; o cartão de ações crescia para baixo e saía da tela; e "Só a semana" só escondia o resto, sem aproveitar o espaço.

### Nova lista de Alunos
**Data:** 2026-12-03 · **Autor:** Rodrigo
**Decisão:** a lista de Alunos foi redesenhada a partir de uma proposta do Claude, aprovada como estava (detalhe em `docs/design.md`, seção "Alunos (lista)"). Principais mudanças: ordem padrão "Precisam de atenção" (saldo abaixo do limite primeiro), aviso de saldo com "Registrar pagamento", saldo em destaque com o estado escrito, avatar com a inicial, "Próxima aula" no lugar da coluna "Valor da aula", WhatsApp do responsável clicável, botão "Pagamento" e menu "⋯" em cada linha, filtros em botões com contador e cartões no celular.
**Motivo:** a lista antiga só listava; a nova mostra primeiro o que o professor precisa resolver (cobrar, próxima aula, aniversário) e deixa as ações mais comuns a um clique, sem entrar na ficha. Nada muda no banco: a próxima aula vem de uma consulta às aulas agendadas.

### Nova Ficha do aluno: coluna do perfil e aba "Aulas"
**Data:** 2026-12-03 · **Autor:** Rodrigo
**Decisão:** a Ficha do aluno foi redesenhada a partir de uma proposta do Claude (detalhe em `docs/design.md`, seção "Ficha do aluno"). Os dados do aluno e do responsável saíram das abas e foram para uma coluna fixa à esquerda (cuidados em destaque, temas, objetivo, responsável com WhatsApp e o combinado). As abas agora são **Aulas** (nova e aberta por padrão), Extrato de créditos e Horários fixos. A aba Aulas mostra as próximas aulas e o histórico com o conteúdo de cada aula, os motivos de falta e cancelamento e os botões de registro das aulas sem registro. O cartão de saldo diz até quando o saldo dá, e a ficha ganhou o botão "Nova aula", que já abre com o aluno escolhido. Links de dinheiro (Pagamentos, Relatórios, "Ver extrato") abrem direto a aba Extrato.
**Motivo:** muda a decisão anterior (variação B com o Extrato aberto primeiro). No dia a dia, o professor abre a ficha para preparar a próxima aula e ver o que já foi dado; o extrato continua a um clique. Nada muda no banco. A ideia de separar o vocabulário em etiquetas ficou para depois, porque o Kanima atende professores de várias matérias, não só de inglês.

### Fluxo de branches com `dev` e `main`
**Data:** 2026-12-04 · **Autor:** Rodrigo
**Decisão:** o repositório passa a ter duas branches fixas. A `dev` é a branch padrão no GitHub: cada tarefa sai dela numa branch `<nome-do-dev>/<assunto>` e volta por pull request para a `dev`, com revisão do outro dev. A `main` é o que está no ar em https://kanima.pages.dev: só recebe a `dev` por um PR `dev` → `main`, quando a dupla decide publicar; a `dev` tem prévia em https://dev.kanima.pages.dev, com o mesmo Supabase da nuvem. Nada é commitado direto em nenhuma das duas: um hook do Claude (`.claude/hooks/proteger-branches.py`) bloqueia commit e push nelas, porque o GitHub não aplica proteção de branch em repositório privado no plano gratuito. O banco separado para a prévia ficou no `docs/backlog.md`. Os hooks e as skills `/inicio-de-sessao` e `/fim-de-sessao` partem da `dev`.
**Motivo:** juntar e testar várias mudanças antes de publicar, sem que cada merge vá direto para o app no ar.

### Notificações no sino do topo, sem o cartão "Ações necessárias"
**Data:** 2026-12-09 · **Autor:** Davi
**Decisão:** escolhida a opção C das ideias do PR #9. As notificações abrem de qualquer tela por um **sino fixo no canto superior direito**, com o contador de pendências, que abre um balão para baixo com as abas Sem registro, Saldo e Aniversários e os botões de cada item. Saem o item "Notificações" do menu e a página `/notificacoes`. Na Agenda, o cartão **"Ações necessárias" é removido**: o "Resumo do dia" vira uma faixa acima do dia, e o dia selecionado ocupa a largura toda. Muda as decisões "Telas do MVP: escolhas de interface" (2026-12-01, aba Notificações) e "Ajustes na Agenda" (2026-12-03, cartão Ações necessárias).
**Motivo:** o sino é um padrão conhecido (Gmail, GitHub) e nunca cobre o conteúdo, ao contrário dos botões flutuantes das opções A e B. Com as pendências sempre à mão no sino, o cartão da Agenda ficava repetido, e sem ele os botões de cada aula cabem na mesma linha do aluno. Combinado entre Davi e Rodrigo.
