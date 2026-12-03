import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ToastProvider } from '../../ui'
import { PagamentoModal } from './Modais'

const mocks = vi.hoisted(() => ({ registrar: vi.fn() }))

vi.mock('../../lib/supabase', () => ({ supabase: {} }))
vi.mock('../../auth/sessao-contexto', () => ({
  useSessao: () => ({ professor: { id: 'p' } }),
}))
vi.mock('../../api/ficha', () => ({
  useRegistrarPagamento: () => ({ mutateAsync: mocks.registrar }),
  validarComprovante: () => null,
}))

const alunos = [
  { id: 'a1', nome: 'Ana', valor_aula: 100, saldo: 3, responsavel: null },
  { id: 'a2', nome: 'Bia', valor_aula: 50, saldo: 0, responsavel: null },
]

beforeEach(() => vi.clearAllMocks())

describe('PagamentoModal com escolha de aluno', () => {
  it('pede o aluno, sugere créditos pelo valor da aula dele e registra', async () => {
    mocks.registrar.mockResolvedValue({})
    const aoFechar = vi.fn()
    render(
      <ToastProvider>
        <PagamentoModal alunos={alunos} onClose={aoFechar} />
      </ToastProvider>,
    )
    await userEvent.type(screen.getByLabelText(/valor pago/i), '150')
    await userEvent.selectOptions(screen.getByLabelText('Aluno'), 'a2')
    // R$ 150 com aula a R$ 50 = 3 créditos
    expect(screen.getByLabelText(/quantos créditos/i)).toHaveValue('3')
    expect(screen.getByText(/O saldo de Bia passa de 0 para 3/)).toBeVisible()
    await userEvent.click(
      screen.getByRole('button', { name: 'Salvar pagamento' }),
    )
    expect(mocks.registrar).toHaveBeenCalledWith(
      expect.objectContaining({ alunoId: 'a2', valorPago: 150, creditos: 3 }),
    )
    expect(aoFechar).toHaveBeenCalled()
  })

  it('não salva sem aluno escolhido', async () => {
    render(
      <ToastProvider>
        <PagamentoModal alunos={alunos} onClose={vi.fn()} />
      </ToastProvider>,
    )
    await userEvent.type(screen.getByLabelText(/valor pago/i), '100')
    await userEvent.type(screen.getByLabelText(/quantos créditos/i), '1')
    await userEvent.click(
      screen.getByRole('button', { name: 'Salvar pagamento' }),
    )
    expect(await screen.findByText('Escolha o aluno.')).toBeVisible()
    expect(mocks.registrar).not.toHaveBeenCalled()
  })
})
