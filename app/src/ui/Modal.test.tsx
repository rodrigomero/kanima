import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Button } from './Button'
import { Modal } from './Modal'

function Exemplo() {
  const [aberto, setAberto] = useState(false)
  return (
    <>
      <Button onClick={() => setAberto(true)}>Abrir</Button>
      <Modal
        aberto={aberto}
        onClose={() => setAberto(false)}
        title="Registrar pagamento"
        footer={<Button onClick={() => setAberto(false)}>Voltar</Button>}
      >
        <input aria-label="Valor" />
      </Modal>
    </>
  )
}

describe('Modal', () => {
  it('começa fechado e abre com o título ligado por aria-labelledby', async () => {
    const user = userEvent.setup()
    render(<Exemplo />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Abrir' }))
    const dialogo = screen.getByRole('dialog', { name: 'Registrar pagamento' })
    expect(dialogo).toBeVisible()
    expect(dialogo.tagName).toBe('DIALOG')
  })

  it('fecha com Esc e devolve o foco a quem abriu', async () => {
    const user = userEvent.setup()
    render(<Exemplo />)
    const botao = screen.getByRole('button', { name: 'Abrir' })
    await user.click(botao)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(botao).toHaveFocus()
  })

  it('fecha com "Voltar" e devolve o foco', async () => {
    const user = userEvent.setup()
    render(<Exemplo />)
    const botao = screen.getByRole('button', { name: 'Abrir' })
    await user.click(botao)
    await user.click(screen.getByRole('button', { name: 'Voltar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(botao).toHaveFocus()
  })
})
