import {
  aniversariosProximos,
  chaveDoAniversarioDispensado,
  linkDeParabens,
  rotuloDoAniversario,
  saldosParaCobrar,
  textoDoAniversario,
  textoDoSaldo,
  type AlunoParaAviso,
} from './notificacoes'

function aluno(
  nome: string,
  extra: Partial<AlunoParaAviso> = {},
): AlunoParaAviso {
  return {
    id: nome,
    nome,
    ativo: true,
    saldo: 5,
    limite_alerta: 1,
    data_nascimento: null,
    temas_interesses: null,
    ...extra,
  }
}

describe('saldosParaCobrar', () => {
  it('negativos primeiro (tom danger), depois baixos (tom pending)', () => {
    const lista = saldosParaCobrar([
      aluno('Bruno', { saldo: 0.5 }),
      aluno('Lia', { saldo: -1 }),
      aluno('Ana', { saldo: 3 }),
      aluno('Pedro', { saldo: -3 }),
      aluno('Clara', { saldo: 0 }),
    ])
    expect(lista.map((l) => [l.aluno.nome, l.tom])).toEqual([
      ['Pedro', 'danger'],
      ['Lia', 'danger'],
      ['Clara', 'pending'],
      ['Bruno', 'pending'],
    ])
  })

  it('ignora inativos e respeita o limite de cada aluno', () => {
    const lista = saldosParaCobrar([
      aluno('A', { saldo: -2, ativo: false }),
      aluno('B', { saldo: 2, limite_alerta: 3 }),
      aluno('C', { saldo: 1 }), // igual ao limite: em dia
    ])
    expect(lista.map((l) => l.aluno.nome)).toEqual(['B'])
  })

  it('textos', () => {
    expect(textoDoSaldo('danger', -1, 1)).toBe(
      'Saldo de −1 crédito(s) · está devendo aulas',
    )
    expect(textoDoSaldo('pending', 0.5, 1)).toBe(
      'Saldo de 0,5 crédito(s) · abaixo do limite de alerta (1)',
    )
  })
})

describe('aniversariosProximos', () => {
  const hoje = '2026-12-01'
  const com = (nome: string, nasc: string) =>
    aluno(nome, { data_nascimento: nasc })

  it('hoje, em 7 dias sim; em 8 dias não', () => {
    const lista = aniversariosProximos(
      [
        com('Hoje', '2017-12-01'),
        com('Sete', '2019-12-08'),
        com('Oito', '2019-12-09'),
        com('Ontem', '2019-11-30'),
      ],
      hoje,
    )
    expect(lista.map((l) => [l.aluno.nome, l.dias])).toEqual([
      ['Hoje', 0],
      ['Sete', 7],
    ])
  })

  it('virada de ano e idade que a pessoa completa', () => {
    const lista = aniversariosProximos([com('Ano', '2018-01-02')], '2026-12-30')
    expect(lista).toHaveLength(1)
    expect(lista[0]).toMatchObject({ data: '2027-01-02', dias: 3, idade: 9 })
  })

  it('29/02 comemora em 28/02 nos anos comuns e em 29/02 nos bissextos', () => {
    expect(
      aniversariosProximos([com('Bi', '2016-02-29')], '2027-02-25')[0],
    ).toMatchObject({ data: '2027-02-28', dias: 3 })
    expect(
      aniversariosProximos([com('Bi', '2016-02-29')], '2028-02-25')[0],
    ).toMatchObject({ data: '2028-02-29', dias: 4, idade: 12 })
  })

  it('ignora inativos e quem não tem data de nascimento', () => {
    expect(
      aniversariosProximos(
        [
          aluno('Sem'),
          aluno('Inativo', { data_nascimento: '2017-12-01', ativo: false }),
        ],
        hoje,
      ),
    ).toEqual([])
  })

  it('textos como no desenho', () => {
    const [ana, pedro] = aniversariosProximos(
      [com('Ana', '2017-12-01'), com('Pedro', '2019-12-05')],
      hoje,
    )
    expect(ana && textoDoAniversario(ana)).toBe('Ana faz 9 anos hoje')
    expect(pedro && textoDoAniversario(pedro)).toBe(
      'Pedro faz 7 anos em 4 dias (05/12/2026)',
    )
  })
})

describe('dispensa e parabéns', () => {
  it('chave do localStorage', () => {
    expect(chaveDoAniversarioDispensado('p1', 'a1', '2026')).toBe(
      'kanima:aniversario-dispensado:p1:a1:2026',
    )
  })

  it('link do WhatsApp só com dígitos e sem celular não há link', () => {
    expect(linkDeParabens('(11) 98888-7777', 'Ana')).toBe(
      'https://wa.me/5511988887777?text=Feliz%20anivers%C3%A1rio%2C%20Ana!',
    )
    expect(linkDeParabens(null, 'Ana')).toBeNull()
    expect(linkDeParabens('abc', 'Ana')).toBeNull()
  })
})

describe('rotuloDoAniversario', () => {
  it('hoje, amanhã e em N dias', () => {
    expect(rotuloDoAniversario(0)).toBe('Hoje')
    expect(rotuloDoAniversario(1)).toBe('Amanhã')
    expect(rotuloDoAniversario(4)).toBe('Em 4 dias')
  })
})
