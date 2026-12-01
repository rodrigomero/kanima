import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach } from 'vitest'
import { Button } from './Button'
import { ToastProvider } from './Toast'
import { useToast } from './toast-contexto'

function Gatilho() {
  const { mostrar } = useToast()
  return <Button onClick={() => mostrar('Aula registrada.')}>Mostrar</Button>
}

describe('Toast', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
  afterEach(() => vi.useRealTimers())

  it('aparece com role="status" e some sozinho após 4 segundos', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(
      <ToastProvider>
        <Gatilho />
      </ToastProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Mostrar' }))
    expect(screen.getByRole('status')).toHaveTextContent('Aula registrada.')
    act(() => vi.advanceTimersByTime(3900))
    expect(screen.getByRole('status')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(200))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('useToast fora do provider avisa claramente', () => {
    const erro = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Gatilho />)).toThrow(/ToastProvider/)
    erro.mockRestore()
  })
})
