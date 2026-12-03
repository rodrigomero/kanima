import { expect, test } from '@playwright/test'
import { entrarComoDavi } from './apoio.ts'

test.describe('Estados das telas', () => {
  test('erro de carregamento mostra "Tentar de novo" e o botão refaz a consulta', async ({
    page,
  }) => {
    await entrarComoDavi(page)
    // Derruba as consultas de alunos; o resto da página continua funcionando.
    await page.route('**/rest/v1/aluno?*', (rota) =>
      rota.fulfill({ status: 500, json: { message: 'falha de teste' } }),
    )
    await page.goto('/alunos')
    await expect(
      page.getByText('Não foi possível carregar os alunos.'),
    ).toBeVisible()

    await page.unroute('**/rest/v1/aluno?*')
    await page.getByRole('button', { name: 'Tentar de novo' }).click()
    await expect(
      page.getByRole('link', { name: 'Lia', exact: true }),
    ).toBeVisible()
    await expect(page.getByText('Não foi possível carregar')).toBeHidden()
  })

  test('sem conexão mostra o aviso e ele some quando a conexão volta', async ({
    page,
    context,
  }) => {
    await entrarComoDavi(page)
    await context.setOffline(true)
    await expect(page.getByText('Sem conexão com a internet')).toBeVisible()
    await context.setOffline(false)
    await expect(page.getByText('Sem conexão com a internet')).toBeHidden()
  })

  test('lista vazia mostra a mensagem de vazio', async ({ page }) => {
    await entrarComoDavi(page)
    await page.route('**/rest/v1/aluno?*', (rota) =>
      rota.fulfill({ json: [], headers: { 'content-range': '*/0' } }),
    )
    await page.route('**/rest/v1/saldo_aluno?*', (rota) =>
      rota.fulfill({ json: [] }),
    )
    await page.goto('/alunos')
    await expect(page.getByText('Você ainda não tem alunos.')).toBeVisible()
  })
})
