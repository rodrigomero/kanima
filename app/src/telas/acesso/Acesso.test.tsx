import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { SessaoContexto, type EstadoDaSessao } from '../../auth/sessao-contexto'
import {
  definirAvisoDeAcesso,
  lerAvisoDeAcesso,
} from '../../layout/acesso-contexto'
import { rotas } from '../../rotas'
import { ToastProvider } from '../../ui'

const mocks = vi.hoisted(() => ({
  invoke: vi.fn(),
  signUp: vi.fn(),
  rpc: vi.fn(),
  setSession: vi.fn(),
}))
vi.mock('../../lib/supabase', () => ({
  supabase: {
    functions: { invoke: mocks.invoke },
    auth: { signUp: mocks.signUp, setSession: mocks.setSession },
    rpc: mocks.rpc,
  },
}))

const semSessao: EstadoDaSessao = {
  sessao: null,
  professor: null,
  carregando: false,
  sair: async () => {},
  atualizarProfessor: async () => {},
}

function abrir(caminho: string) {
  const roteador = createMemoryRouter(rotas, { initialEntries: [caminho] })
  render(
    <SessaoContexto.Provider value={semSessao}>
      <ToastProvider>
        <RouterProvider router={roteador} />
      </ToastProvider>
    </SessaoContexto.Provider>,
  )
  return roteador
}

function respostaDeErro(corpo: unknown, status: number) {
  return {
    data: null,
    error: { context: new Response(JSON.stringify(corpo), { status }) },
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.rpc.mockResolvedValue({ data: true, error: null })
})

