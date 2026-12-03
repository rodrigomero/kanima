import { useAlunos } from '../../api/alunos'
import type { AulaDaAgenda } from '../../api/aulas'
import { AlterarRegistroModal } from './AlterarRegistroModal'
import { CancelarModal } from './CancelarModal'
import { FaltaModal } from './FaltaModal'
import { NovaAulaModal } from './NovaAulaModal'
import { RealizadaModal } from './RealizadaModal'
import { RemarcarModal } from './RemarcarModal'

export type JanelaDeAula =
  | {
      tipo: 'realizada' | 'falta' | 'cancelar' | 'remarcar' | 'alterar'
      aula: AulaDaAgenda
    }
  | { tipo: 'nova'; dia: string; alunoId?: string }

export interface JanelasDeAulaProps {
  janela: JanelaDeAula | null
  onClose: () => void
  /** Abre outra janela (a de "Registrar nessa aula"). */
  onAbrir: (janela: JanelaDeAula) => void
  /** Leva a agenda para o dia (depois de remarcar ou criar). */
  onIrParaDia?: (data: string) => void
}

/** As janelas de aula, usadas pela Agenda e (Etapa 11) pelas Notificações. */
export function JanelasDeAula({
  janela,
  onClose,
  onAbrir,
  onIrParaDia,
}: JanelasDeAulaProps) {
  const alunos = useAlunos()
  if (!janela) return null
  const todos = alunos.data ?? []
  if (janela.tipo === 'nova') {
    return (
      <NovaAulaModal
        alunosAtivos={todos.filter((a) => a.ativo)}
        diaInicial={janela.dia}
        alunoInicial={janela.alunoId}
        onClose={onClose}
        onIrParaDia={(d) => onIrParaDia?.(d)}
        onRegistrarNessa={(aula) => onAbrir({ tipo: 'realizada', aula })}
      />
    )
  }
  const aluno = todos.find((a) => a.id === janela.aula.aluno_id)
  if (!aluno) return null
  const base = { aula: janela.aula, aluno, onClose }
  const key = janela.aula.id
  switch (janela.tipo) {
    case 'realizada':
      return <RealizadaModal key={key} {...base} />
    case 'falta':
      return <FaltaModal key={key} {...base} />
    case 'cancelar':
      return <CancelarModal key={key} {...base} />
    case 'remarcar':
      return <RemarcarModal key={key} {...base} onIrParaDia={onIrParaDia} />
    case 'alterar':
      return <AlterarRegistroModal key={key} {...base} />
  }
}
