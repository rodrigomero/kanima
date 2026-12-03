import { useNavigate } from 'react-router'
import type { AlunoDaLista } from '../../api/alunos'
import type { Guia } from '../../api/guia'
import { guiaCompleto, PASSOS_DO_GUIA } from '../../lib/guia'
import { Button, Steps, type Passo } from '../../ui'
import estilos from './Agenda.module.css'

export interface BoasVindasProps {
  guia: Guia
  nome: string
  onRegistrarPagamento: (aluno: AlunoDaLista) => void
}

/** Guia de 4 passos para a conta nova (desenho `BemVindo`). */
export function BoasVindas({
  guia,
  nome,
  onRegistrarPagamento,
}: BoasVindasProps) {
  const navegar = useNavigate()
  const tudo = guiaCompleto(guia.progresso)
  const aluno = guia.primeiroAluno

  const acoes: Record<string, { ir: () => void; desligado: boolean }> = {
    temAluno: { ir: () => void navegar('/alunos'), desligado: false },
    temHorario: { ir: () => void navegar('/horarios'), desligado: !aluno },
    temPagamento: {
      ir: () => aluno && onRegistrarPagamento(aluno),
      desligado: !aluno,
    },
    visitouPerfil: { ir: () => void navegar('/perfil'), desligado: false },
  }

  const passos: Passo[] = PASSOS_DO_GUIA.map((p) => {
    const acao = acoes[p.chave]
    return {
      done: guia.progresso[p.chave],
      title: p.titulo,
      description: p.descricao,
      action: (
        <Button
          size="sm"
          variant={acao?.desligado ? undefined : 'primary'}
          disabled={acao?.desligado}
          onClick={acao?.ir}
        >
          {p.botao}
        </Button>
      ),
    }
  })

  const primeiroNome = nome.split(' ')[0] ?? nome
  return (
    <section aria-label="Boas-vindas" className={estilos.guia}>
      <h2 className={estilos.tituloDoGuia}>
        {tudo ? 'Tudo pronto!' : `Bem-vindo(a), ${primeiroNome}!`}
      </h2>
      <div className={estilos.subDoGuia}>
        {tudo
          ? 'Você já configurou o essencial. Boas aulas!'
          : 'Quatro passos rápidos para deixar o Kanima do seu jeito.'}
      </div>
      <Steps steps={passos} />
      <div className={estilos.fecharGuia}>
        <Button size="sm" onClick={guia.dispensar}>
          {tudo ? 'Fechar' : 'Dispensar este guia'}
        </Button>
      </div>
    </section>
  )
}
