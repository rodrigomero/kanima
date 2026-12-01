// Teste de integração: precisa do Supabase local no ar, das Edge Functions servidas
// (supabase functions serve) e do seed (npm run seed:demo). Rode com npm run test:integracao.
import { describe, expect, it } from 'vitest'

const BASE = `${process.env.SUPABASE_URL ?? 'http://127.0.0.1:54321'}/functions/v1`
const CHAVE = process.env.SUPABASE_ANON_KEY ?? ''

async function login(identificador: string, senha: string) {
  const resp = await fetch(`${BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: CHAVE },
    body: JSON.stringify({ identificador, senha }),
  })
  return { status: resp.status, texto: await resp.text() }
}

describe('Edge Function login', () => {
  it('entra com usuário, usuário em maiúsculas e e-mail', async () => {
    for (const id of ['davi', 'DAVI', 'davi@exemplo.com']) {
      const r = await login(id, 'demo1234')
      expect(r.status).toBe(200)
      const corpo = JSON.parse(r.texto)
      expect(corpo.access_token).toBeTruthy()
      expect(corpo.refresh_token).toBeTruthy()
    }
  })

  it('não revela e-mail nem dados do usuário no sucesso', async () => {
    const r = await login('davi', 'demo1234')
    expect(Object.keys(JSON.parse(r.texto)).sort()).toEqual([
      'access_token',
      'refresh_token',
    ])
    expect(r.texto).not.toContain('@')
  })

  it('senha errada e usuário inexistente devolvem exatamente a mesma resposta', async () => {
    const errada = await login('davi', 'senha-errada')
    const inexistente = await login('naoexiste', 'demo1234')
    expect(errada.status).toBe(401)
    expect(errada.texto).toBe('{"erro":"credenciais"}')
    expect(inexistente).toEqual(errada)
  })
})

describe('Edge Function reenviar-confirmacao', () => {
  it('responde ok para conta existente e inexistente', async () => {
    for (const id of ['davi', 'naoexiste']) {
      const resp = await fetch(`${BASE}/reenviar-confirmacao`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: CHAVE },
        body: JSON.stringify({ identificador: id }),
      })
      expect(resp.status).toBe(200)
      expect(await resp.json()).toEqual({ ok: true })
    }
  })
})
