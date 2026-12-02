import {
  formatarCreditos,
  formatarReais,
  lerDecimal,
  multiplicar,
  somarCreditos,
  subtrairCreditos,
} from './numeros'

describe('formatarCreditos', () => {
  it('usa vírgula e omite casas desnecessárias', () => {
    expect(formatarCreditos(1.5)).toBe('1,5')
    expect(formatarCreditos(3)).toBe('3')
    expect(formatarCreditos(0.25)).toBe('0,25')
    expect(formatarCreditos(0)).toBe('0')
  })
  it('usa o sinal de menos tipográfico nos negativos', () => {
    expect(formatarCreditos(-1)).toBe('−1')
    expect(formatarCreditos(-0.5)).toBe('−0,5')
  })
  it('não mostra menos zero', () => {
    expect(formatarCreditos(-0.001)).toBe('0')
  })
})

describe('formatarReais', () => {
  it('formata com milhar, vírgula e espaço comum', () => {
    expect(formatarReais(1080)).toBe('R$ 1.080,00')
    expect(formatarReais(100)).toBe('R$ 100,00')
    expect(formatarReais(0.5)).toBe('R$ 0,50')
  })
  it('formata negativos', () => {
    expect(formatarReais(-10)).toBe('−R$ 10,00')
  })
})

describe('lerDecimal', () => {
  it('aceita vírgula e ponto', () => {
    expect(lerDecimal('0,5')).toBe(0.5)
    expect(lerDecimal('0.5')).toBe(0.5)
    expect(lerDecimal(' 2 ')).toBe(2)
  })
  it('aceita negativos (ajuste manual)', () => {
    expect(lerDecimal('-1,25')).toBe(-1.25)
    expect(lerDecimal('−1')).toBe(-1)
  })
  it('recusa texto inválido', () => {
    for (const ruim of [
      '',
      ' ',
      'abc',
      '1,2,3',
      '1.080,50',
      '1e3',
      ',5',
      '5,',
      '--1',
    ]) {
      expect(lerDecimal(ruim)).toBeNull()
    }
  })
})

describe('somarCreditos / subtrairCreditos', () => {
  it('evita erro de ponto flutuante', () => {
    expect(0.1 + 0.2).not.toBe(0.3)
    expect(somarCreditos(0.1, 0.2)).toBe(0.3)
    expect(subtrairCreditos(0.3, 0.1)).toBe(0.2)
  })
  it('soma vários valores e negativos', () => {
    expect(somarCreditos(3, -1)).toBe(2)
    expect(somarCreditos(1.1, 2.2, 3.3)).toBe(6.6)
    expect(somarCreditos()).toBe(0)
  })
})

describe('multiplicar', () => {
  it('multiplica sem erro de ponto flutuante', () => {
    expect(multiplicar(3, 100)).toBe(300)
    expect(multiplicar(1.5, 92.5)).toBe(138.75)
    expect(multiplicar(0.1, 0.3)).toBe(0.03)
  })
})
