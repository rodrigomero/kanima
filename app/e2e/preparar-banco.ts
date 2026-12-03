import { execSync } from 'node:child_process'

/** Recria o banco local com a demonstração (davi / demo1234) antes dos testes. */
export default async function prepararBanco() {
  // As funções de login precisam estar servidas; sem elas nada entra.
  try {
    await fetch('http://127.0.0.1:54321/functions/v1/login', {
      method: 'OPTIONS',
    })
  } catch {
    throw new Error(
      'O Supabase local não responde. Rode `supabase start` e, em outro terminal, `supabase functions serve`.',
    )
  }
  execSync('npm run db:reset', { stdio: 'inherit' })
  const resposta = await fetch('http://127.0.0.1:54321/functions/v1/login', {
    method: 'OPTIONS',
  }).catch(() => null)
  if (!resposta) {
    throw new Error(
      'As Edge Functions pararam depois do reset. Reinicie `supabase functions serve` e rode de novo.',
    )
  }
}
