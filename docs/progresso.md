# Diário de progresso

Passagem de bastão entre **Davi** e **Rodrigo**: o que cada um fez, o que ficou em andamento e o que o outro precisa saber. A entrada **mais recente fica no topo**. O Claude atualiza este arquivo no `/fim-de-sessao`.

Formato de cada entrada:

```
## AAAA-MM-DD · Nome · branch
**Feito:** ...
**Em andamento:** ...
**Para o outro saber / decidir:** ...
```

---

## 2026-12-09 · Davi · davi/sino-notificacoes e davi/readme (sino de notificações e README)
**Feito:**
- **#18 Sino de notificações (opção C do #9):** sino no canto superior direito de todas as telas, com contador e balão (Sem registro, Saldo, Aniversários). Saíram o item e a página de Notificações e o cartão "Ações necessárias" da Agenda; o "Resumo do dia" virou uma faixa acima do dia. Sem mudança no banco.
- Conferido: lint, typecheck, vitest, build, E2E (16 de 16) e as quatro larguras de tela.
- **#19 README novo:** o começo agora apresenta o Kanima em quatro frentes (acompanhar cada aluno, organizar a rotina, cobrar com créditos e mostrar a evolução aos pais). Os relatórios para os pais aparecem como **planejados**: o formato continua em aberto. Saiu a seção "Persona de referência" do README e do `CLAUDE.md`.
- **Mac do Davi pronto** pelo roteiro do Rodrigo: clone do `rodrigomero/kanima`, Supabase local, `.env.local` e checagens verdes. O Node 24 do CI entra só na pasta do Kanima, pelo direnv (`.envrc` local, fora do git).
- **#20 Skills `/ligar` e `/desligar`:** ligam e desligam o ambiente (Docker, Supabase local e app). O `/inicio-de-sessao` e o `/fim-de-sessao` passam a perguntar s/n se querem ligar ou desligar. A decisão e a linha nova do `CLAUDE.md` estão no próprio #20.

**Em andamento:**
- **#18**, **#19** e **#20** aguardam a revisão do Rodrigo antes do merge na `dev`.

**Para o outro saber / decidir (Rodrigo):**
- Revisar o **#18** e o **#19**. No #18, a decisão (fim do `docs/decisoes.md`) muda a recomendação anterior: o cartão da Agenda sai.
- O #19 cita o sino, então o ideal é fazer o merge do #18 antes.
- **#20:** ele e o #18 acrescentam uma decisão no **fim** do `docs/decisoes.md`, então o PR que entrar por último vai dar um conflito pequeno nesse arquivo. Para resolver, mantenha as duas entradas, uma depois da outra.
- O **#9** (rascunho de ideias) já cumpriu o papel e pode ser fechado.
- No Mac do Davi faltava o navegador do Playwright; se o `npm run e2e` reclamar, rode `npx playwright install chromium` dentro de `app/`.

## 2026-12-04 · Rodrigo · rodrigo/fim-sessao-2026-12-04 (fluxo dev/main e limpeza)
**Feito:**
- **#12:** fim de sessão de 2026-12-03.
- **#13 Skill `/inicio-de-sessao`:** confere git, PRs abertos, ambiente (Node, dependências, `.env.local`, Docker, Supabase, migrações novas) e onde o outro parou, e mostra a lista do que fazer. Ela só informa; nada muda sem o sim do dev.
- **#14 Limpeza:** saiu código sem uso, e os duplicados foram juntados (`lerSaldo`, `horaFinal`, nomes dos dias da semana). Nada mudou no comportamento.
- **Branches:** apagadas as já mergeadas (locais e no GitHub). Ficam só as de capturas e a `rodrigo/ideias-notificacoes`.
- **#15 Fluxo `dev`/`main`:** a `dev` virou a branch padrão. As tarefas saem dela e voltam por PR para ela. A `main` (o app no ar) só recebe a `dev` por PR quando a dupla publica. A prévia da `dev` fica em https://dev.kanima.pages.dev. Um hook do Claude bloqueia commit e push direto na `dev` e na `main`, porque o GitHub não protege branch em repositório privado no plano gratuito.
- **#16:** primeira publicação `dev` → `main`. O app não mudou.

**Em andamento:**
- **#9 (rascunho, agora para a `dev`):** ideias de Notificações fora do menu. A recomendação do Claude é a opção **C** (sino no topo), mantendo o cartão "Ações necessárias" da Agenda. Ainda falta decidir. A branch está atrás da `dev` e vai precisar de rebase.
- Próximas telas a revisar: Pagamentos, Relatórios e Horários fixos.

