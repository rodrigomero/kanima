import type { StatusDaAula } from '../../api/aulas'
import {
  calcularIdade,
  formatarDiaMes,
  proximoAniversario,
} from '../../lib/datas'
import { somarCreditos, subtrairCreditos } from '../../lib/numeros'

export type FiltroDeAulas = 'todas' | 'realizadas' | 'faltas' | 'outras'

export const FILTROS_DE_AULAS: {
  valor: FiltroDeAulas
  rotulo: string
  status: readonly StatusDaAula[] | null
}[] = [
  { valor: 'todas', rotulo: 'Todas', status: null },
  { valor: 'realizadas', rotulo: 'Realizadas', status: ['realizada'] },
  { valor: 'faltas', rotulo: 'Faltas', status: ['falta_aluno'] },
  {
    valor: 'outras',
    rotulo: 'Canceladas e remarcadas',
    status: ['cancelada', 'remarcada'],
  },
]

export interface Cobertura {
  /** Quantas aulas futuras o saldo paga. */
  cobertas: number
  /** Instante da última aula paga; null se nenhuma. */
  ate: string | null
  /** Ids das aulas futuras que o saldo não cobre. */
  semCredito: Set<string>
}

interface AulaComCreditos {
  id: string
  data_hora: string
  creditos: number
}

/**
 * Até quando o saldo dá: tira primeiro as aulas que já passaram sem registro
 * (devem virar "realizada") e segue pelas futuras, em ordem, enquanto houver
 * crédito para a aula inteira.
 */
export function coberturaDoSaldo(
  saldo: number,
  semRegistro: AulaComCreditos[],
  futuras: AulaComCreditos[],
): Cobertura {
  let restante = subtrairCreditos(
    saldo,
    somarCreditos(...semRegistro.map((a) => a.creditos)),
  )
  let cobertas = 0
  let ate: string | null = null
  const semCredito = new Set<string>()
  for (const a of futuras) {
    if (semCredito.size === 0 && restante >= a.creditos) {
      restante = subtrairCreditos(restante, a.creditos)
      cobertas += 1
      ate = a.data_hora
    } else {
      semCredito.add(a.id)
    }
  }
  return { cobertas, ate, semCredito }
}

/** Créditos que a aula tirou do saldo (falta segue o `cobrar_falta`). */
export function descontoDaAula(
  aula: {
    status: StatusDaAula
    creditos: number
    cobrar_falta: boolean | null
  },
  cobrarFaltaDoAluno: boolean,
): number {
  if (aula.status === 'realizada') return aula.creditos
  if (aula.status === 'falta_aluno')
    return (aula.cobrar_falta ?? cobrarFaltaDoAluno) ? aula.creditos : 0
  return 0
}

/** "Dinossauros, espaço; música" → ["Dinossauros", "espaço", "música"]. */
export function separarTemas(texto: string | null | undefined): string[] {
  return (texto ?? '')
    .split(/[,;\n]/)
    .map((t) => t.trim())
    .filter(Boolean)
}

/** "faz 10 em 12/03" (ou "aniversário hoje"), a partir da data de nascimento. */
export function textoDoAniversario(nascimento: string, hoje: string): string {
  const proximo = proximoAniversario(nascimento, hoje)
  const idade = calcularIdade(nascimento, proximo)
  return proximo === hoje
    ? 'aniversário hoje'
    : `faz ${idade} em ${formatarDiaMes(proximo)}`
}
