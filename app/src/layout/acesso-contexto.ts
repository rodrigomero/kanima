import { createContext, useContext } from 'react'

/** Quem precisa confirmar o e-mail: o e-mail (veio do cadastro) ou o que foi digitado no login. */
export type PendenteDeConfirmacao =
  { tipo: 'email'; valor: string } | { tipo: 'identificador'; valor: string }

export interface EstadoDoAcesso {
  pendente: PendenteDeConfirmacao | null
  definirPendente: (p: PendenteDeConfirmacao | null) => void
}

/** Guardado só em memória (nunca em localStorage). Se a página recarregar, some. */
export const AcessoContexto = createContext<EstadoDoAcesso | null>(null)

export function useAcesso(): EstadoDoAcesso {
  const estado = useContext(AcessoContexto)
  if (!estado) throw new Error('useAcesso precisa estar dentro do AuthLayout.')
  return estado
}

// Aviso para a próxima visita ao /entrar (ex.: "Senha alterada"). Fica só em memória:
// não usa o estado da navegação porque o redirecionamento da rota protegida, que
// acontece quando a sessão da recuperação termina, o descartaria.
let avisoDeAcesso: string | null = null
export const definirAvisoDeAcesso = (aviso: string | null) => {
  avisoDeAcesso = aviso
}
export const lerAvisoDeAcesso = () => avisoDeAcesso
