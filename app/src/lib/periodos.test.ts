import {
  atalhoDoPeriodo,
  deslocarMes,
  periodoDoAtalho,
  rotuloDoMes,
} from './periodos'

describe('deslocarMes', () => {
  it('atravessa a virada de ano nos dois sentidos', () => {
    expect(deslocarMes('2026-01-15', -1)).toBe('2025-12-01')
    expect(deslocarMes('2025-12-31', 1)).toBe('2026-01-01')
    expect(deslocarMes('2026-02-10', -2)).toBe('2025-12-01')
    expect(deslocarMes('2026-12-02', 0)).toBe('2026-12-01')
    expect(deslocarMes('2026-03-31', -13)).toBe('2025-02-01')
  })
})

describe('periodoDoAtalho', () => {
  it('este mês', () => {
    expect(periodoDoAtalho('este-mes', '2026-12-02')).toEqual({
      inicio: '2026-12-01',
      fim: '2026-12-31',
    })
  })
  it('mês passado, também em janeiro (virada de ano)', () => {
    expect(periodoDoAtalho('mes-passado', '2026-12-02')).toEqual({
      inicio: '2026-11-01',
      fim: '2026-11-30',
    })
    expect(periodoDoAtalho('mes-passado', '2026-01-05')).toEqual({
      inicio: '2025-12-01',
      fim: '2025-12-31',
    })
    expect(periodoDoAtalho('mes-passado', '2028-03-10').fim).toBe('2028-02-29')
  })
  it('últimos 3 meses: o mês atual e os dois anteriores, até hoje', () => {
    expect(periodoDoAtalho('ultimos-3-meses', '2026-12-02')).toEqual({
      inicio: '2026-10-01',
      fim: '2026-12-02',
    })
    expect(periodoDoAtalho('ultimos-3-meses', '2026-02-20')).toEqual({
      inicio: '2025-12-01',
      fim: '2026-02-20',
    })
    expect(periodoDoAtalho('ultimos-3-meses', '2026-01-01').inicio).toBe(
      '2025-11-01',
    )
  })
})

describe('atalhoDoPeriodo', () => {
  it('reconhece o atalho ou devolve null para datas livres', () => {
    const hoje = '2026-12-02'
    expect(atalhoDoPeriodo(periodoDoAtalho('mes-passado', hoje), hoje)).toBe(
      'mes-passado',
    )
    expect(
      atalhoDoPeriodo({ inicio: '2026-12-01', fim: '2026-12-15' }, hoje),
    ).toBeNull()
  })
})

describe('rotuloDoMes', () => {
  it('nome do mês e ano', () => {
    expect(rotuloDoMes('2026-12-01')).toBe('Dezembro de 2026')
  })
})
