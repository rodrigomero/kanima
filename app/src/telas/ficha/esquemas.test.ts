import { esquemaAjuste, esquemaPagamento } from './esquemas'
import { hojeSP } from '../../lib/datas'

describe('esquemaPagamento', () => {
  const ok = { valor: '280', creditos: '3', data: hojeSP(), descricao: '' }
  it('aceita vírgula e rejeita zero, vazio e data futura', () => {
    expect(
      esquemaPagamento.safeParse({ ...ok, valor: '92,5', creditos: '1,5' })
        .success,
    ).toBe(true)
    expect(esquemaPagamento.safeParse({ ...ok, valor: '0' }).success).toBe(
      false,
    )
    expect(esquemaPagamento.safeParse({ ...ok, creditos: '' }).success).toBe(
      false,
    )
    expect(
      esquemaPagamento.safeParse({ ...ok, data: '2999-01-01' }).success,
    ).toBe(false)
  })
})

describe('esquemaAjuste', () => {
  const ok = { creditos: '-0,5', data: hojeSP(), motivo: 'Cortesia' }
  it('aceita negativo, exige motivo e créditos diferentes de zero', () => {
    expect(esquemaAjuste.safeParse(ok).success).toBe(true)
    expect(esquemaAjuste.safeParse({ ...ok, creditos: '0' }).success).toBe(
      false,
    )
    expect(esquemaAjuste.safeParse({ ...ok, motivo: '  ' }).success).toBe(false)
  })
})
