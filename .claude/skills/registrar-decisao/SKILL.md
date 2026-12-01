---
name: registrar-decisao
description: Registra uma decisão nova ou alterada do Kanima em docs/decisoes.md (e no CLAUDE.md se for importante), para o outro dev receber no próximo git pull. Use quando o usuário pedir para registrar/anotar uma decisão ou quando uma decisão for tomada na conversa.
---

# Registrar decisão

O contexto do Kanima é compartilhado entre Davi e Rodrigo **só pelo repositório**. Uma decisão que fica apenas na conversa ou na memória do Claude se perde para o outro dev.

1. Se a decisão não estiver clara na conversa (ou em `$ARGUMENTS`), pergunte ao usuário: **o que** foi decidido e **por quê**.
2. Descubra o autor com `git config user.name` e use a data de hoje.
3. Leia `docs/decisoes.md` e verifique se a decisão já existe:
   - se existe e mudou, **não apague** a antiga: acrescente abaixo dela `**Alterada em AAAA-MM-DD (autor):** ...` com o novo texto e o motivo;
   - se é nova, adicione no fim do arquivo no mesmo formato das outras:
     ```
     ### Título curto
     **Data:** AAAA-MM-DD · **Autor:** Nome
     **Decisão:** ...
     **Motivo:** ...
     ```
4. Se a decisão resolve um item de "❓ Em aberto" no `CLAUDE.md`, tire o item de lá e adicione um destaque em "✅ Decisões importantes já tomadas".
5. Se mexe no modelo do banco, **pare e confirme com o usuário** antes de editar `docs/banco.md`: o modelo é fechado.
6. Mostre o diff ao usuário. Não commite aqui: o commit acontece no `/fim-de-sessao` (ou quando o usuário pedir).
