import { useSyncExternalStore } from 'react'

const EVENTO = 'kanima:flag-local'

function ler(chave: string): boolean {
  try {
    return localStorage.getItem(chave) !== null
  } catch {
    return false
  }
}

/** Grava uma marca no navegador e avisa quem está lendo (na mesma aba). */
export function gravarFlagLocal(chave: string): void {
  try {
    localStorage.setItem(chave, '1')
  } catch {
    // sem armazenamento: a marca só vale até recarregar
  }
  window.dispatchEvent(new Event(EVENTO))
}

function assinar(aviso: () => void): () => void {
  window.addEventListener(EVENTO, aviso)
  window.addEventListener('storage', aviso)
  return () => {
    window.removeEventListener(EVENTO, aviso)
    window.removeEventListener('storage', aviso)
  }
}

/** Lê uma marca do `localStorage` e renderiza de novo quando ela muda. */
export function useFlagLocal(chave: string): boolean {
  return useSyncExternalStore(
    assinar,
    () => ler(chave),
    () => false,
  )
}
