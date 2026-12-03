import type { AlunoDaLista } from '../../api/alunos'
import {
  contarPorFiltro,
  filtrarAlunos,
  horariosResumidos,
  textoDosHorarios,
  type OpcoesDaLista,
} from './filtros'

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
const base: OpcoesDaLista = {
  busca: '',
  filtro: 'ativos',
  ordem: 'nome',
  hoje: '2026-12-03',
}
const nomes = (o: Partial<OpcoesDaLista>, lista = todos) =>
  filtrarAlunos(lista, { ...base, ...o }).map((a) => a.nome)

describe('filtrarAlunos', () => {
  it('"Ativos" esconde os inativos; ordem por nome', () => {
    expect(nomes({})).toEqual(['Ana', 'Bruno', 'Pedro'])
  })
  it('"Inativos" mostra só os inativos', () => {
    expect(nomes({ filtro: 'inativos' })).toEqual(['Lia'])
  })
  it('busca pelo nome do aluno, sem diferenciar maiúsculas', () => {
    expect(nomes({ busca: 'aNa' })).toEqual(['Ana'])
  })
  it('busca pelo nome do responsável e pela escola, ignorando acentos', () => {
    expect(nomes({ busca: 'julia' })).toEqual(['Pedro'])
    const comEscola = [aluno({ nome: 'Clara', escola: 'Escola Aquarela' })]
    expect(nomes({ busca: 'aquarela' }, comEscola)).toEqual(['Clara'])
  })
  it('"Saldo para cobrar": ativos com saldo abaixo do próprio limite', () => {
    // Ana (0,5 < 1) e Bruno (1 < 2); Pedro (2 ≥ 1) não; Lia é inativa
    expect(nomes({ filtro: 'saldo' })).toEqual(['Ana', 'Bruno'])
  })
  it('saldo igual ao limite não precisa cobrar', () => {
    const um = [aluno({ nome: 'X', saldo: 1, limite_alerta: 1 })]
    expect(nomes({ filtro: 'saldo' }, um)).toEqual([])
  })
  it('"Aniversário perto": hoje ou nos próximos 7 dias', () => {
    const lista = [
      aluno({ nome: 'Hoje', data_nascimento: '2017-12-03' }),
      aluno({ nome: 'Semana', data_nascimento: '2019-12-10' }),
      aluno({ nome: 'Longe', data_nascimento: '2019-12-11' }),
    ]
    expect(nomes({ filtro: 'aniversario' }, lista)).toEqual(['Hoje', 'Semana'])
  })
  it('"Precisam de atenção": saldo abaixo do limite primeiro (menor saldo antes)', () => {
    const lista = [
      aluno({ nome: 'Ana', saldo: 3 }),
      aluno({ nome: 'Bia', saldo: 0.5 }),
      aluno({ nome: 'Caio', saldo: -1 }),
      aluno({ nome: 'Duda', saldo: 2 }),
    ]
    expect(nomes({ ordem: 'atencao' }, lista)).toEqual([
      'Caio',
      'Bia',
      'Ana',
      'Duda',
    ])
  })
  it('ordena por saldo (menor primeiro) e pela próxima aula (sem aula no fim)', () => {
    expect(nomes({ ordem: 'saldo' })).toEqual(['Ana', 'Bruno', 'Pedro'])
    const proximas = new Map([
      ['Pedro', { data_hora: '2026-12-04T17:00:00Z' }],
      ['Bruno', { data_hora: '2026-12-08T19:00:00Z' }],
    ])
    expect(nomes({ ordem: 'proxima', proximas })).toEqual([
      'Pedro',
      'Bruno',
      'Ana',
    ])
  })
})

describe('contarPorFiltro', () => {
  it('conta cada botão de filtro', () => {
    expect(contarPorFiltro(todos, '2026-12-03')).toEqual({
      ativos: 3,
      saldo: 2,
      aniversario: 0,
      inativos: 1,
    })
  })
})

describe('horariosResumidos', () => {
  const h = (dia: number, hora: string, ate: string | null = null) => ({
    dia_semana: dia,
    hora_inicio: hora,
    vigente_ate: ate,
  })
  it('junta os dias com a mesma hora', () => {
    expect(
      horariosResumidos(
        [h(4, '15:00:00'), h(2, '15:00:00'), h(5, '09:00:00')],
        '2026-12-01',
      ),
    ).toBe('Ter e Qui 15:00 · Sex 09:00')
    expect(
      horariosResumidos(
        [h(1, '14:00:00'), h(3, '14:00:00'), h(5, '14:00:00')],
        '2026-12-01',
      ),
    ).toBe('Seg, Qua e Sex 14:00')
  })
  it('ignora horários encerrados; sem nenhum, texto vazio', () => {
    expect(
      horariosResumidos([h(2, '15:00:00', '2026-11-30')], '2026-12-01'),
    ).toBe('')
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
