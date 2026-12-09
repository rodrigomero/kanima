---
name: fim-de-sessao
description: Encerra uma sessão de trabalho no Kanima - atualiza docs/progresso.md e os outros docs de contexto, commita na branch do dev e sugere o pull request, para o outro dev continuar de onde parou. Use quando o usuário disser que vai parar, encerrar, passar o bastão ou sincronizar o contexto.
disable-model-invocation: true
---

# Fim de sessão

Objetivo: tudo o que o outro dev precisa saber desta sessão tem que estar commitado. A conversa e a memória do Claude **não** são compartilhadas.

1. **Revise a sessão.** Liste para o usuário, em poucas linhas: o que foi feito, decisões tomadas, o que ficou pela metade e o que depende do outro dev.
2. **Atualize os docs** (só o que mudou de fato):
   - `docs/progresso.md`: nova entrada **no topo** (abaixo da linha `---`), no formato do arquivo, com data de hoje, `git config user.name` e a branch atual;
   - `docs/decisoes.md`: decisões que ainda não foram registradas (mesmo formato da skill `registrar-decisao`);
   - `CLAUDE.md`: itens de "❓ Em aberto" resolvidos ou novos, e destaques de decisões;
   - `docs/glossario.md`: termos novos.
   - Não altere `docs/banco.md` sem confirmação explícita do usuário.
3. **Mostre o diff** dos docs e peça confirmação.
4. **Commite** depois do OK:
   - se a branch atual for `dev` ou `main`, crie antes uma branch `<nome-do-dev>/<assunto>` a partir da `dev` (nada vai direto na `dev` nem na `main`);
   - mensagem em português, no formato `docs: ...`, `feat: ...` etc.
5. **Pergunte** se pode dar `git push` e abrir o pull request **para a `dev`** com `gh pr create --base dev` para o outro revisar. Faça só com o sim do usuário.
6. **Desligar o ambiente (opcional).** Por último, se Docker, Supabase ou app estiverem ligados, pergunte, numa linha só: **"Quer desligar o ambiente (app, Supabase e Docker)? (s/n)"**, e espere a resposta.
   - **s**: siga os passos de `.claude/skills/desligar/SKILL.md`. Se a pessoa quiser deixar algo aberto, ela diz o quê (ex.: "s, mas deixa o Docker"); se disser só que quer deixar algo aberto, pergunte qual.
   - **n**: deixe tudo como está.
   - Se nada estiver ligado, não pergunte.
