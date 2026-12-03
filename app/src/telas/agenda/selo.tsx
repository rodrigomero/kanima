import {
  Calendar,
  CheckCircle,
  Hourglass,
  Repeat,
  UserXmark,
  XmarkCircle,
} from 'iconoir-react'
import type { StatusDaAula } from '../../ui'
import { Badge } from '../../ui'
import { ehSemRegistro } from './semana'

/** Selo de status da aula: branco com borda, para não sumir no fundo do cartão. */
export function SeloDaAula({
  aula,
  agora,
}: {
  aula: { status: StatusDaAula; data_hora: string }
  agora: Date
}) {
  switch (aula.status) {
    case 'agendada':
      return ehSemRegistro(aula, agora) ? (
        <Badge tone="warn" outline icon={<Hourglass />}>
          Sem registro
        </Badge>
      ) : (
        <Badge tone="info" outline icon={<Calendar />}>
          Agendada
        </Badge>
      )
    case 'realizada':
      return (
        <Badge tone="ok" outline icon={<CheckCircle />}>
          Realizada
        </Badge>
      )
    case 'falta_aluno':
      return (
        <Badge tone="warn" outline icon={<UserXmark />}>
          Falta do aluno
        </Badge>
      )
    case 'cancelada':
      return (
        <Badge tone="neutral" outline icon={<XmarkCircle />}>
          Cancelada
        </Badge>
      )
    case 'remarcada':
      return (
        <Badge tone="neutral" outline icon={<Repeat />}>
          Remarcada
        </Badge>
      )
  }
}
