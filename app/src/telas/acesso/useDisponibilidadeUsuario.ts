import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { ESPERA_USUARIO_MS, REGRA_USUARIO } from './esquemas'

export type Disponibilidade = 'verificando' | 'disponivel' | 'em_uso' | null

/**
 * Resultado da checagem de disponibilidade a partir do que foi consultado.
 * `atual` é o usuário que já é do próprio professor: conta como disponível.
 */
export function calcularDisponibilidade(
  usuario: string,
  checagem: { usuario: string; disponivel: boolean | null } | null,
  atual?: string,
): Disponibilidade {
  if (!REGRA_USUARIO.test(usuario)) return null
  if (atual && usuario === atual) return 'disponivel'
  if (checagem?.usuario !== usuario) return 'verificando'
  if (checagem.disponivel === null) return null // não deu para checar: o banco decide ao enviar
  return checagem.disponivel ? 'disponivel' : 'em_uso'
}

/** Checa (com espera) se o nome de usuário digitado está livre. */
export function useDisponibilidadeUsuario(
  usuario: string,
  atual?: string,
): Disponibilidade {
  const [checagem, setChecagem] = useState<{
    usuario: string
    disponivel: boolean | null
  } | null>(null)
  const valido = REGRA_USUARIO.test(usuario)
  const proprio = !!atual && usuario === atual

  useEffect(() => {
    if (!valido || proprio) return
    let cancelado = false
    const espera = setTimeout(() => {
      void supabase
        .rpc('usuario_disponivel', { p_usuario: usuario })
        .then(({ data, error }) => {
          if (cancelado) return
          setChecagem({ usuario, disponivel: error ? null : !!data })
        })
    }, ESPERA_USUARIO_MS)
    return () => {
      cancelado = true
      clearTimeout(espera)
    }
  }, [usuario, valido, proprio])

  return calcularDisponibilidade(usuario, checagem, atual)
}
