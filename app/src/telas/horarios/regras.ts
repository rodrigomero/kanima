import { formatarCreditos } from '../../lib/numeros'

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

/** "Qua" (0 = domingo). */
export function nomeDoDia(dia: number): string {
  return DIAS[dia] ?? ''
}

/** Minutos desde a meia-noite de "16:30" (ou "16:30:00"). */
export function emMinutos(hora: string): number {
  const [h = 0, m = 0] = hora.split(':').map(Number)
  return h * 60 + m
}

/** "16:00" + 30 min → "16:30". Passa da meia-noite volta ao início do dia. */
export function horaFinal(hora: string, duracaoMin: number): string {
  const total = (emMinutos(hora) + duracaoMin) % (24 * 60)
  const h = String(Math.floor(total / 60)).padStart(2, '0')
  const m = String(total % 60).padStart(2, '0')
  return `${h}:${m}`
}

/** "16:00–16:30". */
export function faixaDeHorario(hora: string, duracaoMin: number): string {
  return `${hora.slice(0, 5)}–${horaFinal(hora, duracaoMin)}`
}

export interface Faixa {
  hora: string
  duracaoMin: number
}

/** Duas aulas se sobrepõem só se uma começa antes de a outra terminar (encostar não conta). */
export function sobrepoe(a: Faixa, b: Faixa): boolean {
  return (
    emMinutos(a.hora) < emMinutos(b.hora) + b.duracaoMin &&
    emMinutos(b.hora) < emMinutos(a.hora) + a.duracaoMin
  )
}

export interface HorarioParaConflito {
  id: string
  dia_semana: number
  hora_inicio: string
  duracao_min: number
  vigente_ate: string | null
  aluno: { nome: string; ativo: boolean }
}

/**
 * Horários vigentes de alunos ativos, no mesmo dia, que se sobrepõem ao
 * pretendido. `ignorarId` é o horário que está sendo editado.
 */
export function acharConflitos(
  existentes: HorarioParaConflito[],
  pretendido: { dia: number; hora: string; duracaoMin: number },
  hoje: string,
  ignorarId?: string,
): HorarioParaConflito[] {
  return existentes.filter(
    (h) =>
      h.id !== ignorarId &&
      h.dia_semana === pretendido.dia &&
      h.aluno.ativo &&
      (h.vigente_ate === null || h.vigente_ate >= hoje) &&
      sobrepoe(
        { hora: h.hora_inicio, duracaoMin: h.duracao_min },
        { hora: pretendido.hora, duracaoMin: pretendido.duracaoMin },
      ),
  )
}

/** "Qua 16:00: conflita com Pedro (16:00–16:30)." */
export function textoDoConflito(
  dia: number,
  hora: string,
  outro: HorarioParaConflito,
): string {
  return `${nomeDoDia(dia)} ${hora.slice(0, 5)}: conflita com ${outro.aluno.nome} (${faixaDeHorario(outro.hora_inicio, outro.duracao_min)}).`
}

/** Créditos sugeridos pela duração: minutos ÷ 60 no 0,5 mais próximo, no mínimo 0,5. */
export function sugerirCreditosDaDuracao(duracaoMin: number): number {
  if (!Number.isFinite(duracaoMin) || duracaoMin <= 0) return 1
  return Math.max(0.5, Math.round((duracaoMin / 60) * 2) / 2)
}

/** Texto dos créditos sugeridos, como o campo mostra ("0,5", "1"). */
export function textoDosCreditosSugeridos(duracaoMin: number): string {
  return formatarCreditos(sugerirCreditosDaDuracao(duracaoMin))
}

export interface AulaAgendada {
  horario_id: string
  data_hora: string
}

/** Aulas agendadas do horário a partir de `agora` (a coluna "Aulas futuras"). */
export function contarFuturas(
  aulas: AulaAgendada[],
  horarioId: string,
  agora: Date,
): number {
  return aulas.filter(
    (a) =>
      a.horario_id === horarioId &&
      new Date(a.data_hora).getTime() >= agora.getTime(),
  ).length
}

/**
 * Aulas agendadas do horário com data (em São Paulo) depois de `ultima`:
 * são as que `encerrar_horario` cancela.
 */
export function contarDepoisDe(
  aulas: AulaAgendada[],
  horarioId: string,
  ultima: string,
  dataLocalDe: (instante: string) => string,
): number {
  return aulas.filter(
    (a) => a.horario_id === horarioId && dataLocalDe(a.data_hora) > ultima,
  ).length
}
