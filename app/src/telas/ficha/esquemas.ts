import { z } from 'zod'
import { hojeSP } from '../../lib/datas'
import { lerDecimal } from '../../lib/numeros'

const texto = z.string().trim()

export const MSG_VALOR_PAGO = 'Informe o valor pago (maior que zero).'
export const MSG_CREDITOS =
  'Informe quantos créditos o pagamento vale (maior que zero).'
export const MSG_DATA = 'Informe a data.'
export const MSG_DATA_FUTURA = 'A data não pode ser no futuro.'
export const MSG_AJUSTE =
  'Informe os créditos (diferente de zero, use − para tirar).'
export const MSG_MOTIVO = 'Informe o motivo do ajuste.'

const positivo = (mensagem: string) =>
  texto.refine((v) => {
    const n = lerDecimal(v)
    return n !== null && n > 0
  }, mensagem)

const dataAteHoje = z
  .string()
  .min(1, MSG_DATA)
  .refine((d) => d <= hojeSP(), MSG_DATA_FUTURA)

export const esquemaPagamento = z.object({
  valor: positivo(MSG_VALOR_PAGO),
  creditos: positivo(MSG_CREDITOS),
  data: dataAteHoje,
  descricao: texto,
})
export type DadosDoPagamento = z.infer<typeof esquemaPagamento>

export const esquemaAjuste = z.object({
  creditos: texto.refine((v) => {
    const n = lerDecimal(v)
    return n !== null && n !== 0
  }, MSG_AJUSTE),
  data: dataAteHoje,
  motivo: texto.min(1, MSG_MOTIVO),
})
export type DadosDoAjuste = z.infer<typeof esquemaAjuste>
