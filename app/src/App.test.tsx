import { render, screen } from '@testing-library/react'
import App from './App'

describe('App', () => {
  it('sem sessão, abre a tela de entrada', async () => {
    render(<App />)
    expect(
      await screen.findByRole('heading', { name: 'Entrar' }),
    ).toBeInTheDocument()
  })
})
