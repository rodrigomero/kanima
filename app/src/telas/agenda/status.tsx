import {
  Calendar,
  CheckCircle,
  Hourglass,
  Repeat,
  UserXmark,
  XmarkCircle,
} from 'iconoir-react'
import type { ReactNode } from 'react'
import type { StatusDaAula, TomDoBadge } from '../../ui'
import { ehSemRegistro } from './semana'

export interface Status {
  rotulo: string
  tom: TomDoBadge
  icone: ReactNode
}

/** Rótulo, tom e ícone do status de uma aula (com "Sem registro"). */
export function statusDaAula(
  aula: { status: StatusDaAula; data_hora: string },
  agora: Date,
): Status {
  switch (aula.status) {
    case 'agendada':
      return ehSemRegistro(aula, agora)
        ? { rotulo: 'Sem registro', tom: 'warn', icone: <Hourglass /> }
        : { rotulo: 'Agendada', tom: 'info', icone: <Calendar /> }
    case 'realizada':
      return { rotulo: 'Realizada', tom: 'ok', icone: <CheckCircle /> }
    case 'falta_aluno':
      return { rotulo: 'Falta do aluno', tom: 'warn', icone: <UserXmark /> }
    case 'cancelada':
      return { rotulo: 'Cancelada', tom: 'neutral', icone: <XmarkCircle /> }
    case 'remarcada':
      return { rotulo: 'Remarcada', tom: 'neutral', icone: <Repeat /> }
  }
}