**Para o outro saber / decidir (Davi):**
- **Troque para a `dev`:** `git fetch && git checkout dev && git pull`. As próximas tarefas saem dela, e os PRs vão para ela (`gh pr create --base dev`).
- A prévia da `dev` usa o **mesmo Supabase da nuvem** que o app no ar. O banco separado para testes está no `docs/backlog.md`.
- No começo da sessão, rode `/inicio-de-sessao`.

## 2026-12-03 · Rodrigo · rodrigo/fim-sessao-telas (revisão das telas, parte 1)
**Feito:** começamos a **revisar as telas uma a uma**, com o Claude propondo e o Rodrigo aprovando cada uma pelas capturas. Mergeados:
- **#7 Agenda:** Cancelar em vermelho, selo de status com contorno, Ações necessárias em abas com a mensagem de "tudo em dia", e a grade "Só a semana" sempre das 8h às 19h, cabendo numa tela só, com o ícone do status e um balão de detalhes.
- **#8 Correção:** o cache das consultas é limpo ao sair ou ao trocar de conta. Antes, os dados da conta anterior podiam aparecer.
- **#10 Lista de Alunos:** quem precisa de atenção aparece primeiro, com aviso de saldo, próxima aula, WhatsApp clicável, botão Pagamento, menu ⋯, filtros com contador e cartões no celular.
- **#11 Ficha do aluno:** coluna do perfil, aba **Aulas** aberta primeiro (próximas aulas e histórico com o conteúdo), saldo dizendo "até quando dá", "Nova aula" já com o aluno escolhido e links de dinheiro abrindo o Extrato.

Decisões registradas em `docs/decisoes.md`. Nada mudou no banco.
**Em andamento:**
- **#9 (rascunho):** três ideias para tirar Notificações do menu (botão flutuante com gaveta, botão flutuante com balão, sino no topo). Ficam guardadas na branch `rodrigo/ideias-notificacoes`, **sem decisão**, para discutir depois.
- Próximas telas a revisar: Pagamentos, Relatórios e Horários fixos.
**Para o outro saber / decidir (Davi):**
- **Dê uma olhada nas telas novas** em https://kanima.pages.dev (Agenda, Alunos e Ficha) e diga o que achou. As capturas estão nas branches `rodrigo/*-capturas`.
- **Vocabulário em etiquetas na aba Aulas:** ficou de fora porque o app atende várias matérias. Está no backlog para decidir juntos.
- **Cores dos alunos:** as cores 2 e 6 são parecidas, e a Ana e o Pedro caem na mesma cor pelo cálculo atual. Vale ajustar numa próxima.
- Continuam pendentes: arquivar o `davicalheiros/Proj-Kanima` (Davi) e trocar a senha do banco da nuvem (Rodrigo).