describe('Entrar', () => {
  async function preencher(id = 'davi', senha = 'errada123') {
    const u = userEvent.setup()
    await u.type(await screen.findByLabelText('Usuário ou e-mail'), id)
    await u.type(screen.getByLabelText('Senha'), senha)
    await u.click(screen.getByRole('button', { name: 'Entrar' }))
  }

  it('credenciais erradas mostram a mensagem genérica', async () => {
    mocks.invoke.mockResolvedValue(respostaDeErro({ erro: 'credenciais' }, 401))
    abrir('/entrar')
    await preencher()
    expect(
      await screen.findByText('Usuário ou senha incorretos.'),
    ).toBeInTheDocument()
  })

  it('limite de tentativas mostra o aviso próprio', async () => {
    mocks.invoke.mockResolvedValue(
      respostaDeErro({ erro: 'muitas_tentativas' }, 429),
    )
    abrir('/entrar')
    await preencher()
    expect(
      await screen.findByText(/Muitas tentativas seguidas/),
    ).toBeInTheDocument()
  })

  it('e-mail não confirmado vai para a tela de confirmação', async () => {
    mocks.invoke.mockResolvedValue(
      respostaDeErro({ erro: 'email_nao_confirmado' }, 403),
    )
    const r = abrir('/entrar')
    await preencher()
    await waitFor(() =>
      expect(r.state.location.pathname).toBe('/confirme-seu-email'),
    )
  })

  it('sucesso grava a sessão (a agenda abre quando a sessão chega)', async () => {
    mocks.invoke.mockResolvedValue({
      data: { access_token: 'a', refresh_token: 'r' },
      error: null,
    })
    mocks.setSession.mockResolvedValue({ error: null })
    abrir('/entrar')
    await preencher('davi', 'demo1234')
    await waitFor(() =>
      expect(mocks.setSession).toHaveBeenCalledWith({
        access_token: 'a',
        refresh_token: 'r',
      }),
    )
  })

  it('o aviso de senha alterada aparece uma vez só', async () => {
    definirAvisoDeAcesso('Senha alterada. Entre com a nova senha.')
    const r = abrir('/entrar')
    expect(
      await screen.findByText('Senha alterada. Entre com a nova senha.'),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Criar conta' }))
    await screen.findByLabelText('Nome completo')
    expect(lerAvisoDeAcesso()).toBeNull()
    await r.navigate('/entrar')
    await screen.findByLabelText('Usuário ou e-mail')
    expect(
      screen.queryByText('Senha alterada. Entre com a nova senha.'),
    ).not.toBeInTheDocument()
  })

  it('o botão mostrar/ocultar alterna o tipo do campo de senha', async () => {
    abrir('/entrar')
    const u = userEvent.setup()
    const campo = await screen.findByLabelText('Senha')
    expect(campo).toHaveAttribute('type', 'password')
    await u.click(screen.getByRole('button', { name: 'Mostrar senha' }))
    expect(campo).toHaveAttribute('type', 'text')
  })
})

describe('Criar conta', () => {
  async function preencherValido(u: ReturnType<typeof userEvent.setup>) {
    await u.type(await screen.findByLabelText('Nome completo'), 'Davi Silva')
    await u.type(screen.getByLabelText('Nome de usuário'), 'davi2')
    await u.type(screen.getByLabelText('E-mail'), 'davi2@exemplo.com')
    await u.type(screen.getByLabelText('Senha'), 'senhaboa1')
    await u.type(screen.getByLabelText('Confirmar senha'), 'senhaboa1')
  }

  it('valida usuário inválido, senhas diferentes e termos', async () => {
    abrir('/criar-conta')
    const u = userEvent.setup()
    await u.type(await screen.findByLabelText('Nome completo'), 'Davi')
    await u.type(screen.getByLabelText('Nome de usuário'), 'Dá vi!')
    await u.type(screen.getByLabelText('E-mail'), 'davi@exemplo.com')
    await u.type(screen.getByLabelText('Senha'), 'senhaboa1')
    await u.type(screen.getByLabelText('Confirmar senha'), 'outrasenha')
    await u.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(
      await screen.findByText(/Use só letras sem acento e números/),
    ).toBeInTheDocument()
    expect(screen.getByText('As senhas não conferem.')).toBeInTheDocument()
    expect(
      screen.getByText('Aceite os termos para continuar.'),
    ).toBeInTheDocument()
    expect(mocks.signUp).not.toHaveBeenCalled()
  })

  it('converte o usuário para minúsculas e mostra "Disponível"', async () => {
    abrir('/criar-conta')
    const u = userEvent.setup()
    const campo = await screen.findByLabelText('Nome de usuário')
    await u.type(campo, 'DAVI3')
    expect(campo).toHaveValue('davi3')
    expect(await screen.findByText('✓ Disponível')).toBeInTheDocument()
    expect(mocks.rpc).toHaveBeenLastCalledWith('usuario_disponivel', {
      p_usuario: 'davi3',
    })
  })

  it('usuário em uso mostra o aviso', async () => {
    mocks.rpc.mockResolvedValue({ data: false, error: null })
    abrir('/criar-conta')
    await userEvent
      .setup()
      .type(await screen.findByLabelText('Nome de usuário'), 'davi')
    expect(
      await screen.findByText('Esse nome de usuário já está em uso.'),
    ).toBeInTheDocument()
  })

  it('cadastro válido envia os metadados e vai para a confirmação', async () => {
    mocks.signUp.mockResolvedValue({ data: {}, error: null })
    const r = abrir('/criar-conta')
    const u = userEvent.setup()
    await preencherValido(u)
    await u.click(screen.getByRole('checkbox'))
    await u.click(screen.getByRole('button', { name: 'Criar conta' }))
    await waitFor(() =>
      expect(r.state.location.pathname).toBe('/confirme-seu-email'),
    )
    const arg = mocks.signUp.mock.calls[0]![0]
    expect(arg.email).toBe('davi2@exemplo.com')
    expect(arg.options.data).toEqual({ nome: 'Davi Silva', usuario: 'davi2' })
    expect(arg.options.emailRedirectTo).toMatch(/\/agenda$/)
    expect(await screen.findByText('davi2@exemplo.com')).toBeInTheDocument()
  })

  it('falha no cadastro mostra a mensagem do plano', async () => {
    mocks.signUp.mockResolvedValue({
      data: {},
      error: {
        name: 'AuthApiError',
        message: 'Database error saving new user',
      },
    })
    abrir('/criar-conta')
    const u = userEvent.setup()
    await preencherValido(u)
    await u.click(screen.getByRole('checkbox'))
    await u.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(
      await screen.findByText(/Não foi possível criar a conta/),
    ).toBeInTheDocument()
  })
})
