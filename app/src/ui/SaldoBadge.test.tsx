import { render, screen } from '@testing-library/react'
import { SaldoBadge } from './Badge'
import { SaldoBox } from './SaldoBox'

describe('SaldoBadge', () => {
  it('tom ok quando o saldo está em dia', () => {
    render(<SaldoBadge value={3} />)
    const selo = screen.getByLabelText('Saldo em dia: 3 crédito(s)')
    expect(selo).toHaveClass('kn-badge--ok')
    expect(selo).toHaveTextContent('3')
  })
  it('tom warn abaixo do limite (padrão 1)', () => {
    render(<SaldoBadge value={0.5} />)
    const selo = screen.getByLabelText('Saldo baixo: 0,5 crédito(s)')
    expect(selo).toHaveClass('kn-badge--warn')
  })
  it('respeita o limite recebido', () => {
    render(<SaldoBadge value={1.5} limit={2} />)
    expect(screen.getByLabelText('Saldo baixo: 1,5 crédito(s)')).toHaveClass(
      'kn-badge--warn',
    )
  })
  it('saldo igual ao limite está em dia', () => {
    render(<SaldoBadge value={1} limit={1} />)
    expect(screen.getByLabelText(/Saldo em dia/)).toHaveClass('kn-badge--ok')
  })
  it('tom danger e texto acessível quando negativo', () => {
    render(<SaldoBadge value={-1} />)
    const selo = screen.getByLabelText('Saldo negativo: −1 crédito(s)')
    expect(selo).toHaveClass('kn-badge--danger')
    expect(selo).toHaveTextContent('−1')
  })
})

describe('SaldoBox', () => {
  it('mostra a situação em palavras, não só por cor', () => {
    const { rerender } = render(<SaldoBox value={2} />)
    expect(screen.getByText('crédito(s)')).toBeInTheDocument()
    rerender(<SaldoBox value={0.5} />)
    expect(
      screen.getByText('crédito(s) · abaixo do limite'),
    ).toBeInTheDocument()
    rerender(<SaldoBox value={-1} />)
    expect(screen.getByText('crédito(s) · devendo aulas')).toBeInTheDocument()
  })
})
