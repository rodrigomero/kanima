import { esquemaEncerrar, esquemaNovoHorario } from './esquemas'

const base = {
  hora: '15:00',
  duracao: '60',
  creditos: '1',
  vigenteDe: '2026-12-02',
  vigenteAte: '',
}

describe('esquemaNovoHorario', () => {
  it('aceita um horário completo, com vírgula nos créditos e sem data final', () => {
    expect(
      esquemaNovoHorario.safeParse({ ...base, creditos: '0,5' }).success,
    ).toBe(true)
  })
  it('recusa duração zerada ou quebrada e créditos zerados', () => {
    expect(
      esquemaNovoHorario.safeParse({ ...base, duracao: '0' }).success,
    ).toBe(false)
    expect(
      esquemaNovoHorario.safeParse({ ...base, duracao: '45,5' }).success,
    ).toBe(false)
    expect(
      esquemaNovoHorario.safeParse({ ...base, creditos: '0' }).success,
    ).toBe(false)
  })
  it('recusa fim antes do início', () => {
    const r = esquemaNovoHorario.safeParse({
      ...base,
      vigenteAte: '2026-12-01',
    })
    expect(r.success).toBe(false)
    expect(
      esquemaNovoHorario.safeParse({ ...base, vigenteAte: '2026-12-02' })
        .success,
    ).toBe(true)
  })
})

describe('esquemaEncerrar', () => {
  it('exige a data da última aula', () => {
    expect(esquemaEncerrar.safeParse({ ultima: '' }).success).toBe(false)
    expect(esquemaEncerrar.safeParse({ ultima: '2026-12-02' }).success).toBe(
      true,
    )
  })
})
