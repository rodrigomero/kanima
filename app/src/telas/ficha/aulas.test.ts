import { describe, expect, it } from 'vitest'
import {
  coberturaDoSaldo,
  descontoDaAula,
  separarTemas,
  textoDoAniversario,
} from './aulas'

const aula = (id: string, dia: string, creditos = 1) => ({
  id,
  data_hora: `2026-12-${dia}T18:00:00Z`,
  creditos,
})

describe('coberturaDoSaldo', () => {
  const futuras = [aula('a', '08'), aula('b', '10'), aula('c', '15')]

  it('paga as aulas em ordem enquanto há crédito', () => {
    const c = coberturaDoSaldo(2, [], futuras)
    expect(c.cobertas).toBe(2)
    expect(c.ate).toBe(futuras[1]?.data_hora)
    expect([...c.semCredito]).toEqual(['c'])
  })

  it('desconta antes as aulas que passaram sem registro', () => {
    const c = coberturaDoSaldo(2, [aula('x', '03')], futuras)
    expect(c.cobertas).toBe(1)
    expect([...c.semCredito]).toEqual(['b', 'c'])
  })

  it('não paga meia aula: depois da primeira sem crédito, nenhuma é coberta', () => {
    const c = coberturaDoSaldo(
      1.5,
      [],
      [aula('a', '08', 2), aula('b', '10', 0.5)],
    )
    expect(c.cobertas).toBe(0)
    expect(c.ate).toBeNull()
    expect([...c.semCredito]).toEqual(['a', 'b'])
  })

  it('aceita créditos decimais sem erro de arredondamento', () => {
    const c = coberturaDoSaldo(
      0.3,
      [aula('x', '03', 0.1)],
      [aula('a', '08', 0.2)],
    )
    expect(c.cobertas).toBe(1)
  })

  it('com saldo negativo, nenhuma aula é coberta', () => {
    expect(coberturaDoSaldo(-1, [], futuras).semCredito.size).toBe(3)
  })
})

describe('descontoDaAula', () => {
  const base = { creditos: 1, cobrar_falta: null }
  it('aula realizada tira os créditos da aula', () => {
    expect(descontoDaAula({ ...base, status: 'realizada' }, false)).toBe(1)
  })
  it('falta segue o aluno, a não ser que a aula diga outra coisa', () => {
    expect(descontoDaAula({ ...base, status: 'falta_aluno' }, true)).toBe(1)
    expect(descontoDaAula({ ...base, status: 'falta_aluno' }, false)).toBe(0)
    expect(
      descontoDaAula(
        { ...base, status: 'falta_aluno', cobrar_falta: false },
        true,
      ),
    ).toBe(0)
  })
  it('cancelada e remarcada não tiram crédito', () => {
    expect(descontoDaAula({ ...base, status: 'cancelada' }, true)).toBe(0)
    expect(descontoDaAula({ ...base, status: 'remarcada' }, true)).toBe(0)
  })
})

describe('separarTemas', () => {
  it('separa por vírgula, ponto e vírgula e linha', () => {
    expect(separarTemas('Dinossauros, espaço;música\n jogos ,')).toEqual([
      'Dinossauros',
      'espaço',
      'música',
      'jogos',
    ])
  })
  it('vazio vira lista vazia', () => {
    expect(separarTemas(null)).toEqual([])
    expect(separarTemas('  ')).toEqual([])
  })
})

describe('textoDoAniversario', () => {
  it('diz a idade que vai fazer e o dia', () => {
    expect(textoDoAniversario('2017-03-12', '2026-12-03')).toBe(
      'faz 10 em 12/03',
    )
  })
  it('no dia, diz "aniversário hoje"', () => {
    expect(textoDoAniversario('2017-12-03', '2026-12-03')).toBe(
      'aniversário hoje',
    )
  })
})
