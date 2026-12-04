import {
  adicionarDias,
  dataDoInstante,
  formatarDiaMes,
  formatarHora,
  inicioDaSemana,
  minutosDoDia,
} from '../../lib/datas'
import { somarCreditos } from '../../lib/numeros'
import type { StatusDaAula } from '../../ui'

/** "15:00": hora em que a aula termina (sem duração, conta 60 min). */
export function horaFinal(aula: {
  data_hora: string
  duracao_min: number | null
}): string {
  return formatarHora(
    new Date(
      new Date(aula.data_hora).getTime() + (aula.duracao_min ?? 60) * 60_000,
    ),
  )
}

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

interface ResumoDoDia {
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

/** Horário que a grade da semana sempre mostra: das 8h às 19h. */
const GRADE_PADRAO = { de: 8, ate: 19 } as const

/**
 * Faixa de horas da grade da semana: sempre das 8h às 19h e, se alguma aula
 * começar antes ou terminar depois, estende até a hora cheia que a contém.
 */
export function faixaDaGrade(
  aulas: { data_hora: string; duracao_min: number | null }[],
): { de: number; ate: number } {
  let de: number = GRADE_PADRAO.de
  let ate: number = GRADE_PADRAO.ate
  for (const a of aulas) {
    const inicio = minutosDoDia(a.data_hora)
    de = Math.min(de, Math.floor(inicio / 60))
    ate = Math.max(ate, Math.ceil((inicio + (a.duracao_min ?? 60)) / 60))
  }
  return { de, ate: Math.min(24, ate) }
}

interface NaGrade<T> {
  aula: T
  /** Minutos desde a meia-noite. */
  inicio: number
  fim: number
  /** Coluna da aula entre as que se sobrepõem (0, 1, ...). */
  coluna: number
  /** Quantas colunas o grupo de aulas sobrepostas ocupa. */
  colunas: number
}

/**
 * Distribui as aulas de um dia lado a lado quando os horários se sobrepõem:
 * cada grupo de aulas encavaladas divide a largura do dia em colunas.
 */
export function distribuirNaGrade<
  T extends { data_hora: string; duracao_min: number | null },
>(aulas: T[]): NaGrade<T>[] {
  const itens = aulas
    .map((aula) => {
      const inicio = minutosDoDia(aula.data_hora)
      return { aula, inicio, fim: inicio + (aula.duracao_min ?? 60) }
    })
    .sort((a, b) => a.inicio - b.inicio || a.fim - b.fim)
  const saida: NaGrade<T>[] = []
  let grupo: NaGrade<T>[] = []
  let fimDoGrupo = -Infinity
  let finsDasColunas: number[] = []
  const fecharGrupo = () => {
    for (const g of grupo) g.colunas = finsDasColunas.length
    saida.push(...grupo)
    grupo = []
    finsDasColunas = []
  }
  for (const item of itens) {
    if (item.inicio >= fimDoGrupo) {
      fecharGrupo()
      fimDoGrupo = item.fim
    }
    let coluna = finsDasColunas.findIndex((fim) => fim <= item.inicio)
    if (coluna === -1) coluna = finsDasColunas.length
    finsDasColunas[coluna] = item.fim
    grupo.push({ ...item, coluna, colunas: 1 })
    fimDoGrupo = Math.max(fimDoGrupo, item.fim)
  }
  fecharGrupo()
  return saida
}
