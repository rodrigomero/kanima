import {
  acharConflitos,
  faixaDeHorario,
  horaFinal,
  sobrepoe,
  sugerirCreditosDaDuracao,
  textoDoConflito,
  type HorarioParaConflito,
} from './regras'

describe('sobrepoe', () => {
  it('encostado não conflita: 15:00–16:00 e 16:00–17:00', () => {
    const a = { hora: '15:00', duracaoMin: 60 }
    const b = { hora: '16:00', duracaoMin: 60 }
    expect(sobrepoe(a, b)).toBe(false)
    expect(sobrepoe(b, a)).toBe(false)
  })
  it('conflita quando há minutos em comum', () => {
    expect(
      sobrepoe(
        { hora: '15:00', duracaoMin: 60 },
        { hora: '15:30', duracaoMin: 60 },
      ),
    ).toBe(true)
    expect(
      sobrepoe(
        { hora: '15:15', duracaoMin: 15 },
        { hora: '15:00', duracaoMin: 60 },
      ),
    ).toBe(true)
  })
  it('aceita hora com segundos, como o banco devolve', () => {
    expect(
      sobrepoe(
        { hora: '16:00:00', duracaoMin: 30 },
        { hora: '16:20', duracaoMin: 30 },
      ),
    ).toBe(true)
  })
})

describe('horaFinal e faixaDeHorario', () => {
  it('soma a duração', () => {
    expect(horaFinal('16:00', 30)).toBe('16:30')
    expect(faixaDeHorario('14:00:00', 60)).toBe('14:00–15:00')
  })
})

const pedro: HorarioParaConflito = {
  id: 'h1',
  dia_semana: 3,
  hora_inicio: '16:00:00',
  duracao_min: 30,
  vigente_ate: null,
  aluno: { nome: 'Pedro', ativo: true },
}

describe('acharConflitos', () => {
  const hoje = '2026-12-02'
  const pretendido = { dia: 3, hora: '16:00', duracaoMin: 60 }

  it('acha o horário vigente que se sobrepõe e monta o texto do aviso', () => {
    const achados = acharConflitos([pedro], pretendido, hoje)
    expect(achados).toEqual([pedro])
    expect(textoDoConflito(3, '16:00', pedro)).toBe(
      'Qua 16:00: conflita com Pedro (16:00–16:30).',
    )
  })
  it('ignora outro dia, o próprio horário, encerrado e aluno inativo', () => {
    expect(
      acharConflitos([pedro], { ...pretendido, dia: 4 }, hoje),
    ).toHaveLength(0)
    expect(acharConflitos([pedro], pretendido, hoje, 'h1')).toHaveLength(0)
    expect(
      acharConflitos(
        [{ ...pedro, vigente_ate: '2026-12-01' }],
        pretendido,
        hoje,
      ),
    ).toHaveLength(0)
    expect(
      acharConflitos(
        [{ ...pedro, aluno: { nome: 'Pedro', ativo: false } }],
        pretendido,
        hoje,
      ),
    ).toHaveLength(0)
  })
  it('horário que termina hoje ainda está vigente', () => {
    expect(
      acharConflitos([{ ...pedro, vigente_ate: hoje }], pretendido, hoje),
    ).toHaveLength(1)
  })
  it('encostado não conflita', () => {
    expect(
      acharConflitos([pedro], { dia: 3, hora: '16:30', duracaoMin: 60 }, hoje),
    ).toHaveLength(0)
  })
})

describe('sugerirCreditosDaDuracao', () => {
  it('duração ÷ 60 no 0,5 mais próximo, mínimo 0,5', () => {
    expect(sugerirCreditosDaDuracao(60)).toBe(1)
    expect(sugerirCreditosDaDuracao(30)).toBe(0.5)
    expect(sugerirCreditosDaDuracao(45)).toBe(1)
    expect(sugerirCreditosDaDuracao(90)).toBe(1.5)
    expect(sugerirCreditosDaDuracao(120)).toBe(2)
    expect(sugerirCreditosDaDuracao(15)).toBe(0.5)
    expect(sugerirCreditosDaDuracao(10)).toBe(0.5)
  })
  it('duração inválida volta ao padrão de 1 crédito', () => {
    expect(sugerirCreditosDaDuracao(0)).toBe(1)
    expect(sugerirCreditosDaDuracao(Number.NaN)).toBe(1)
  })
})
