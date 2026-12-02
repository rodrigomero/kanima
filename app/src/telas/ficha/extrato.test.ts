import { filtrarExtrato, podeEstornar, tiposDoFiltro } from './extrato'

const linhas = [
  { id: 1, tipo: 'aula' as const, estornado: false },
  { id: 2, tipo: 'pagamento' as const, estornado: false },
  { id: 3, tipo: 'estorno' as const, estornado: false },
  { id: 4, tipo: 'ajuste' as const, estornado: true },
]

describe('filtros do extrato', () => {
  it('cada filtro mostra os tipos certos', () => {
    expect(filtrarExtrato(linhas, 'tudo')).toHaveLength(4)
    expect(filtrarExtrato(linhas, 'aulas').map((l) => l.id)).toEqual([1])
    expect(filtrarExtrato(linhas, 'pagamentos').map((l) => l.id)).toEqual([2])
    expect(filtrarExtrato(linhas, 'estornos').map((l) => l.id)).toEqual([3, 4])
    expect(tiposDoFiltro('tudo')).toBeNull()
  })
})

describe('botão Estornar', () => {
  it('só em pagamento e ajuste ainda não estornados', () => {
    expect(podeEstornar({ tipo: 'pagamento', estornado: false })).toBe(true)
    expect(podeEstornar({ tipo: 'ajuste', estornado: false })).toBe(true)
    expect(podeEstornar({ tipo: 'ajuste', estornado: true })).toBe(false)
    expect(podeEstornar({ tipo: 'pagamento', estornado: null })).toBe(true)
    expect(podeEstornar({ tipo: 'aula', estornado: false })).toBe(false)
    expect(podeEstornar({ tipo: 'estorno', estornado: false })).toBe(false)
  })
})
