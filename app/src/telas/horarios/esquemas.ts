import { z } from 'zod'
import { lerDecimal } from '../../lib/numeros'

const texto = z.string().trim()

export const MSG_DIAS = 'Escolha pelo menos um dia da semana.'
export const MSG_DIA = 'Escolha o dia da semana.'
export const MSG_HORA = 'Informe a hora de início.'
export const MSG_DURACAO = 'Informe a duração em minutos (maior que zero).'
export const MSG_CREDITOS = 'Informe os créditos por aula (maior que zero).'
export const MSG_VIGENTE_DE = 'Informe a data de início.'
export const MSG_VIGENTE_ATE = 'O fim não pode ser antes do início.'
export const MSG_ULTIMA = 'Informe a data da última aula.'

const duracao = texto.refine((v) => {
  const n = lerDecimal(v)
  return n !== null && Number.isInteger(n) && n > 0 && n <= 1440
}, MSG_DURACAO)

const creditos = texto.refine((v) => {
  const n = lerDecimal(v)
  return n !== null && n > 0
}, MSG_CREDITOS)

export const esquemaHorario = z.object({
  hora: texto.min(1, MSG_HORA),
  duracao,
  creditos,
  vigenteDe: z.string().min(1, MSG_VIGENTE_DE),
  vigenteAte: z.string(),
})
export type DadosDoHorario = z.infer<typeof esquemaHorario>

/** A data final (opcional) não pode ser antes da inicial. */
export const esquemaNovoHorario = esquemaHorario.refine(
  (d) => !d.vigenteAte || d.vigenteAte >= d.vigenteDe,
  { message: MSG_VIGENTE_ATE, path: ['vigenteAte'] },
)

export const esquemaEncerrar = z.object({
  ultima: z.string().min(1, MSG_ULTIMA),
})
export type DadosDoEncerramento = z.infer<typeof esquemaEncerrar>
