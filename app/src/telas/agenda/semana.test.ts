import { instanteSP } from '../../lib/datas'
import type { StatusDaAula } from '../../ui'
import {
  distribuirNaGrade,
  ehSemRegistro,
  faixaDaGrade,
  faixaDeHoras,
  montarSemana,
  resumirDia,
  rotuloDaSemana,
  type AulaBase,
} from './semana'

// 2026-11-30 é segunda-feira. Os testes valem em qualquer fuso do computador
// (rode com TZ=UTC e TZ=Asia/Tokyo): os dias são sempre os de São Paulo.
const SEGUNDA = '2026-11-30'

function aula(
  data: string,
  hora: string,
  extra: Partial<AulaBase> = {},
): AulaBase & { id: string } {
  return {
    id: `${data}T${hora}`,
    data_hora: instanteSP(data, hora).toISOString(),
    duracao_min: 60,
    creditos: 1,
    status: 'agendada' as StatusDaAula,
    ...extra,
  }
}

describe('montarSemana', () => {
  it('mostra segunda a sábado, mesmo sem aulas, sem o domingo', () => {
    const dias = montarSemana([], SEGUNDA)
    expect(dias.map((d) => d.data)).toEqual([
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
    ])
  })

  it('inclui o domingo só quando há aula nele', () => {
    const dias = montarSemana([aula('2026-12-06', '10:00')], SEGUNDA)
    expect(dias).toHaveLength(7)
    expect(dias[6]?.data).toBe('2026-12-06')
    expect(dias[6]?.aulas).toHaveLength(1)
  })

  it('põe cada aula no dia de São Paulo e em ordem de horário', () => {
    const tarde = aula('2026-12-01', '16:00')
    const manha = aula('2026-12-01', '09:30')
    const dias = montarSemana([tarde, manha], SEGUNDA)
    expect(dias[1]?.aulas.map((a) => a.id)).toEqual([manha.id, tarde.id])
  })

  it('aula das 23:30 em São Paulo (02:30 UTC do dia seguinte) fica no dia certo', () => {
    const noite = aula('2026-12-01', '23:30')
    expect(noite.data_hora).toBe('2026-12-02T02:30:00.000Z')
    const dias = montarSemana([noite], SEGUNDA)
    expect(dias[1]?.aulas).toHaveLength(1)
    expect(dias[2]?.aulas).toHaveLength(0)
  })

  it('aula das 00:30 em São Paulo (03:30 UTC) também', () => {
    const dias = montarSemana([aula('2026-12-02', '00:30')], SEGUNDA)
    expect(dias[2]?.aulas).toHaveLength(1)
    expect(dias[1]?.aulas).toHaveLength(0)
  })

  it('ignora aulas de outra semana', () => {
    const dias = montarSemana(
      [aula('2026-11-29', '10:00'), aula('2026-12-07', '10:00')],
      SEGUNDA,
    )
    expect(dias.flatMap((d) => d.aulas)).toHaveLength(0)
  })
})

describe('rotuloDaSemana', () => {
  it('mostra do primeiro ao último dia da semana', () => {
    expect(rotuloDaSemana(montarSemana([], SEGUNDA))).toBe('30/11 – 05/12')
  })
  it('vai até o domingo quando ele aparece', () => {
    expect(
      rotuloDaSemana(montarSemana([aula('2026-12-06', '10:00')], SEGUNDA)),
    ).toBe('30/11 – 06/12')
  })
})

describe('ehSemRegistro (chip pending)', () => {
  const agora = instanteSP('2026-12-01', '12:00')
  it('é só para agendada que já passou', () => {
    expect(ehSemRegistro(aula('2026-11-30', '14:00'), agora)).toBe(true)
    expect(ehSemRegistro(aula('2026-12-01', '15:00'), agora)).toBe(false)
    expect(
      ehSemRegistro(
        aula('2026-11-30', '14:00', { status: 'realizada' }),
        agora,
      ),
    ).toBe(false)
    expect(
      ehSemRegistro(
        aula('2026-11-30', '14:00', { status: 'cancelada' }),
        agora,
      ),
    ).toBe(false)
  })
})

