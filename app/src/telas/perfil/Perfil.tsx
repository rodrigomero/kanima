import { useEffect } from 'react'
import { marcarPerfilVisitado } from '../../api/guia'
import { useSessao } from '../../auth/sessao-contexto'
import { Button } from '../../ui'
import { AlterarSenha } from './AlterarSenha'
import { DadosDaConta } from './DadosDaConta'
import estilos from './Perfil.module.css'

export function Perfil() {
  const { professor, sair } = useSessao()
  const id = professor?.id
  // Visitar o perfil é um passo do guia de boas-vindas da Agenda.
  useEffect(() => {
    if (id) marcarPerfilVisitado(id)
  }, [id])

  return (
    <>
      <h1 className={estilos.titulo}>Meu perfil</h1>
      {professor && (
        <div className={estilos.cartoes}>
          <DadosDaConta professor={professor} />
          <AlterarSenha professor={professor}>
            <div className={estilos.sair}>
              <Button variant="danger" onClick={() => void sair()}>
                Sair da conta
              </Button>
            </div>
          </AlterarSenha>
        </div>
      )}
    </>
  )
}
