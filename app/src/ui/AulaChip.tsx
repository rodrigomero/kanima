import type { CSSProperties } from 'react'
import type { Database } from '../types/database'
import { cx } from './cx'

export type StatusDaAula = Database['public']['Enums']['status_aula']

export interface AulaChipProps {
  time: string
  name: string
  detail?: string
  /** Cor do aluno, de 1 a 10 (corDoAluno). */
  color?: number
  status?: StatusDaAula
  /** Aula passada sem registro. */
  pending?: boolean
  onClick?: () => void
}

type EstiloComVariaveis = CSSProperties & Record<'--c' | '--cs', string>

export function AulaChip({
  time,
  name,
  detail,
  color = 1,
  status = 'agendada',
  pending,
  onClick,
}: AulaChipProps) {
  const estilo: EstiloComVariaveis = {
    '--c': `var(--aluno-${color})`,
    '--cs': `var(--aluno-${color}-soft)`,
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        'kn-chip',
        `kn-chip--${status}`,
        pending && 'kn-chip--pending',
      )}
      style={estilo}
    >
      <span className="kn-chip__time">{(pending ? '⏳ ' : '') + time}</span>
      {name + (detail ? ` · ${detail}` : '')}
    </button>
  )
}
