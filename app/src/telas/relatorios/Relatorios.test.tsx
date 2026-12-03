import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { Relatorios } from './Relatorios'

const mocks = vi.hoisted(() => ({ diferenca: vi.fn(), receita: vi.fn() }))

vi.mock('../../api/pagamentos', () => ({
  useRelatorioDiferenca: mocks.diferenca,
  useReceitaMensal: mocks.receita,
}))

const linha = (o: object) => ({
  aluno_id: 'x',
  aluno_nome: 'Ana',
  pagamentos: 1,
  creditos: 6,
  valor_recebido: 580,
  valor_esperado: 600,
  diferenca: -20,
  ...o,
})

function montar() {
  return render(
    <MemoryRouter>
      <Relatorios />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.diferenca.mockReturnValue({
    isPending: false,
    isError: false,
    data: [
      linha({}),
      linha({
        aluno_id: 'y',
        aluno_nome: 'Bia',
        pagamentos: 2,
        creditos: 2,
        valor_recebido: 110.1,
        valor_esperado: 100,
        diferenca: 10.1,
      }),
    ],
  })
  mocks.receita.mockReturnValue({
    isPending: false,
    isError: false,
    data: [
      {
        mes: '2026-11-01',
        valor_recebido: 690.1,
        valor_esperado: 700,
        diferenca: -9.9,
      },
    ],
  })
})

describe('Relatorios', () => {
  it('diferença sempre com a palavra, e total somado em centésimos', () => {
    montar()
    const tabela = screen.getAllByRole('table')[0]!
    const ana = within(tabela).getByText('Ana').closest('tr')!
    expect(within(ana).getByText('−R$ 20,00')).toBeVisible()
    expect(within(ana).getByText('abaixo do nominal')).toBeVisible()
    const bia = within(tabela).getByText('Bia').closest('tr')!
    expect(within(bia).getByText('+R$ 10,10')).toBeVisible()
    expect(within(bia).getByText('acima do nominal')).toBeVisible()
    const total = within(tabela).getByText('Total').closest('tr')!
    expect(within(total).getByText('R$ 690,10')).toBeVisible() // 580 + 110,10
    expect(within(total).getByText('−R$ 9,90')).toBeVisible()
    expect(within(total).getByText('abaixo do nominal')).toBeVisible()
  })

  it('mostra a receita por mês', () => {
    montar()
    expect(screen.getByText('Novembro de 2026')).toBeVisible()
  })

  it('usa o período do atalho escolhido nas consultas', async () => {
    montar()
    await userEvent.click(screen.getByRole('button', { name: 'Mês passado' }))
    const ultimaChamada = mocks.diferenca.mock.calls.at(-1)!
    expect(ultimaChamada[0]).toMatch(/^\d{4}-\d{2}-01$/)
    expect(screen.getByRole('button', { name: 'Mês passado' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('não consulta com o período invertido e avisa', async () => {
    montar()
    const de = screen.getByLabelText('De')
    await userEvent.clear(de)
    await userEvent.type(de, '2099-01-01')
    expect(
      screen.getByText('A data inicial não pode ser depois da data final.'),
    ).toBeVisible()
    expect(mocks.diferenca.mock.calls.at(-1)).toEqual([null, null])
  })

  it('sem pagamentos, mostra estado vazio', () => {
    mocks.diferenca.mockReturnValue({
      isPending: false,
      isError: false,
      data: [],
    })
    mocks.receita.mockReturnValue({
      isPending: false,
      isError: false,
      data: [],
    })
    montar()
    expect(screen.getAllByText('Nenhum pagamento neste período.')).toHaveLength(
      2,
    )
  })
})
