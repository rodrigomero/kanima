import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { entrarComoDavi } from './apoio.ts'

// Verificação automática (axe) com TODAS as regras ligadas, sem exceções.
async function semViolacoes(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  const resumo = violations.map(
    (v) =>
      `${v.id} (${v.impact}): ${v.help}\n` +
      v.nodes.map((n) => `   - ${n.target.join(' ')}`).join('\n'),
  )
  expect(resumo, resumo.join('\n')).toEqual([])
}

test('Entrar', async ({ page }) => {
  await page.goto('/entrar')
  await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()
  await semViolacoes(page)
})

test.describe('Telas do professor', () => {
  test.beforeEach(async ({ page }) => {
    await entrarComoDavi(page)
  })

  test('Agenda', async ({ page }) => {
    await expect(page.getByText('Resumo do dia')).toBeVisible()
    await semViolacoes(page)
  })

  test('Notificações', async ({ page }) => {
    await page.getByRole('button', { name: /^Notificações,/ }).click()
    const balao = page.getByRole('dialog', { name: 'Notificações' })
    await expect(balao.getByRole('tablist')).toBeVisible()
    await semViolacoes(page)
  })

  test('Alunos', async ({ page }) => {
    await page.goto('/alunos')
    await expect(
      page.getByRole('link', { name: 'Lia', exact: true }),
    ).toBeVisible()
    await semViolacoes(page)
  })

  test('Ficha do aluno', async ({ page }) => {
    await page.goto('/alunos')
    await page.getByRole('link', { name: 'Lia', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Lia' })).toBeVisible()
    await expect(page.getByText('Saldo', { exact: true })).toBeVisible()
    await semViolacoes(page)
  })

  test('Horários fixos', async ({ page }) => {
    await page.goto('/horarios')
    await expect(
      page.getByRole('heading', { name: 'Horários fixos' }),
    ).toBeVisible()
    await semViolacoes(page)
  })

  test('Pagamentos', async ({ page }) => {
    await page.goto('/pagamentos')
    await expect(
      page.getByRole('heading', { name: 'Pagamentos' }),
    ).toBeVisible()
    await semViolacoes(page)
  })

  test('Relatórios', async ({ page }) => {
    await page.goto('/relatorios')
    await expect(
      page.getByRole('heading', { name: 'Relatórios' }),
    ).toBeVisible()
    await semViolacoes(page)
  })

  test('Meu perfil', async ({ page }) => {
    await page.goto('/perfil')
    await expect(
      page.getByRole('heading', { name: 'Meu perfil' }),
    ).toBeVisible()
    await semViolacoes(page)
  })

  test('Janela aberta (Registrar pagamento)', async ({ page }) => {
    await page.goto('/pagamentos')
    await page.getByRole('button', { name: 'Registrar pagamento' }).click()
    await expect(
      page.getByRole('dialog', { name: /Registrar pagamento/ }),
    ).toBeVisible()
    await semViolacoes(page)
  })
})
