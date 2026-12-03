import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ErroDeCarga } from './ErroDeCarga'

describe('ErroDeCarga', () => {
  it('mostra a mensagem como alerta e refaz só as consultas que falharam', async () => {
    const falhou = vi.fn()
    const ok = vi.fn()
    render(
      <ErroDeCarga
        oQue="os alunos"
        consultas={[
          { isError: true, refetch: falhou },
          { isError: false, refetch: ok },
        ]}
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Não foi possível carregar os alunos.',
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Tentar de novo' }),
    )
    expect(falhou).toHaveBeenCalledTimes(1)
    expect(ok).not.toHaveBeenCalled()
  })
})
