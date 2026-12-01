# Referências visuais (somente leitura)

Cópias fiéis dos artefatos de design do Claude (que são privados do Rodrigo), para quem implementa o app ter a fonte exata. **Não edite estes arquivos**: eles são a referência. O app tem as próprias cópias em `app/src/`.

## `design-system/`

| Arquivo | O que é |
|---|---|
| `tokens.css` | Todos os tokens como variáveis CSS (cores, espaços, raios, tipografia). **Ignore a variável `--rose`**: é um teste sem uso. |
| `componentes.css` | Estilos dos componentes (classes `kn-*`). |
| `componentes.js` | Implementação de referência dos componentes em React sem JSX (`window.Kanima`). |
| `componentes.d.ts` | Props de cada componente. |

## `telas/`

As 12 telas do MVP, no formato do canvas do Claude (`.dc.html`). Abra no editor de texto: o layout é HTML com estilos inline, e cada `<x-import component-from-global-scope="Kanima.X" ...>` é o componente `X` do sistema com aquelas props. Os dados são fictícios.

| Arquivo | Tela |
|---|---|
| `Login.dc.html`, `Cadastro.dc.html`, `Recuperar.dc.html` | Acesso |
| `Agenda.dc.html` | Agenda (variação C) |
| `BemVindo.dc.html` | Agenda de conta nova, com o guia de boas-vindas |
| `Notificacoes.dc.html` | Notificações |
| `Alunos.dc.html` | Lista de alunos |
| `Ficha.dc.html` | Ficha do aluno (variação B, aba Extrato) |
| `Horarios.dc.html` | Horários fixos |
| `Perfil.dc.html` | Meu perfil |
| `ModalPagamento.dc.html` | Janela "Registrar pagamento" |
| `ModalAula.dc.html` | Janela "Registrar aula". **Atenção:** os campos "Jogo ou atividade usada" e "Observação sobre o aluno" foram **removidos** por decisão (ver `docs/decisoes.md`); implemente só o resumo do conteúdo e os créditos. |

O comportamento das telas (fluxos, validações, mensagens) está no protótipo clicável `prototipo/index.html` e no `docs/plano-implementacao.md`.
