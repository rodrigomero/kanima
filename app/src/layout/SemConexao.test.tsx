import { act, render, screen } from '@testing-library/react'
import { SemConexao } from './SemConexao'

function definirConexao(online: boolean) {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online)
  act(() => {
    window.dispatchEvent(new Event(online ? 'online' : 'offline'))
  })
}

describe('SemConexao', () => {
  afterEach(() => vi.restoreAllMocks())

  it('aparece ao perder a conexão e some quando ela volta', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
    render(<SemConexao />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    definirConexao(false)
    expect(screen.getByRole('status')).toHaveTextContent(
      'Sem conexão com a internet',
    )

    definirConexao(true)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
