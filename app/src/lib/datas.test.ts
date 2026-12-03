import {
  adicionarDias,
  diasEntre,
  formatarData,
  formatarDataHora,
  formatarDiaCurto,
  formatarHora,
  hojeSP,
  instanteSP,
  minutosDoDia,
  dataDoInstante,
  formatarDiaLongo,
  ehData,
  calcularIdade,
  inicioDaSemana,
  limitesDoMes,
  nomeDoMes,
  proximoAniversario,
} from './datas'

describe('hojeSP', () => {
  it('usa o fuso de São Paulo, não o UTC', () => {
    // 01/12 02:00 UTC = 30/11 23:00 em São Paulo (UTC-3)
    expect(hojeSP(new Date('2026-12-01T02:00:00Z'))).toBe('2026-11-30')
    expect(hojeSP(new Date('2026-12-01T03:00:00Z'))).toBe('2026-12-01')
    expect(hojeSP(new Date('2026-12-01T12:00:00Z'))).toBe('2026-12-01')
  })
})

describe('inicioDaSemana', () => {
  it('devolve a segunda-feira', () => {
    expect(inicioDaSemana('2026-12-01')).toBe('2026-11-30') // terça
    expect(inicioDaSemana('2026-11-30')).toBe('2026-11-30') // segunda
    expect(inicioDaSemana('2026-12-06')).toBe('2026-11-30') // domingo fecha a semana
    expect(inicioDaSemana('2026-12-07')).toBe('2026-12-07')
  })
  it('atravessa a virada de ano', () => {
    expect(inicioDaSemana('2027-01-01')).toBe('2026-12-28')
  })
})

describe('adicionarDias / diasEntre', () => {
  it('soma e subtrai dias na virada de mês e de ano', () => {
    expect(adicionarDias('2026-12-31', 1)).toBe('2027-01-01')
    expect(adicionarDias('2026-03-01', -1)).toBe('2026-02-28')
    expect(adicionarDias('2028-03-01', -1)).toBe('2028-02-29')
  })
  it('conta dias com sinal', () => {
    expect(diasEntre('2026-12-01', '2026-12-31')).toBe(30)
    expect(diasEntre('2026-12-31', '2027-01-01')).toBe(1)
    expect(diasEntre('2026-12-10', '2026-12-01')).toBe(-9)
    expect(diasEntre('2026-12-01', '2026-12-01')).toBe(0)
  })
})

describe('formatação', () => {
  it('formatarDiaCurto → "Ter, 01/12"', () => {
    expect(formatarDiaCurto('2026-12-01')).toBe('Ter, 01/12')
    expect(formatarDiaCurto('2026-12-06')).toBe('Dom, 06/12')
    expect(formatarDiaCurto('2026-12-05')).toBe('Sáb, 05/12')
  })
  it('converte instantes para o fuso de São Paulo', () => {
    // 02:00 UTC de 01/12 ainda é 30/11 (segunda) em São Paulo
    expect(formatarDiaCurto(new Date('2026-12-01T02:00:00Z'))).toBe(
      'Seg, 30/11',
    )
    expect(formatarDiaCurto('2026-12-01T02:00:00Z')).toBe('Seg, 30/11')
    expect(formatarHora('2026-12-01T17:30:00Z')).toBe('14:30')
    expect(formatarHora('2026-12-01T03:00:00Z')).toBe('00:00')
  })
  it('formatarData e formatarDataHora', () => {
    expect(formatarData('2026-12-01')).toBe('01/12/2026')
    expect(formatarDataHora('2026-12-01T17:30:00Z')).toBe('01/12/2026 às 14:30')
  })
})

describe('proximoAniversario', () => {
  it('é este ano se ainda não passou, ou hoje', () => {
    expect(proximoAniversario('2015-12-10', '2026-12-01')).toBe('2026-12-10')
    expect(proximoAniversario('2015-12-01', '2026-12-01')).toBe('2026-12-01')
  })
  it('é no ano que vem se já passou', () => {
    expect(proximoAniversario('2015-03-05', '2026-12-01')).toBe('2027-03-05')
    expect(proximoAniversario('2015-12-01', '2026-12-02')).toBe('2027-12-01')
  })
  it('29/02 vai para 28/02 em ano não bissexto', () => {
    expect(proximoAniversario('2016-02-29', '2026-12-01')).toBe('2027-02-28')
    expect(proximoAniversario('2016-02-29', '2026-01-10')).toBe('2026-02-28')
  })
  it('29/02 fica 29/02 em ano bissexto', () => {
    expect(proximoAniversario('2016-02-29', '2027-12-01')).toBe('2028-02-29')
    expect(proximoAniversario('2016-02-29', '2028-01-10')).toBe('2028-02-29')
  })
})

describe('mês e idade', () => {
  it('limites e nome do mês', () => {
    expect(limitesDoMes('2026-11-15')).toEqual({
      inicio: '2026-11-01',
      fim: '2026-11-30',
    })
    expect(limitesDoMes('2026-12-02')).toEqual({
      inicio: '2026-12-01',
      fim: '2026-12-31',
    })
    expect(limitesDoMes('2028-02-10').fim).toBe('2028-02-29')
    expect(nomeDoMes('2026-11-15')).toBe('Novembro')
  })
  it('idade em anos completos', () => {
    expect(calcularIdade('2017-03-10', '2026-12-02')).toBe(9)
    expect(calcularIdade('2017-12-03', '2026-12-02')).toBe(8)
    expect(calcularIdade('2017-12-02', '2026-12-02')).toBe(9)
  })
})

describe('instanteSP e leitura no relógio de São Paulo', () => {
  it('monta o instante pelo relógio de São Paulo (UTC-3), em qualquer fuso do computador', () => {
    expect(instanteSP('2026-12-01', '15:00').toISOString()).toBe(
      '2026-12-01T18:00:00.000Z',
    )
    expect(instanteSP('2026-12-01', '23:30').toISOString()).toBe(
      '2026-12-02T02:30:00.000Z',
    )
    expect(instanteSP('2026-12-01').toISOString()).toBe(
      '2026-12-01T03:00:00.000Z',
    )
  })

  it('lê dia e minutos no relógio de São Paulo', () => {
    const i = '2026-12-02T02:30:00.000Z' // 01/12 às 23:30 em São Paulo
    expect(dataDoInstante(i)).toBe('2026-12-01')
    expect(minutosDoDia(i)).toBe(23 * 60 + 30)
    expect(formatarDiaLongo(i)).toBe('Terça, 01/12')
  })

  it('ehData só aceita datas reais', () => {
    expect(ehData('2026-12-01')).toBe(true)
    expect(ehData('2026-02-30')).toBe(false)
    expect(ehData('01/12/2026')).toBe(false)
    expect(ehData(null)).toBe(false)
  })
})
