import { expect, test, type Page } from '@playwright/test'
import { formatarDiaLongo } from '../src/lib/datas.ts'
import {
  entrarComoDavi,
  linkDeConfirmacao,
  ontemSP,
  SENHA,
  USUARIO,
} from './apoio.ts'

/** Saldo da aluna na lista de Alunos, com o menos tipográfico trocado por "-". */
async function saldoNaLista(page: Page, nome: string): Promise<string> {
  await page.goto('/alunos')
  const linha = page.getByRole('row', { name: new RegExp(`^${nome}`) })
  await expect(linha).toBeVisible()
  // O rótulo acessível do saldo é "Saldo em dia: 2 crédito(s)".
  const rotulo =
    (await linha.getByLabel(/crédito\(s\)/).getAttribute('aria-label')) ?? ''
  return (/: (\S+) crédito/.exec(rotulo)?.[1] ?? '').replace('−', '-')
}

test.describe.serial('Fluxos do professor (demonstração)', () => {
  test('registra a aula sem registro da Lia e o saldo dela passa de −1 para −2', async ({
    page,
  }) => {
    await entrarComoDavi(page)
    expect(await saldoNaLista(page, 'Lia')).toBe('-1')

    // A aula é de ontem: vai direto ao dia certo, sem depender do dia da semana.
    const ontem = ontemSP()
    await page.goto(`/agenda?dia=${ontem}`)
    const dia = page.getByRole('region', { name: formatarDiaLongo(ontem) })
    await dia.getByRole('button', { name: 'Realizada' }).click()

    const janela = page.getByRole('dialog', { name: /Registrar aula · Lia/ })
    await janela
      .getByLabel('Resumo do conteúdo (inclua o vocabulário)')
      .fill('Frações em inglês. Vocabulário: half, quarter, whole.')
    await janela.getByRole('button', { name: 'Salvar aula' }).click()
    await expect(janela).toBeHidden()

    expect(await saldoNaLista(page, 'Lia')).toBe('-2')
  })

  test('registra um pagamento para a Lia: o saldo sobe e o aviso de saldo some', async ({
    page,
  }) => {
    await entrarComoDavi(page)
    await page.getByRole('button', { name: /^Notificações,/ }).click()
    const sino = page.getByRole('dialog', { name: 'Notificações' })
    await sino.getByRole('tab', { name: /Saldo/ }).click()
    // Lia é a mais devedora: a primeira linha da aba Saldo.
    await expect(sino.getByText('Lia', { exact: true })).toBeVisible()
    await sino
      .getByRole('button', { name: 'Registrar pagamento' })
      .first()
      .click()
    const janela = page.getByRole('dialog', {
      name: 'Registrar pagamento · Lia',
    })
    await janela.getByLabel('Valor pago (R$)').fill('360')
    await janela.getByLabel('Quantos créditos vale?').fill('4')
    await janela.getByRole('button', { name: 'Salvar pagamento' }).click()
    await expect(janela).toBeHidden()

    // A Lia saiu de "Saldo para cobrar" e o saldo dela agora é 2.
    await page.getByRole('button', { name: /^Notificações,/ }).click()
    await sino.getByRole('tab', { name: /Saldo/ }).click()
    await expect(sino.getByText('Lia', { exact: true })).toBeHidden()
    expect(await saldoNaLista(page, 'Lia')).toBe('2')
  })
})

test('cria uma conta nova, chega ao guia e, ao trocar de conta, não mostra dados da anterior', async ({
  page,
}) => {
  // Usuário e e-mail únicos por execução.
  const unico = Date.now().toString(36)
  const usuario = `teste${unico}`
  const email = `${usuario}@exemplo.test`
  const senha = 'senha-de-teste-123'

  await page.goto('/criar-conta')
  await page.getByLabel('Nome completo').fill('Professora de Teste')
  await page.getByLabel('Nome de usuário').fill(usuario)
  await expect(page.getByText('Disponível')).toBeVisible()
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha', { exact: true }).fill(senha)
  await page.getByLabel('Confirmar senha').fill(senha)
  await page.getByLabel(/Li e aceito os termos/).check()
  await page.getByRole('button', { name: 'Criar conta' }).click()
  await expect(page).toHaveURL(/\/confirme-seu-email/)

  await page.goto(await linkDeConfirmacao(email))
  await expect(page).toHaveURL(/\/agenda/)
  await expect(page.getByRole('region', { name: 'Boas-vindas' })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: /Bem-vindo\(a\), Professora/ }),
  ).toBeVisible()
  // Sai e entra como o Davi sem recarregar a página: a lista de alunos
  // (vazia) da conta nova não pode aparecer no lugar dos alunos do Davi.
  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page).toHaveURL(/\/entrar/)
  await page.getByLabel('Usuário ou e-mail').fill(USUARIO)
  await page.getByLabel('Senha', { exact: true }).fill(SENHA)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).toHaveURL(/\/agenda/)
  await page.getByRole('link', { name: 'Alunos' }).click()
  await expect(page.getByRole('row', { name: /^Lia/ })).toBeVisible()
})
