import type { Session } from '@supabase/supabase-js'
import { useQueryClient } from '@tanstack/react-query'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { supabase } from '../lib/supabase'
import {
  SessaoContexto,
  type EstadoDaSessao,
  type Professor,
} from './sessao-contexto'

export function SessaoProvider({ children }: { children: ReactNode }) {
  const cliente = useQueryClient()
  // Usuário da última sessão vista (undefined = nenhuma ainda).
  const usuarioAnterior = useRef<string | null | undefined>(undefined)
  const [sessao, setSessao] = useState<Session | null>(null)
  const [inicialResolvida, setInicialResolvida] = useState(false)
  // Professor carregado e de quem é (para não mostrar dados do usuário anterior)
  const [carregado, setCarregado] = useState<{
    id: string
    dados: Professor | null
  } | null>(null)

  useEffect(() => {
    // O primeiro evento (INITIAL_SESSION) só chega depois de o cliente terminar
    // de iniciar, o que inclui trocar o código (PKCE) dos links de e-mail.
    // Dentro do callback não se chama o Supabase (risco de travar): só guarda o estado.
    const { data } = supabase.auth.onAuthStateChange((_evento, nova) => {
      // Saiu ou trocou de conta: apaga o cache das consultas, para a conta
      // nova nunca ver (nem por um instante) os dados da anterior.
      const usuario = nova?.user.id ?? null
      if (
        usuarioAnterior.current !== undefined &&
        usuarioAnterior.current !== usuario
      ) {
        cliente.clear()
      }
      usuarioAnterior.current = usuario
      setSessao(nova)
      setInicialResolvida(true)
    })
    return () => data.subscription.unsubscribe()
  }, [cliente])

  const idDoUsuario = sessao?.user.id
  useEffect(() => {
    if (!idDoUsuario) return
    let cancelado = false
    supabase
      .from('professor')
      .select('*')
      .eq('id', idDoUsuario)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelado) setCarregado({ id: idDoUsuario, dados: data ?? null })
      })
    return () => {
      cancelado = true
    }
  }, [idDoUsuario])

  // undefined = ainda não carregado para o usuário atual
  const professor =
    idDoUsuario && carregado?.id === idDoUsuario ? carregado.dados : undefined

  const atualizarProfessor = useCallback(async () => {
    if (!idDoUsuario) return
    const { data } = await supabase
      .from('professor')
      .select('*')
      .eq('id', idDoUsuario)
      .maybeSingle()
    if (data) setCarregado({ id: idDoUsuario, dados: data })
  }, [idDoUsuario])

  const sair = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const estado = useMemo<EstadoDaSessao>(
    () => ({
      sessao,
      professor: professor ?? null,
      carregando:
        !inicialResolvida || (sessao !== null && professor === undefined),
      sair,
      atualizarProfessor,
    }),
    [sessao, professor, inicialResolvida, sair, atualizarProfessor],
  )

  return (
    <SessaoContexto.Provider value={estado}>{children}</SessaoContexto.Provider>
  )
}
