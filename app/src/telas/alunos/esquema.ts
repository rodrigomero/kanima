import { z } from 'zod'
import type { DadosDoAluno, DadosDoResponsavel } from '../../api/alunos'
import { lerDecimal } from '../../lib/numeros'

export const RESPONSAVEL_NOVO = '__novo'
export const RESPONSAVEL_NENHUM = '__nenhum'

export const MSG_NOME = 'Informe o nome do aluno.'
export const MSG_VALOR = 'Informe o valor da aula (maior que zero).'
export const MSG_LIMITE = 'Informe um número (0 ou mais).'
export const MSG_VENCIMENTO = 'Informe um dia de 1 a 31.'
export const MSG_NOME_RESPONSAVEL = 'Informe o nome do responsável.'

const texto = z.string().trim()

export const esquemaAluno = z
  .object({
    nome: texto.min(1, MSG_NOME),
    escola: texto,
    serie: texto,
    contato: texto,
    data_vinculo: z.string(),
    endereco: texto,
    valor_aula: texto.refine((v) => {
      const n = lerDecimal(v)
      return n !== null && n > 0
    }, MSG_VALOR),
    limite_alerta: texto.refine((v) => {
      if (v === '') return true
      const n = lerDecimal(v)
      return n !== null && n >= 0
    }, MSG_LIMITE),
    cobrar_falta: z.boolean(),
    data_nascimento: z.string(),
    objetivo: texto,
    temas_interesses: texto,
    restricoes: texto,
    observacoes: texto,
    // um id de responsável existente, RESPONSAVEL_NOVO ou RESPONSAVEL_NENHUM
    responsavel: z.string(),
    resp_nome: texto,
    resp_celular: texto,
    resp_email: texto,
    resp_forma_pagamento: texto,
    resp_dia_vencimento: texto.refine((v) => {
      if (v === '') return true
      return /^\d{1,2}$/.test(v) && Number(v) >= 1 && Number(v) <= 31
    }, MSG_VENCIMENTO),
    resp_observacoes: texto,
  })
  .superRefine((d, ctx) => {
    if (d.responsavel === RESPONSAVEL_NOVO && !d.resp_nome) {
      ctx.addIssue({
        code: 'custom',
        path: ['resp_nome'],
        message: MSG_NOME_RESPONSAVEL,
      })
    }
  })

export type DadosDoFormulario = z.infer<typeof esquemaAluno>

const vazioParaNulo = (v: string) => (v === '' ? null : v)

/** Dados do aluno prontos para gravar (sem o responsável, que o chamador resolve). */
export function montarAluno(d: DadosDoFormulario): DadosDoAluno {
  return {
    nome: d.nome,
    escola: vazioParaNulo(d.escola),
    serie: vazioParaNulo(d.serie),
    contato: vazioParaNulo(d.contato),
    endereco: vazioParaNulo(d.endereco),
    data_vinculo: vazioParaNulo(d.data_vinculo),
    valor_aula: lerDecimal(d.valor_aula) ?? 0,
    limite_alerta:
      d.limite_alerta === '' ? 1 : (lerDecimal(d.limite_alerta) ?? 1),
    cobrar_falta: d.cobrar_falta,
    data_nascimento: vazioParaNulo(d.data_nascimento),
    objetivo: vazioParaNulo(d.objetivo),
    temas_interesses: vazioParaNulo(d.temas_interesses),
    restricoes: vazioParaNulo(d.restricoes),
    observacoes: vazioParaNulo(d.observacoes),
  }
}

export function montarResponsavel(d: DadosDoFormulario): DadosDoResponsavel {
  return {
    nome: d.resp_nome,
    celular: vazioParaNulo(d.resp_celular),
    email: vazioParaNulo(d.resp_email),
    forma_pagamento: vazioParaNulo(d.resp_forma_pagamento),
    dia_vencimento:
      d.resp_dia_vencimento === '' ? null : Number(d.resp_dia_vencimento),
    observacoes: vazioParaNulo(d.resp_observacoes),
  }
}
