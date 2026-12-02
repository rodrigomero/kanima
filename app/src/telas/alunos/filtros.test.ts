import type { AlunoDaLista } from '../../api/alunos'
import { filtrarAlunos, textoDosHorarios } from './filtros'

function aluno(p: Partial<AlunoDaLista> & { nome: string }): AlunoDaLista {
  return {
    id: p.nome,
    professor_id: 'prof',
    responsavel_id: null,
    escola: null,
    serie: null,
    endereco: null,
    contato: null,
    valor_aula: 100,
    data_vinculo: null,
    cobrar_falta: false,
    ativo: true,
    limite_alerta: 1,
    observacoes: null,
    data_nascimento: null,
    temas_interesses: null,
    objetivo: null,
    restricoes: null,
    responsavel: null,
    horarios: [],
    saldo: 3,
    ...p,
  }
}

const todos = [
  aluno({
    nome: 'Pedro',
    saldo: 2,
    responsavel: { id: 'r1', nome: 'Júlia Ramos', celular: null },
  }),
  aluno({ nome: 'Ana', saldo: 0.5 }),
  aluno({ nome: 'Lia', saldo: -1, ativo: false }),
  aluno({ nome: 'Bruno', saldo: 1, limite_alerta: 2 }),
]
const base = { busca: '', soComSaldoParaCobrar: false, mostrarInativos: false }

describe('filtrarAlunos', () => {
  it('ordena por nome e esconde inativos por padrão', () => {
    expect(filtrarAlunos(todos, base).map((a) => a.nome)).toEqual([
      'Ana',
      'Bruno',
      'Pedro',
    ])
  })
  it('mostra inativos quando pedido', () => {
    expect(
      filtrarAlunos(todos, { ...base, mostrarInativos: true }).map(
        (a) => a.nome,
      ),
    ).toEqual(['Ana', 'Bruno', 'Lia', 'Pedro'])
  })
  it('busca pelo nome do aluno, sem diferenciar maiúsculas', () => {
    expect(
      filtrarAlunos(todos, { ...base, busca: 'aNa' }).map((a) => a.nome),
    ).toEqual(['Ana'])
  })
  it('busca pelo nome do responsável, ignorando acentos', () => {
    expect(
      filtrarAlunos(todos, { ...base, busca: 'julia' }).map((a) => a.nome),
    ).toEqual(['Pedro'])
  })
  it('saldo para cobrar: saldo abaixo do limite do próprio aluno', () => {
    // Ana (0,5 < 1) e Bruno (1 < 2); Pedro (2 ≥ 1) não; Lia é inativa
    expect(
      filtrarAlunos(todos, { ...base, soComSaldoParaCobrar: true }).map(
        (a) => a.nome,
      ),
    ).toEqual(['Ana', 'Bruno'])
  })
  it('saldo igual ao limite não precisa cobrar', () => {
    const um = [aluno({ nome: 'X', saldo: 1, limite_alerta: 1 })]
    expect(filtrarAlunos(um, { ...base, soComSaldoParaCobrar: true })).toEqual(
      [],
    )
  })
  it('combina os filtros', () => {
    expect(
      filtrarAlunos(todos, {
        busca: 'a',
        soComSaldoParaCobrar: true,
        mostrarInativos: true,
      }).map((a) => a.nome),
    ).toEqual(['Ana', 'Lia'])
  })
})

describe('textoDosHorarios', () => {
  const h = (dia: number, hora: string, ate: string | null = null) => ({
    dia_semana: dia,
    hora_inicio: hora,
    vigente_ate: ate,
  })
  it('lista os vigentes em ordem, com " · "', () => {
    expect(
      textoDosHorarios([h(4, '15:00:00'), h(2, '15:00:00')], '2026-12-01'),
    ).toBe('Ter 15:00 · Qui 15:00')
  })
  it('ignora horários encerrados e usa "—" quando não sobra nenhum', () => {
    expect(
      textoDosHorarios([h(2, '15:00:00', '2026-11-30')], '2026-12-01'),
    ).toBe('—')
    expect(
      textoDosHorarios([h(2, '15:00:00', '2026-12-01')], '2026-12-01'),
    ).toBe('Ter 15:00')
  })
})
