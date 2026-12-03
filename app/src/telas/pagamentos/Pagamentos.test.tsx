import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ToastProvider } from '../../ui'
import { Pagamentos } from './Pagamentos'

const mocks = vi.hoisted(() => ({
  alunos: vi.fn(),
  totais: vi.fn(),
  pagamentos: vi.fn(),
}))

vi.mock('../../lib/supabase', () => ({ supabase: {} }))
vi.mock('../../auth/sessao-contexto', () => ({
  useSessao: () => ({ professor: { id: 'p' } }),
}))
vi.mock('../../api/alunos', () => ({ useAlunos: mocks.alunos }))
vi.mock('../../api/ficha', () => ({
  useRegistrarPagamento: () => ({ mutateAsync: vi.fn() }),
  validarComprovante: () => null,
  urlDoComprovante: vi.fn(),
}))
vi.mock('../../api/pagamentos', () => ({
  useTotaisDePagamentos: mocks.totais,
  usePagamentosDoPeriodo: mocks.pagamentos,
}))

const pagamento = (o: object) => ({
  id: 'l1',
  aluno_id: 'a1',
  data: '2026-12-01',
  descricao: 'Pix',
  creditos: 6,
  valor_pago: 580,
  valor_esperado: 600,
  estornado: false,
  comprovante_url: null,
  ...o,
})

beforeEach(() => {
  vi.clearAllMocks()
  mocks.alunos.mockReturnValue({
    isError: false,
    data: [{ id: 'a1', nome: 'Ana', ativo: true, valor_aula: 100, saldo: 3 }],
  })
  mocks.totais.mockReturnValue({
    isError: false,
    data: { recebido: 580, esperado: 600, diferenca: -20 },
  })
  mocks.pagamentos.mockReturnValue({
    isError: false,
    isPending: false,
    data: [
      pagamento({}),
      pagamento({ id: 'l2', descricao: 'Pix errado', estornado: true }),
    ],
  })
})

function montar() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <Pagamentos />
      </ToastProvider>
    </MemoryRouter>,
  )
}

describe('Pagamentos', () => {
  it('diferença da linha com a palavra; estornado fica de fora das contas', () => {
    montar()
    const linhas = screen.getAllByRole('row')
    const valida = linhas.find((l) => within(l).queryByText('Pix'))!
    expect(within(valida).getByText('−R$ 20,00')).toBeVisible()
    expect(within(valida).getByText('abaixo do nominal')).toBeVisible()
    expect(within(valida).getByText('Recebido')).toBeVisible()
    const estornada = linhas.find((l) => within(l).queryByText('Pix errado'))!
    expect(within(estornada).getByText('Estornado')).toBeVisible()
    expect(within(estornada).queryByText('abaixo do nominal')).toBeNull()
  })

  it('cartões com os totais do banco e a contagem sem estornados', () => {
    montar()
    const cartoes = screen.getByRole('region', { name: 'Totais' })
    expect(within(cartoes).getByText('R$ 580,00')).toBeVisible()
    expect(within(cartoes).getByText('R$ 600,00')).toBeVisible()
    expect(within(cartoes).getByText('1 pagamento')).toBeVisible()
  })

  it('o mês seguinte fica desligado no mês atual', () => {
    montar()
    expect(screen.getByRole('button', { name: 'Próximo mês' })).toBeDisabled()
  })
})
