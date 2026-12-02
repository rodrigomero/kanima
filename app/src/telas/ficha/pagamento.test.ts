import { calcularAviso, sugerirCreditos, textoDoAviso } from './pagamento'

describe('sugerirCreditos', () => {
  it('divide pelo valor da aula e arredonda para o 0,5 mais próximo', () => {
    expect(sugerirCreditos(280, 100)).toBe(3)
    expect(sugerirCreditos(150, 100)).toBe(1.5)
    expect(sugerirCreditos(130, 100)).toBe(1.5)
    expect(sugerirCreditos(120, 100)).toBe(1)
    expect(sugerirCreditos(580, 100)).toBe(6)
  })
  it('sem valor ou sem valor de aula, não sugere nada', () => {
    expect(sugerirCreditos(0, 100)).toBe(0)
    expect(sugerirCreditos(100, 0)).toBe(0)
  })
})

describe('calcularAviso', () => {
  it('desconto: R$ 280 por 3 créditos a R$ 100', () => {
    const a = calcularAviso({
      valorPago: 280,
      creditos: 3,
      valorAula: 100,
      saldoAtual: 3,
    })
    expect(a).toEqual({ esperado: 300, diferenca: -20, saldoDepois: 6 })
  })
  it('acima do nominal e com valor de aula quebrado', () => {
    const a = calcularAviso({
      valorPago: 150,
      creditos: 1.5,
      valorAula: 92.5,
      saldoAtual: 0.5,
    })
    expect(a.esperado).toBe(138.75)
    expect(a.diferenca).toBe(11.25)
    expect(a.saldoDepois).toBe(2)
  })
  it('monta o texto do protótipo', () => {
    const p = { creditos: 3, valorAula: 100, saldoAtual: 3, nome: 'Ana' }
    const texto = textoDoAviso(p, calcularAviso({ ...p, valorPago: 280 }))
    expect(texto).toContain(
      'Esperado pelo valor nominal: R$ 300,00 (3 × R$ 100,00).',
    )
    expect(texto).toContain('Diferença: −R$ 20,00 (desconto concedido).')
    expect(texto).toContain('O saldo de Ana passa de 3 para 6.')
    expect(textoDoAviso(p, calcularAviso({ ...p, valorPago: 320 }))).toContain(
      'Diferença: +R$ 20,00 (acima do nominal).',
    )
    expect(textoDoAviso(p, calcularAviso({ ...p, valorPago: 300 }))).toContain(
      'Diferença: R$ 0,00.',
    )
  })
})
