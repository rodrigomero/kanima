import type { Session } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'
import type { Tables } from '../types/database'

export type Professor = Tables<'professor'>

export interface EstadoDaSessao {
  sessao: Session | null
  professor: Professor | null
  /** true até a sessão inicial estar resolvida (inclusive a troca do código dos links de e-mail). */
  carregando: boolean
  sair: () => Promise<void>
  /** Recarrega os dados do professor (use depois de salvar o perfil, para o menu mostrar o valor novo). */
  atualizarProfessor: () => Promise<void>
}

export const SessaoContexto = createContext<EstadoDaSessao | null>(null)

export function useSessao(): EstadoDaSessao {
  const estado = useContext(SessaoContexto)
  if (!estado)
    throw new Error('useSessao precisa estar dentro de <SessaoProvider>.')
  return estado
}