## 2026-12-03 · Rodrigo · rodrigo/fim-sessao-2026-12-03 (fim de sessão)
**Feito:** sessão fechada; o resumo do dia está nas três entradas abaixo (migração para SHA-1, app no ar, conta de teste, backlog e teste do limite de login). PRs #1 a #3 do `rodrigomero/kanima` mergeados.
**Em andamento:** nada.
**Para o outro saber / decidir (Davi):**
- Aceitar o convite do `rodrigomero/kanima`. A permissão é de **escrita**: em repositório de conta pessoal o GitHub não dá admin a colaborador, então só o Rodrigo mexe nas configurações (segredos, integrações).
- **Arquivar** o `davicalheiros/Proj-Kanima` (Settings → Archive this repository, **sem apagar**: os PRs #1 a #34 e as capturas ficam lá). Só o Davi consegue, porque é o dono.
- Clonar de novo (`git clone git@github.com:rodrigomero/kanima.git`), copiar o `app/.env.local` da pasta antiga e rodar `npm install` em `app/`.
- Para percorrer o app publicado com dados prontos: `cd app && npm run seed:nuvem`, que cria a sua própria conta de teste.
- Decidir juntos **o que construir a seguir**: todas as etapas do plano (0 a 15) estão concluídas.

## 2026-12-03 · Rodrigo · rodrigo/backlog-publicacao (Etapa 15 fechada)
**Feito:** Etapa 15 fechada com o app no ar em https://kanima.pages.dev. Conta de teste `teste` criada na nuvem (`npm run seed:nuvem`) e percorrida pelo Rodrigo sem erros. Criado o `docs/backlog.md`. **Teste do limite de tentativas de login:** 37 senhas erradas pela função não bloquearam ninguém (o bloqueio geral temido não acontece), mas 40 direto na API também não dispararam o limite; a proteção contra quem tenta adivinhar senhas ficou no backlog, antes do lançamento.
**Em andamento:** nada. **Todas as etapas do plano (0 a 15) estão concluídas.**
**Para o outro saber / decidir:**
- Decisão: o foco agora é **construir e solidificar a aplicação**. O lançamento (SMTP próprio, domínio, proteção contra tentativas de senha, apagar contas de teste) foi para o `docs/backlog.md` e não precisa ser lembrado a cada sessão.
- Próximo passo a decidir juntos: o que construir a seguir (itens da seção 8 do plano ou ideias novas).

## 2026-12-03 · Rodrigo · rodrigo/etapa-15-docs-conta-teste (Etapa 15: app no ar)
**Feito:**
- **Repositório migrado para SHA-1:** `rodrigomero/kanima` (PR #1 mergeado, CI com `actions/checkout` passando). O `davicalheiros/Proj-Kanima` fica arquivado.
- **App publicado em https://kanima.pages.dev:** Cloudflare Pages ligado ao GitHub (raiz `app`, `npm run build`, saída `dist`, `NODE_VERSION=24`), publica a cada merge na `main`. Conferido: rotas da SPA, só a chave publishable no pacote e CORS da função de login.
- **Painel do Supabase:** Site URL e redirecionamento `https://kanima.pages.dev/**`, senha mínima 8 e troca de senha segura ligada.
- **Teste manual na URL publicada** feito pelo Rodrigo: cadastro, confirmação por e-mail, login por usuário e uso das telas. Tudo funcionou.
- `npm run seed:nuvem`: cria na nuvem uma conta de teste com os dados da demonstração (pede usuário, e-mail e senha na hora).
**Em andamento:** SMTP próprio; teste do limite de tentativas de login (tarefa 4 da Etapa 15); domínio próprio.
**Para o outro saber / decidir:**
- Para percorrer o app publicado: `cd app && npm run seed:nuvem` (precisa de `supabase login`) cria sua própria conta de teste. Sem SMTP próprio, o cadastro pela tela só recebe e-mail de confirmação se o endereço for de alguém da equipe da organização no Supabase.
- As contas de teste ficam no banco de produção: apagar antes do lançamento.

## 2026-12-02 · Rodrigo · rodrigo/etapa-15-publicacao (Etapa 15 em andamento)
**Feito:**
- **Supabase na nuvem:** organização e projeto **kanima** na região São Paulo (ref `shqqonjbxmcgmhuprvyw`, plano gratuito). `supabase link` feito; **12 migrations aplicadas** (`supabase db push --remote`, sem seeds) e Edge Functions `login` e `reenviar-confirmacao` publicadas (teste: usuário inexistente → `{"erro":"credenciais"}`, 401).
- Branch `rodrigo/etapa-15-publicacao` com `app/public/_redirects` para as rotas da SPA no Cloudflare Pages. Conta na Cloudflare criada (falta verificar o e-mail).
**Em andamento:** projeto no Cloudflare Pages; login no painel do Supabase (Site URL, redirecionamentos, senha mínima 8, troca de senha segura); SMTP próprio; teste completo na URL publicada.
**Para o outro saber / decidir:**
- ✅ **Repositório migrado para SHA-1** (decidido com o Davi em 2026-12-03): agora é `rodrigomero/kanima`, com todo o histórico e as branches convertidos. O `davicalheiros/Proj-Kanima` fica arquivado com os PRs #1 a #34. **Para continuar:** clone de novo (`git clone git@github.com:rodrigomero/kanima.git`) e aceite o convite de colaborador. Os hashes dos commits mudaram.
- A senha do banco da nuvem foi colada no chat do Claude: **trocar** em Project Settings → Database e guardar só no gerenciador de senhas.

## 2026-12-02 · Rodrigo · rodrigo/etapa-06 a 14 e ajustes (PRs #23 a #33)
**Feito:**
- **Etapas 6 a 14 concluídas e mergeadas** (Sonnet implementou, Opus revisou cada PR): telas de acesso (#23), alunos (#24), ficha com pagamentos, ajuste, estorno e extrato (#26), horários fixos (#28), agenda com as seis janelas de aula (#29), notificações, contador do menu e guia de boas-vindas (#30), meu perfil (#31), pagamentos e relatórios (#32) e acabamento com estados de erro, sem conexão, acessibilidade (axe sem violações) e 16 testes de ponta a ponta com Playwright (#33). **Todas as telas do MVP funcionam localmente.**
- **Ambiente** (#25, #27): `cd app && npm run db:reset` recria o banco com a demonstração; `.claude/launch.json` abre o app no navegador do Claude; os testes do banco passam com ou sem a demonstração.
- **Regras novas:** conferência visual em 1366×768, 1920×1080, 1024×768 e 375×812 antes de cada PR de tela (regra de ouro 15); largura máxima de 1230px no conteúdo; rodapé fixo nas janelas. Visual de Pagamentos e Relatórios aprovado pelo Rodrigo pelas capturas.
**Em andamento:** nada aberto. Próximo passo: **Etapa 15 (publicação)**, que depende do Rodrigo (contas no Supabase e na Cloudflare, painel do Supabase, SMTP próprio e talvez token da Cloudflare).
**Para o outro saber / decidir:**
- ⚠️ Os PRs #23 a #33 foram mergeados pelo Rodrigo após a revisão do Opus, **sem revisão formal do Davi**. Vale conferir o app rodando: `README.md`, seção "Como rodar localmente".
- Para o login local funcionar, além do `supabase start` é preciso deixar `supabase functions serve` rodando em outro terminal.
- `npm run e2e` **recria o banco local**; os e2e ficam fora do `npm test` e da CI.
- As capturas de cada PR de tela ficam em branches só de imagens (`rodrigo/etapa-NN-capturas`): **não apagar**, as imagens dos PRs dependem delas.
- Pequenas pendências anotadas nas revisões: aviso "React keys must be passed directly to JSX without using spread" no terminal; a checagem do `functions serve` no preparo dos e2e não detecta quando as funções estão paradas; contagem de "Aulas futuras" limitada a 1000 aulas pela API.

## 2026-12-01 · Rodrigo · rodrigo/plano-implementacao e rodrigo/etapa-01 a 05 (PRs #14 a #20)
**Feito:**
- **Plano de implementação** (`docs/plano-implementacao.md`, 16 etapas) e referências de design em `docs/referencia/`. Fluxo: o Sonnet implementa uma etapa por PR e o Opus revisa antes do merge.
- **Etapas 0 a 5 concluídas e mergeadas:** máquina pronta (Docker, Node 24, Supabase CLI 3.5.0); esqueleto em `app/` (Vite, React 19, TS 7, React Router 8, oxlint) com CI; banco completo (6 tabelas, RLS, gatilhos, view de saldo, storage); 13 funções das regras de negócio (172 testes pgTAP); Edge Functions de login por usuário e seed de demonstração (`npm run seed:demo`, usuário `davi` / `demo1234`); base do front (16 componentes, utilitários, sessão, menu lateral, rotas e vitrine `/_componentes`).
**Em andamento:** nada aberto. Próximo passo: **Etapa 6 (telas de acesso)**.
**Para o outro saber / decidir:**
- ⚠️ O repositório usa hashes **SHA-256**: o `actions/checkout` não funciona e a CI usa um `git clone` manual. A publicação no Cloudflare (Etapa 15) pode ter o mesmo problema; o plano já traz o plano B (`wrangler`).
- Como rodar localmente: seção "Como rodar localmente" do `README.md`. Precisa do Docker aberto.
- Desvios aceitos do plano estão nas descrições dos PRs: oxlint em vez de ESLint, `supabase/config.jsonc` (CLI 3) e chave pública chamada `PUBLISHABLE_KEY` no `supabase status`.
- Caso raro conhecido no plano (seção 5.3): mudar o dia de um horário fixo numa semana com aula cancelada pode gerar a aula no novo dia.

## 2026-12-01 · Rodrigo · rodrigo/design-* e rodrigo/ficha-aluno-abas (PRs #8 a #12)
**Feito:**
- **Sistema de design** criado no Claude (tokens, 13 componentes, livro de marca e capa) e registrado em `docs/design.md`.
- **Agenda redesenhada** em 3 variações; adotada a **C** (semana em chips no topo, dia em linha do tempo embaixo, resumo e ações necessárias à direita).
- **Ficha do aluno redesenhada** em 2 variações; adotada a **B** (faixa de resumo e abas, extrato aberto por padrão).
- **Paleta final** baseada em lavanda, pêssego, ciano e rosa (imagem do Rodrigo); fundo creme `#FFF7EE` (escolhido entre 3); roxo do botão `#AB47BC` (escolhido entre 3) com `#7B1FA2` para texto, links e foco; estado bom em teal. Todos os pares de contraste conferidos (WCAG).
- **12 telas do MVP** redesenhadas na paleta final: Entrar, Criar conta, Recuperar senha, Agenda, Boas-vindas, Notificações, Alunos, Ficha, Horários fixos, Meu perfil, Registrar pagamento e Registrar aula.
**Em andamento:** nada aberto. Ainda sem tela desenhada: **Pagamentos** (visão geral), **Relatórios**, as janelas de Falta, Remarcar e Cancelar, as outras abas da ficha (só o Extrato) e a versão de celular. O código real do app (Vite + React + TypeScript + Supabase) ainda não foi iniciado.
**Para o outro saber / decidir:**
- ⚠️ Os PRs #8 a #12 também entraram **sem revisão formal do Davi** (o Rodrigo dispensou, com o Davi presencial). Davi, vale conferir `docs/design.md` e as escolhas visuais.
- Os desenhos estão em canvas do Claude, **privados do Rodrigo**: o Davi só abre os links (em `docs/design.md`) depois que o Rodrigo compartilhar. O que vale para o repositório é o `docs/design.md`.
- Validar: paleta e fundo creme; roxo claro do botão com texto branco (4,8:1, o mínimo legível); estado bom em teal e não mais na cor da marca; Agenda C e Ficha B; a família de ícones ainda está em aberto (hoje só texto).
- Há no sistema de design um token `rose` (`#ea8484eb`) sem uso nem descrição, adicionado por alguém: remover ou documentar.

## 2026-12-01 · Rodrigo · rodrigo/telas-* (PRs #2 a #7)
**Feito:**
- **Stack decidida:** Supabase (Postgres, Auth, Storage, Edge Functions) + Vite + React + TypeScript; front na Cloudflare Pages (gratuito, revisar antes do lançamento); Supabase na região São Paulo. Login por usuário ou e-mail. Convenção de commits com gitmoji.
- **Banco alterado (com confirmação):** nova tabela **Horário**; Aula ganhou status `agendada`, `horario_id`, `ocorrencia_em` e `motivo`; Professor ganhou `usuario` e perdeu `senha_hash`; Aluno ganhou `data_nascimento`, `temas_interesses`, `objetivo`, `restricoes`; Responsável ganhou `forma_pagamento` e `dia_vencimento`. Regras 12 a 19 novas ou corrigidas em `docs/banco.md`.
- **Protótipo clicável** em `prototipo/index.html` (abrir no navegador, dados fictícios, nada é salvo): agenda, aba Notificações (ações necessárias), alunos com ficha e extrato, horários fixos, login, cadastro, boas-vindas e perfil.
**Em andamento:** nada aberto na branch. Faltam as telas de **Relatórios** e **Pagamentos** (visão geral) e o desenho do bot de WhatsApp (plano futuro).
**Para o outro saber / decidir:**
- ⚠️ Os PRs #4 a #7 foram **mergeados sem revisão formal**, porque o Rodrigo estava com o Davi presencialmente e dispensou a revisão por um dia. Davi, vale conferir o protótipo e os pontos abaixo.
- Validar: a restrição única (`horario_id`, `ocorrencia_em`) e o horizonte de 4 semanas na geração de aulas; as regras do nome de usuário (só letras sem acento e números, 3 a 30); o campo `motivo` em texto (quem cancelou fica dentro do texto, `cancelado_por` ficou para depois); o aviso de aniversário e os campos novos de Aluno e Responsável.
- Falta decidir: formato dos relatórios além do de diferença; WhatsApp (API oficial da Meta x não oficial). O acesso de responsáveis é só ideia distante, fora da premissa atual.
- O protótipo é só desenho de tela: o código real do app (Vite + React) ainda não foi iniciado.

## 2026-12-01 · Rodrigo · rodrigo/contexto-compartilhado
**Feito:** configurado o contexto compartilhado do Claude no repo: regras no `CLAUDE.md`, este diário, skills `/registrar-decisao` e `/fim-de-sessao` e um hook que avisa no início da sessão se a branch está atrás do GitHub.
**Em andamento:** nada.
**Para o outro saber / decidir:** a stack, o serviço de login e onde guardar os comprovantes Pix continuam em aberto (ver `CLAUDE.md`).
