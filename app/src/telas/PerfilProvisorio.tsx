import { useEffect } from 'react'
import { marcarPerfilVisitado } from '../api/guia'
import { useSessao } from '../auth/sessao-contexto'
import { Pagina } from './Pagina'

/** Provisório até a Etapa 12: só marca que o professor visitou o perfil (passo do guia). */
export function PerfilProvisorio() {
  const { professor } = useSessao()
  const id = professor?.id
  useEffect(() => {
    if (id) marcarPerfilVisitado(id)
  }, [id])
  return <Pagina titulo="Meu perfil" />
}
