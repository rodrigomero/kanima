import {
  adicionarDias,
  dataDoInstante,
  formatarDiaMes,
  inicioDaSemana,
  minutosDoDia,
} from '../../lib/datas'
import { somarCreditos } from '../../lib/numeros'
import type { StatusDaAula } from '../../ui'

/** O mínimo que a agenda precisa de uma aula para montar a semana e o dia. */
export interface AulaBase {
  data_hora: string
  duracao_min: number | null
  creditos: number
  status: StatusDaAula
}

export interface DiaDaSemana<T> {
  /** "AAAA-MM-DD" */
  data: string
  aulas: T[]
}

/**
 * Semana de segunda a sábado (o domingo só entra se houver aula nele), com as
 * aulas de cada dia em ordem de horário. O dia de cada aula é o de São Paulo.
 */
export function montarSemana<T extends AulaBase>(
  aulas: T[],
  segunda: string,
): DiaDaSemana<T>[] {
  const ordenadas = [...aulas].sort((a, b) =>
    a.data_hora.localeCompare(b.data_hora),
  )
  const dias: DiaDaSemana<T>[] = []
  for (let i = 0; i < 7; i++) {
    const data = adicionarDias(segunda, i)
    const doDia = ordenadas.filter((a) => dataDoInstante(a.data_hora) === data)
    if (i === 6 && doDia.length === 0) continue
    dias.push({ data, aulas: doDia })
  }
  return dias
}

/** Segunda-feira da semana de um dia (reexporta para as telas). */
export const segundaDaSemana = inicioDaSemana

/** "30/11 – 05/12", do primeiro ao último dia mostrado. */
export function rotuloDaSemana(dias: { data: string }[]): string {
  const primeiro = dias[0]
  const ultimo = dias[dias.length - 1]
  if (!primeiro || !ultimo) return ''
  return `${formatarDiaMes(primeiro.data)} – ${formatarDiaMes(ultimo.data)}`
}

/** Aula `agendada` cujo horário já passou: falta o registro. */
export function ehSemRegistro(
  aula: { status: StatusDaAula; data_hora: string },
  agora: Date,
): boolean {
  return aula.status === 'agendada' && new Date(aula.data_hora) < agora
}

/**
 * Horas (0 a 23) da linha do tempo de um dia: da hora da primeira aula menos
 * uma até a hora em que a última termina. Sem aulas, lista vazia.
 */
export function faixaDeHoras(
  aulas: { data_hora: string; duracao_min: number | null }[],
): number[] {
  if (aulas.length === 0) return []
  let primeira = Infinity
  let ultima = -Infinity
  for (const a of aulas) {
    const inicio = minutosDoDia(a.data_hora)
    primeira = Math.min(primeira, inicio)
    ultima = Math.max(ultima, inicio + (a.duracao_min ?? 60))
  }
  const de = Math.max(0, Math.floor(primeira / 60) - 1)
  const ate = Math.min(23, Math.floor(ultima / 60))
  const horas: number[] = []
  for (let h = de; h <= ate; h++) horas.push(h)
  return horas
}

/** "15:00" a partir da hora cheia. */
export function rotuloDaHora(hora: number): string {
  return `${String(hora).padStart(2, '0')}:00`
}

export interface ResumoDoDia {
  aulas: number
  creditosPrevistos: number
  registradas: number
}

/**
 * Resumo do dia: não conta canceladas nem remarcadas. "Registradas" são as
 * que já têm resultado (realizada ou falta do aluno).
 */
export function resumirDia(aulas: AulaBase[]): ResumoDoDia {
  const validas = aulas.filter(
    (a) => a.status !== 'cancelada' && a.status !== 'remarcada',
  )
  return {
    aulas: validas.length,
    creditosPrevistos: somarCreditos(...validas.map((a) => a.creditos)),
    registradas: validas.filter(
      (a) => a.status === 'realizada' || a.status === 'falta_aluno',
    ).length,
  }
}
