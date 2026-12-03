import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import type { AulaDaAgenda } from '../../api/aulas'
import { AulasAba } from './AulasAba'

const mocks = vi.hoisted(() => ({
  historico: [] as unknown[],
  filtros: [] as (readonly string[] | null)[],
}))

vi.mock('../../lib/supabase', () => ({ supabase: {} }))
vi.mock('../../api/aulas', () => ({
  useHistoricoDeAulas: (_id: string, status: readonly string[] | null) => {
    mocks.filtros.push(status)
    return {
      data: { pages: [mocks.historico] },
      isPending: false,
      isError: false,
      hasNextPage: false,
    }
  },
}))

const AGORA = new Date('2026-12-03T20:00:00Z')

function aula(p: Partial<AulaDaAgenda> & { id: string; data_hora: string }) {
  return {
    professor_id: 'p',
    aluno_id: 'a1',
    duracao_min: 60,
    disciplina: null,
    conteudo: null,
    status: 'agendada',
    creditos: 1,
    cobrar_falta: null,
    remarcada_para_id: null,
    remarcada_para: null,
    motivo: null,
    horario_id: null,
    ocorrencia_em: null,
    criado_em: '',
    atualizado_em: null,
    ...p,
  } as AulaDaAgenda
}

function renderizar(
  props: Partial<React.ComponentProps<typeof AulasAba>> = {},
) {
  const onJanela = vi.fn()
  render(
    <MemoryRouter>
      <AulasAba
        alunoId="a1"
        cobrarFalta
        futuras={[]}
        semCredito={new Set()}
        agora={AGORA}
        onJanela={onJanela}
        {...props}
      />
    </MemoryRouter>,
  )
  return onJanela
}

beforeEach(() => {
  mocks.historico = []
  mocks.filtros = []
})

it('mostra as próximas aulas e marca as que o saldo não cobre', () => {
  renderizar({
    futuras: [
      aula({ id: 'f1', data_hora: '2026-12-08T18:00:00Z' }),
      aula({ id: 'f2', data_hora: '2026-12-10T18:00:00Z' }),
    ],
    semCredito: new Set(['f2']),
  })
  expect(
    screen.getByRole('link', {
      name: /Ter, 08\/12\s*15:00 · 60 min, ver na agenda/,
    }),
  ).toHaveAttribute('href', '/agenda?dia=2026-12-08')
  expect(
    screen.getByRole('link', {
      name: /Qui, 10\/12\s*15:00 · 60 min\s*sem crédito/,
    }),
  ).toBeInTheDocument()
})

it('aula sem registro oferece Realizada, Falta, Remarcar e Cancelar', async () => {
  const pendente = aula({ id: 'p1', data_hora: '2026-12-03T15:00:00Z' })
  mocks.historico = [pendente]
  const onJanela = renderizar()
  const linha = screen.getByRole('listitem')
  expect(within(linha).getByText('Sem registro')).toBeInTheDocument()
  await userEvent.click(
    within(linha).getByRole('button', { name: 'Realizada' }),
  )
  expect(onJanela).toHaveBeenCalledWith({ tipo: 'realizada', aula: pendente })
  await userEvent.click(within(linha).getByRole('button', { name: 'Falta' }))
  expect(onJanela).toHaveBeenCalledWith({ tipo: 'falta', aula: pendente })
})

it('aula realizada mostra o conteúdo e o crédito descontado', () => {
  mocks.historico = [
    aula({
      id: 'r1',
      data_hora: '2026-12-01T18:00:00Z',
      status: 'realizada',
      conteudo: 'Sistema solar: planetas.',
    }),
  ]
  renderizar()
  expect(screen.getByText('Sistema solar: planetas.')).toBeInTheDocument()
  expect(screen.getByText('−1')).toBeInTheDocument()
  expect(
    screen.getByRole('button', { name: /Alterar registro/ }),
  ).toBeInTheDocument()
})

it('falta que não desconta diz "não descontou" e mostra o motivo', () => {
  mocks.historico = [
    aula({
      id: 'x1',
      data_hora: '2026-11-26T18:00:00Z',
      status: 'falta_aluno',
      motivo: 'Doença',
      cobrar_falta: false,
    }),
  ]
  renderizar()
  expect(screen.getByText('Motivo: Doença')).toBeInTheDocument()
  expect(screen.getByText('não descontou')).toBeInTheDocument()
})

it('o filtro "Faltas" busca só as faltas', async () => {
  renderizar()
  await userEvent.click(screen.getByRole('button', { name: 'Faltas' }))
  expect(screen.getByRole('button', { name: 'Faltas' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(mocks.filtros.at(-1)).toEqual(['falta_aluno'])
})
