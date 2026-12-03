import { descreverDiferenca, diferencaEntre } from './diferenca'

describe('descreverDiferenca', () => {
  it('negativa: sinal de menos e "abaixo do nominal"', () => {
    expect(descreverDiferenca(-20)).toEqual({
      sentido: 'abaixo',
      valor: '−R$ 20,00',
      palavra: 'abaixo do nominal',
    })
  })
  it('positiva: sinal de mais e "acima do nominal"', () => {
    expect(descreverDiferenca(12.5)).toEqual({
      sentido: 'acima',
      valor: '+R$ 12,50',
      palavra: 'acima do nominal',
    })
  })
  it('zero (inclusive resíduo de ponto flutuante): igual ao nominal', () => {
    expect(descreverDiferenca(0).palavra).toBe('igual ao nominal')
    expect(descreverDiferenca(0.1 + 0.2 - 0.3).sentido).toBe('igual')
    expect(descreverDiferenca(0).valor).toBe('R$ 0,00')
  })
})

describe('diferencaEntre', () => {
  it('trabalha em centésimos', () => {
    expect(diferencaEntre(580, 600)).toBe(-20)
    expect(diferencaEntre(0.3, 0.1 + 0.2)).toBe(0)
    expect(diferencaEntre(100.1, 100)).toBe(0.1)
  })
})
