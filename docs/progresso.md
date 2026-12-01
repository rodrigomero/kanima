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
