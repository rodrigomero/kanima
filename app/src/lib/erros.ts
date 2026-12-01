export const ERRO_PADRAO = 'Algo deu errado. Tente de novo.'

function ehObjeto(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null
}

/**
 * Mensagem de erro para mostrar ao usuário. Serve para erros do Supabase
 * (Postgrest/RPC, Auth) e das Edge Functions. Mensagens técnicas em inglês
 * (rede, HTTP) viram o texto padrão.
 */
export function mensagemDeErro(erro: unknown): string {
  if (!ehObjeto(erro))
    return typeof erro === 'string' && erro ? erro : ERRO_PADRAO
  const msg = erro.message
  if (typeof msg !== 'string' || !msg.trim()) return ERRO_PADRAO
  if (/failed to fetch|networkerror|load failed|non-2xx|fetch/i.test(msg)) {
    return ERRO_PADRAO
  }
  return msg
}

/**
 * Corpo JSON da resposta de uma Edge Function que falhou (por exemplo
 * `{ erro: "credenciais" }`). Devolve null se não houver corpo legível.
 */
export async function corpoDoErroDeFuncao(
  erro: unknown,
): Promise<Record<string, unknown> | null> {
  if (!ehObjeto(erro)) return null
  const contexto = erro.context
  if (!(contexto instanceof Response)) return null
  try {
    const corpo: unknown = await contexto.clone().json()
    return ehObjeto(corpo) ? corpo : null
  } catch {
    return null
  }
}