describe('faixaDeHoras', () => {
  it('vai de uma hora antes da primeira aula até a hora em que a última termina', () => {
    // como o desenho: aulas às 15:00 e 16:00 → 14:00 a 17:00
    expect(
      faixaDeHoras([aula('2026-12-01', '15:00'), aula('2026-12-01', '16:00')]),
    ).toEqual([14, 15, 16, 17])
  })

  it('fim no meio da hora fica naquela hora', () => {
    expect(
      faixaDeHoras([aula('2026-12-01', '16:00', { duracao_min: 90 })]),
    ).toEqual([15, 16, 17])
  })

  it('usa o relógio de São Paulo, não o do computador', () => {
    expect(
      faixaDeHoras([aula('2026-12-01', '09:00', { duracao_min: 30 })]),
    ).toEqual([8, 9])
  })

  it('não passa de 00:00 nem de 23:00', () => {
    expect(
      faixaDeHoras([aula('2026-12-01', '00:30', { duracao_min: 30 })]),
    ).toEqual([0, 1])
    expect(faixaDeHoras([aula('2026-12-01', '23:00')])).toEqual([22, 23])
  })

  it('sem aulas, sem horas', () => {
    expect(faixaDeHoras([])).toEqual([])
  })
})

describe('resumirDia', () => {
  it('não conta canceladas nem remarcadas; registradas são realizada e falta', () => {
    const r = resumirDia([
      aula('2026-12-01', '15:00', { status: 'realizada', creditos: 1 }),
      aula('2026-12-01', '16:00', { creditos: 0.5 }),
      aula('2026-12-01', '17:00', { status: 'falta_aluno', creditos: 1 }),
      aula('2026-12-01', '18:00', { status: 'cancelada' }),
      aula('2026-12-01', '19:00', { status: 'remarcada' }),
    ])
    expect(r).toEqual({ aulas: 3, creditosPrevistos: 2.5, registradas: 2 })
  })

  it('soma créditos sem erro de ponto flutuante', () => {
    const r = resumirDia([
      aula('2026-12-01', '15:00', { creditos: 0.1 }),
      aula('2026-12-01', '16:00', { creditos: 0.2 }),
    ])
    expect(r.creditosPrevistos).toBe(0.3)
  })
})

describe('faixaDaGrade', () => {
  it('sempre das 7h às 20h quando as aulas cabem nesse horário', () => {
    expect(
      faixaDaGrade([
        aula('2026-12-01', '09:30'),
        aula('2026-12-03', '16:00', { duracao_min: 90 }),
      ]),
    ).toEqual({ de: 7, ate: 20 })
    expect(faixaDaGrade([])).toEqual({ de: 7, ate: 20 })
  })

  it('estende para aulas antes das 7h ou que terminam depois das 20h', () => {
    expect(
      faixaDaGrade([
        aula('2026-12-01', '06:30'),
        aula('2026-12-03', '20:00', { duracao_min: 90 }),
      ]),
    ).toEqual({ de: 6, ate: 22 })
  })
})

describe('distribuirNaGrade', () => {
  it('aulas sem sobreposição ficam com a largura toda', () => {
    const r = distribuirNaGrade([
      aula('2026-12-01', '10:00'),
      aula('2026-12-01', '11:00'),
    ])
    expect(r.map((x) => [x.inicio, x.coluna, x.colunas])).toEqual([
      [600, 0, 1],
      [660, 0, 1],
    ])
  })

  it('aulas encavaladas dividem a largura e reaproveitam colunas livres', () => {
    const r = distribuirNaGrade([
      aula('2026-12-01', '10:00', { duracao_min: 30 }),
      aula('2026-12-01', '10:15'),
      aula('2026-12-01', '10:30'),
      aula('2026-12-01', '11:30'),
    ])
    expect(r.map((x) => [x.inicio, x.coluna, x.colunas])).toEqual([
      [600, 0, 2],
      [615, 1, 2],
      [630, 0, 2],
      [690, 0, 1],
    ])
  })
})
