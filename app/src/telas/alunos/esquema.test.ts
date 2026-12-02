import {
  esquemaAluno,
  montarAluno,
  montarResponsavel,
  RESPONSAVEL_NENHUM,
  RESPONSAVEL_NOVO,
  type DadosDoFormulario,
} from './esquema'

const valido: DadosDoFormulario = {
  nome: 'Ana',
  escola: '',
  serie: '',
  contato: '',
  data_vinculo: '2026-12-01',
  endereco: '',
  valor_aula: '100',
  limite_alerta: '1',
  cobrar_falta: false,
  data_nascimento: '',
  objetivo: '',
  temas_interesses: '',
  restricoes: '',
  observacoes: '',
  responsavel: RESPONSAVEL_NENHUM,
  resp_nome: '',
  resp_celular: '',
  resp_email: '',
  resp_forma_pagamento: '',
  resp_dia_vencimento: '',
  resp_observacoes: '',
}

function mensagens(dados: Partial<DadosDoFormulario>): string[] {
  const r = esquemaAluno.safeParse({ ...valido, ...dados })
  return r.success ? [] : r.error.issues.map((i) => i.message)
}

describe('esquemaAluno', () => {
  it('aceita um aluno sem responsável só com nome e valor', () => {
    expect(mensagens({})).toEqual([])
  })
  it('exige o nome (só espaços não vale)', () => {
    expect(mensagens({ nome: '   ' })).toContain('Informe o nome do aluno.')
  })
  it('exige o valor da aula, maior que zero', () => {
    expect(mensagens({ valor_aula: '' })).toHaveLength(1)
    expect(mensagens({ valor_aula: '0' })).toHaveLength(1)
    expect(mensagens({ valor_aula: 'abc' })).toHaveLength(1)
  })
  it('aceita valor com vírgula', () => {
    expect(mensagens({ valor_aula: '92,5' })).toEqual([])
    expect(montarAluno({ ...valido, valor_aula: '92,5' }).valor_aula).toBe(92.5)
  })
  it('limite de alerta aceita vírgula e vazio (padrão 1); recusa negativo', () => {
    expect(mensagens({ limite_alerta: '0,5' })).toEqual([])
    expect(montarAluno({ ...valido, limite_alerta: '' }).limite_alerta).toBe(1)
    expect(mensagens({ limite_alerta: '-1' })).toHaveLength(1)
  })
  it('dia de vencimento: de 1 a 31 ou vazio', () => {
    const novo = { responsavel: RESPONSAVEL_NOVO, resp_nome: 'Marina' }
    expect(mensagens({ ...novo, resp_dia_vencimento: '' })).toEqual([])
    expect(mensagens({ ...novo, resp_dia_vencimento: '1' })).toEqual([])
    expect(mensagens({ ...novo, resp_dia_vencimento: '31' })).toEqual([])
    expect(mensagens({ ...novo, resp_dia_vencimento: '0' })).toHaveLength(1)
    expect(mensagens({ ...novo, resp_dia_vencimento: '32' })).toHaveLength(1)
    expect(mensagens({ ...novo, resp_dia_vencimento: '5,5' })).toHaveLength(1)
  })
  it('responsável novo exige o nome do responsável', () => {
    expect(mensagens({ responsavel: RESPONSAVEL_NOVO })).toEqual([
      'Informe o nome do responsável.',
    ])
  })
  it('com responsável existente ou sem responsável, não exige os campos dele', () => {
    expect(mensagens({ responsavel: 'um-uuid' })).toEqual([])
  })
})

describe('montar dados para gravar', () => {
  it('campos vazios viram nulo', () => {
    const a = montarAluno(valido)
    expect(a.escola).toBeNull()
    expect(a.data_nascimento).toBeNull()
    expect(a.nome).toBe('Ana')
  })
  it('monta o responsável com o dia de vencimento numérico', () => {
    const r = montarResponsavel({
      ...valido,
      resp_nome: 'Marina',
      resp_dia_vencimento: '10',
      resp_celular: '(11) 91234-5678',
    })
    expect(r).toMatchObject({
      nome: 'Marina',
      dia_vencimento: 10,
      celular: '(11) 91234-5678',
      email: null,
    })
  })
})
