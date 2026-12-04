# Backlog

Coisas que **vamos fazer, mas não agora**. Não lembrar o usuário destes itens a cada sessão: eles voltam quando chegar a hora indicada em cada grupo. Ao fazer um item, tire daqui e registre em `docs/progresso.md` (e em `docs/decisoes.md`, se houver decisão).

## 🚀 Antes do lançamento (abrir para professores de fora)

Hoje o foco é **construir e solidificar a aplicação** (decisão de 2026-12-03 em `docs/decisoes.md`). O app já está no ar em https://kanima.pages.dev só para a dupla testar.

- **SMTP próprio** no Supabase (ex.: Resend ou Brevo, que têm plano gratuito). Sem ele, só e-mails de quem é da organização no Supabase recebem confirmação de cadastro e recuperação de senha, com limite baixo por hora.
- **Domínio próprio** (hoje `kanima.pages.dev`). Ao trocar, atualizar o Site URL e os redirecionamentos no painel do Supabase.
- **Proteção contra tentativas de senha** (resultado do teste da tarefa 4 da Etapa 15, em 2026-12-03): o risco temido **não aconteceu**. 37 tentativas erradas pela função `login` não bloquearam ninguém. Mas o limite também não disparou em 40 tentativas erradas seguidas direto na API, do mesmo IP, com o painel configurado em 30 a cada 5 minutos. Ou seja, hoje não há proteção visível contra quem tenta adivinhar senhas. Opções para decidir antes do lançamento:
  - CAPTCHA do Cloudflare Turnstile no login (gratuito, e o Supabase Auth já suporta);
  - um limite próprio na função `login`, contando as falhas por usuário;
  - ligar "IP address forwarding" no painel e fazer a função repassar o IP do usuário, usando a chave secreta.
- **Apagar as contas de teste** do banco da nuvem (Authentication → Users), como a `teste` criada pelo `npm run seed:nuvem`.
- Revisar a hospedagem gratuita (Cloudflare Pages e plano free do Supabase) para o volume esperado.

## 🐞 Pequenas pendências técnicas

- Aviso "React keys must be passed directly to JSX without using spread" no terminal.
- A preparação dos e2e não detecta quando o `supabase functions serve` está parado.
- A contagem de "Aulas futuras" fica limitada a 1000 aulas pelo limite da API.

## 🗳️ Ideias para discutir (sem decisão)

- **Notificações fora do menu** (Rodrigo, 2026-12-03). Tirar o item "Notificações" do menu e a página, e abrir as notificações de qualquer tela. Prévia em `docs/ideias/notificacoes.png` (e `.html`):
  - **A · Botão flutuante + gaveta lateral:** botão redondo no canto inferior direito, com contador; abre uma gaveta à direita com as abas e os botões completos. Pode cobrir botões no canto da tela.
  - **B · Botão flutuante + balão:** o mesmo botão abre um balão compacto, sem escurecer a tela; botões resumidos.
  - **C · Sino no topo + balão:** sino fixo no canto superior direito, que abre o balão para baixo; não cobre o conteúdo, mas divide o topo com os botões de cada tela.
  - Junto: o cartão "Ações necessárias" da Agenda fica repetido. Manter (pendências visíveis sem clicar) ou remover (mais espaço para o dia)?

## 💡 Fora do escopo do MVP (decidir com o Davi antes)

Lista completa na seção 8 de `docs/plano-implementacao.md`. Destaques: versão de celular desenhada, relatórios além do de diferença, bot de WhatsApp.

- **Vocabulário em etiquetas na aba Aulas** (ideia de 2026-12-03): destacar palavras do conteúdo da aula (ex.: entre colchetes) como etiquetas. Fica para depois porque é útil sobretudo para professores de idiomas.
