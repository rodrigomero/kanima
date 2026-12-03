# Backlog

Coisas que **vamos fazer, mas não agora**. Não lembrar o usuário destes itens a cada sessão: eles voltam quando chegar a hora indicada em cada grupo. Ao fazer um item, tire daqui e registre em `docs/progresso.md` (e em `docs/decisoes.md`, se houver decisão).

## 🚀 Antes do lançamento (abrir para professores de fora)

Hoje o foco é **construir e solidificar a aplicação** (decisão de 2026-12-03 em `docs/decisoes.md`). O app já está no ar em https://kanima.pages.dev só para a dupla testar.

- **SMTP próprio** no Supabase (ex.: Resend ou Brevo, que têm plano gratuito). Sem ele, só e-mails de quem é da organização no Supabase recebem confirmação de cadastro e recuperação de senha, com limite baixo por hora.
- **Domínio próprio** (hoje `kanima.pages.dev`). Ao trocar, atualizar o Site URL e os redirecionamentos no painel do Supabase.
- **Testar o limite de tentativas de login** (tarefa 4 da Etapa 15): como a função `login` entra a partir do servidor, o Supabase pode contar as tentativas de todos como vindas do mesmo endereço.
- **Apagar as contas de teste** do banco da nuvem (Authentication → Users), como a `teste` criada pelo `npm run seed:nuvem`.
- Revisar a hospedagem gratuita (Cloudflare Pages e plano free do Supabase) para o volume esperado.

## 🐞 Pequenas pendências técnicas

- Aviso "React keys must be passed directly to JSX without using spread" no terminal.
- A preparação dos e2e não detecta quando o `supabase functions serve` está parado.
- A contagem de "Aulas futuras" fica limitada a 1000 aulas pelo limite da API.

## 💡 Fora do escopo do MVP (decidir com o Davi antes)

Lista completa na seção 8 de `docs/plano-implementacao.md`. Destaques: versão de celular desenhada, família de ícones, relatórios além do de diferença, bot de WhatsApp.
