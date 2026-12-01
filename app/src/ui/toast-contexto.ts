import { createContext, useContext } from 'react'

export interface ToastApi {
  /** Mostra uma mensagem que some sozinha após 4 segundos. */
  mostrar: (mensagem: string) => void
}

export const ToastContexto = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const api = useContext(ToastContexto)
  if (!api) throw new Error('useToast precisa estar dentro de <ToastProvider>.')
  return api
}
