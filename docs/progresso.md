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
