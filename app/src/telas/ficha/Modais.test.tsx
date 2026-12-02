import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ToastProvider } from '../../ui'
import type { LinhaDoExtrato } from '../../api/ficha'
import { AjusteModal, EstornoModal } from './Modais'

const mocks = vi.hoisted(() => ({
  ajustar: vi.fn(),
  estornar: vi.fn(),
}))

vi.mock('../../lib/supabase', () => ({ supabase: {} }))
vi.mock('../../auth/sessao-contexto', () => ({
  useSessao: () => ({ professor: { id: 'p' } }),
}))
vi.mock('../../api/ficha', () => ({
  useRegistrarPagamento: () => ({ mutateAsync: vi.fn() }),
  useRegistrarAjuste: () => ({ mutateAsync: mocks.ajustar }),
  useEstornarLancamento: () => ({
    mutateAsync: mocks.estornar,
    isPending: false,
  }),
  validarComprovante: () => null,
}))

const aluno = { id: 'a1', nome: 'Ana', valor_aula: 100, saldo: 3 }

beforeEach(() => vi.clearAllMocks())

describe('AjusteModal', () => {
  it('avisa com os créditos e o saldo novo vindos do banco', async () => {
    mocks.ajustar.mockResolvedValue({ creditos: -0.5, saldo: 2.5 })
    const aoFechar = vi.fn()
    render(
      <ToastProvider>
        <AjusteModal aluno={aluno} onClose={aoFechar} />
      </ToastProvider>,
    )
    await userEvent.type(screen.getByLabelText(/créditos/i), '-0,5')
    await userEvent.type(screen.getByLabelText(/motivo/i), 'Correção')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar ajuste' }))
    expect(
      await screen.findByText(
        'Ajuste registrado: −0,5 crédito(s). Saldo de Ana: 2,5.',
      ),
    ).toBeInTheDocument()
    expect(aoFechar).toHaveBeenCalled()
  })
})

describe('EstornoModal', () => {
  const lancamento = {
    id: 'l1',
    aluno_id: 'a1',
    data: '2026-12-01',
    descricao: 'Pix',
    tipo: 'pagamento',
    creditos: 3,
  } as LinhaDoExtrato

  it('avisa com os créditos do estorno e o saldo novo vindos do banco', async () => {
    mocks.estornar.mockResolvedValue({ creditos: -3, saldo: 0 })
    render(
      <ToastProvider>
        <EstornoModal
          lancamento={lancamento}
          alunoNome="Ana"
          onClose={vi.fn()}
        />
      </ToastProvider>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Estornar' }))
    await waitFor(() =>
      expect(
        screen.getByText(
          'Estorno registrado: −3 crédito(s). Saldo de Ana: 0. O lançamento original foi mantido.',
        ),
      ).toBeInTheDocument(),
    )
    expect(mocks.estornar).toHaveBeenCalledWith({
      lancamentoId: 'l1',
      alunoId: 'a1',
    })
  })
})
