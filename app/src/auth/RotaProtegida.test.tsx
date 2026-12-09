import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { SessaoContexto, type EstadoDaSessao } from './sessao-contexto'
import { rotas } from '../rotas'

// Aqui só importa o roteamento: a tela da agenda tem o próprio teste.
// O contador do menu tem teste próprio.
vi.mock('../api/notificacoes', () => ({
  useNotificacoes: () => ({
    total: 0,
    semRegistro: [],
    saldos: [],
    aniversarios: [],
    alunos: [],
    carregando: false,
    erro: false,
    consultas: [],
    dispensarAniversario: () => {},
  }),
}))
vi.mock('../telas/agenda/Agenda', () => ({
  Agenda: () => <h1>Agenda</h1>,
}))

const base: EstadoDaSessao = {
  sessao: null,
  professor: null,
  carregando: false,
  sair: async () => {},
  atualizarProfessor: async () => {},
}

function renderizar(estado: Partial<EstadoDaSessao>, caminho: string) {
  const roteador = createMemoryRouter(rotas, { initialEntries: [caminho] })
  render(
    <SessaoContexto.Provider value={{ ...base, ...estado }}>
      <RouterProvider router={roteador} />
    </SessaoContexto.Provider>,
  )
  return roteador
}

const sessao = { user: { id: 'u1' } } as EstadoDaSessao['sessao']
const professor = {
  id: 'u1',
  nome: 'Davi',
  usuario: 'davi',
} as EstadoDaSessao['professor']

describe('rotas protegidas', () => {
  it('sem sessão, /agenda redireciona para /entrar', async () => {
    const r = renderizar({}, '/agenda')
    expect(
      await screen.findByRole('heading', { name: 'Entrar' }),
    ).toBeInTheDocument()
    expect(r.state.location.pathname).toBe('/entrar')
  })

  it('enquanto carrega, não redireciona nem mostra a página', () => {
    const r = renderizar({ carregando: true }, '/agenda')
    expect(screen.getByRole('status')).toHaveTextContent('Carregando')
    expect(r.state.location.pathname).toBe('/agenda')
    expect(
      screen.queryByRole('heading', { name: 'Agenda' }),
    ).not.toBeInTheDocument()
  })

  it('com sessão, mostra a página dentro do menu lateral', async () => {
    renderizar({ sessao, professor }, '/agenda')
    expect(
      await screen.findByRole('heading', { name: 'Agenda' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('navigation', { name: 'Principal' }),
    ).toBeInTheDocument()
    expect(screen.getByText('@davi')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Agenda' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: 'Alunos' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('"/" vai para /agenda', async () => {
    const r = renderizar({ sessao, professor }, '/')
    await screen.findByRole('heading', { name: 'Agenda' })
    expect(r.state.location.pathname).toBe('/agenda')
  })

  it('com sessão, /entrar vai para /agenda', async () => {
    const r = renderizar({ sessao, professor }, '/entrar')
    await screen.findByRole('heading', { name: 'Agenda' })
    expect(r.state.location.pathname).toBe('/agenda')
  })

  it('/redefinir-senha exige sessão e não é mandada para a agenda', async () => {
    const semSessao = renderizar({}, '/redefinir-senha')
    expect(
      await screen.findByRole('heading', { name: 'Entrar' }),
    ).toBeInTheDocument()
    expect(semSessao.state.location.pathname).toBe('/entrar')
  })

  it('/redefinir-senha com sessão (link de recuperação) fica na página', async () => {
    const r = renderizar({ sessao, professor }, '/redefinir-senha')
    expect(
      await screen.findByRole('heading', { name: 'Criar nova senha' }),
    ).toBeInTheDocument()
    expect(r.state.location.pathname).toBe('/redefinir-senha')
  })

  it('rota desconhecida mostra a página 404', async () => {
    renderizar({}, '/nao-existe')
    expect(
      await screen.findByRole('heading', { name: 'Página não encontrada' }),
    ).toBeInTheDocument()
  })
})
