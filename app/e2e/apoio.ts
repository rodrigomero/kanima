import { expect, type Page } from '@playwright/test'
import { adicionarDias, hojeSP } from '../src/lib/datas.ts'

export const USUARIO = 'davi'
export const SENHA = 'demo1234'

/** Ontem em São Paulo, "AAAA-MM-DD" (a aula sem registro da Lia é de ontem). */
export function ontemSP(): string {
  return adicionarDias(hojeSP(), -1)
}

export async function entrarComoDavi(page: Page) {
  await page.goto('/entrar')
  await page.getByLabel('Usuário ou e-mail').fill(USUARIO)
  await page.getByLabel('Senha', { exact: true }).fill(SENHA)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).toHaveURL(/\/agenda/)
  await expect(
    page.getByRole('heading', { name: 'Agenda', level: 1 }),
  ).toBeVisible()
}

/** Procura o e-mail de confirmação na caixa de teste (Mailpit) e devolve o link. */
export async function linkDeConfirmacao(email: string): Promise<string> {
  const base = process.env.MAILPIT_URL ?? 'http://127.0.0.1:54324'
  const limite = Date.now() + 20_000
  while (Date.now() < limite) {
    const busca = await fetch(
      `${base}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`,
    )
    const { messages } = (await busca.json()) as {
      messages: { ID: string }[]
    }
    const primeira = messages[0]
    if (primeira) {
      const msg = (await (
        await fetch(`${base}/api/v1/message/${primeira.ID}`)
      ).json()) as { Text?: string; HTML?: string }
      const texto = `${msg.Text ?? ''} ${msg.HTML ?? ''}`
      const achado = /https?:\/\/[^\s"'<>]*\/auth\/v1\/verify[^\s"'<>]*/.exec(
        texto,
      )
      if (achado) return achado[0].replaceAll('&amp;', '&')
    }
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error(`Nenhum e-mail de confirmação chegou para ${email}.`)
}
