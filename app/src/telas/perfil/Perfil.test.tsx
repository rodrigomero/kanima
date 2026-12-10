import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { SessaoContexto, type EstadoDaSessao } from '../../auth/sessao-contexto'
import { chaveDoPerfilVisitado } from '../../lib/guia'
import { rotas } from '../../rotas'
import { ToastProvider } from '../../ui'
import { calcularDisponibilidade } from '../acesso/useDisponibilidadeUsuario'
import { esquemaPerfil, esquemaSenha } from './esquemas'

const mocks = vi.hoisted(() => ({
  signIn: vi.fn(),
  updateUser: vi.fn(),
  rpc: vi.fn(),
  update: vi.fn(),
  atualizar: vi.fn(),
}))
vi.mock('../../api/notificacoes', () => ({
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
vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: mocks.signIn,
      updateUser: mocks.updateUser,
    },
    rpc: mocks.rpc,
    from: () => ({ update: () => ({ eq: mocks.update }) }),
  },
}))

const sessao: EstadoDaSessao = {
  sessao: { user: { id: 'p' } } as EstadoDaSessao['sessao'],
  professor: {
    id: 'p',
    nome: 'Davi',
    usuario: 'davi',
    email: 'davi@email.com',
    celular: null,
    endereco: null,
    criado_em: '',
  },
  carregando: false,
  sair: async () => {},
  atualizarProfessor: mocks.atualizar,
}

function abrir() {
  render(
    <SessaoContexto.Provider value={sessao}>
      <ToastProvider>
        <RouterProvider
          router={createMemoryRouter(rotas, { initialEntries: ['/perfil'] })}
        />
      </ToastProvider>
    </SessaoContexto.Provider>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  mocks.rpc.mockResolvedValue({ data: true, error: null })
  mocks.update.mockResolvedValue({ error: null })
  mocks.updateUser.mockResolvedValue({ error: null })
  mocks.atualizar.mockResolvedValue(undefined)
})

describe('esquemaSenha', () => {
  const ok = {
    atual: 'antiga123',
    nova: 'novasenha1',
    confirmacao: 'novasenha1',
  }
  it('aceita senha válida', () => {
    expect(esquemaSenha.safeParse(ok).success).toBe(true)
  })
  it('exige senha atual', () => {
    expect(esquemaSenha.safeParse({ ...ok, atual: '' }).success).toBe(false)
  })
  it('exige nova com 8 caracteres ou mais', () => {
    const r = esquemaSenha.safeParse({
      ...ok,
      nova: 'curta',
      confirmacao: 'curta',
    })
    expect(r.success).toBe(false)
  })
  it('exige confirmação igual', () => {
    const r = esquemaSenha.safeParse({ ...ok, confirmacao: 'outra1234' })
    expect(r.error?.issues[0]?.message).toBe('As senhas não conferem.')
  })
  it('exige nova diferente da atual', () => {
    const r = esquemaSenha.safeParse({
      atual: 'mesma1234',
      nova: 'mesma1234',
      confirmacao: 'mesma1234',
    })
    expect(r.error?.issues[0]?.message).toBe(
      'A nova senha precisa ser diferente da atual.',
    )
  })
})

describe('esquemaPerfil', () => {
  const ok = { nome: 'Davi', usuario: 'davi', email: 'a@b.com' }
  it('valida usuário e e-mail', () => {
    expect(esquemaPerfil.safeParse(ok).success).toBe(true)
    expect(esquemaPerfil.safeParse({ ...ok, usuario: 'Da vi' }).success).toBe(
      false,
    )
    expect(esquemaPerfil.safeParse({ ...ok, email: 'x' }).success).toBe(false)
    expect(esquemaPerfil.safeParse({ ...ok, nome: '  ' }).success).toBe(false)
  })
})

describe('calcularDisponibilidade', () => {
  it('o usuário atual conta como disponível, sem consultar', () => {
    expect(calcularDisponibilidade('davi', null, 'davi')).toBe('disponivel')
  })
  it('outro usuário depende da checagem', () => {
    expect(calcularDisponibilidade('ana', null, 'davi')).toBe('verificando')
    expect(
      calcularDisponibilidade(
        'ana',
        { usuario: 'ana', disponivel: false },
        'davi',
      ),
    ).toBe('em_uso')
    expect(
      calcularDisponibilidade(
        'ana',
        { usuario: 'ana', disponivel: true },
        'davi',
      ),
    ).toBe('disponivel')
  })
  it('usuário inválido não é checado', () => {
    expect(calcularDisponibilidade('a', null, 'davi')).toBeNull()
  })
})

describe('tela Meu perfil', () => {
  it('marca a visita do guia e mostra os dados atuais', async () => {
    abrir()
    expect(await screen.findByLabelText('Nome')).toHaveValue('Davi')
    expect(localStorage.getItem(chaveDoPerfilVisitado('p'))).not.toBeNull()
    expect(screen.getByLabelText('E-mail')).toHaveValue('davi@email.com')
  })

  it('salvar sem mudar o usuário não consulta a disponibilidade', async () => {
    const u = userEvent.setup()
    abrir()
    await u.click(await screen.findByRole('button', { name: 'Salvar dados' }))
    await waitFor(() => expect(mocks.atualizar).toHaveBeenCalled())
    expect(mocks.rpc).not.toHaveBeenCalled()
    expect(mocks.updateUser).not.toHaveBeenCalled()
  })

  it('trocar o e-mail chama updateUser e mostra o aviso', async () => {
    const u = userEvent.setup()
    abrir()
    const campo = await screen.findByLabelText('E-mail')
    await u.clear(campo)
    await u.type(campo, 'novo@email.com')
    await u.click(screen.getByRole('button', { name: 'Salvar dados' }))
    await waitFor(() =>
      expect(mocks.updateUser).toHaveBeenCalledWith({
        email: 'novo@email.com',
      }),
    )
    expect(
      await screen.findByText(/Enviamos um link de confirmação/),
    ).toBeInTheDocument()
  })

  it('usuário em uso bloqueia o salvamento', async () => {
    mocks.rpc.mockResolvedValue({ data: false, error: null })
    const u = userEvent.setup()
    abrir()
    const campo = await screen.findByLabelText('Nome de usuário')
    await u.clear(campo)
    await u.type(campo, 'ana')
    expect(
      await screen.findByText('Esse nome de usuário já está em uso.'),
    ).toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Salvar dados' }))
    expect(mocks.update).not.toHaveBeenCalled()
  })

  it('senha atual errada mostra só a mensagem fixa e não troca a senha', async () => {
    mocks.signIn.mockResolvedValue({
      error: { code: 'invalid_credentials', status: 400 },
    })
    const u = userEvent.setup()
    abrir()
    await u.type(await screen.findByLabelText('Senha atual'), 'errada123')
    await u.type(screen.getByLabelText('Nova senha'), 'novasenha1')
    await u.type(screen.getByLabelText('Confirmar nova senha'), 'novasenha1')
    await u.click(screen.getByRole('button', { name: 'Alterar senha' }))
    expect(
      await screen.findByText('A senha atual está incorreta.'),
    ).toBeInTheDocument()
    expect(mocks.signIn).toHaveBeenCalledWith({
      email: 'davi@email.com',
      password: 'errada123',
    })
    expect(mocks.updateUser).not.toHaveBeenCalled()
  })

  it('senha atual certa altera a senha e limpa o formulário', async () => {
    mocks.signIn.mockResolvedValue({ error: null })
    const u = userEvent.setup()
    abrir()
    await u.type(await screen.findByLabelText('Senha atual'), 'antiga123')
    await u.type(screen.getByLabelText('Nova senha'), 'novasenha1')
    await u.type(screen.getByLabelText('Confirmar nova senha'), 'novasenha1')
    await u.click(screen.getByRole('button', { name: 'Alterar senha' }))
    await waitFor(() =>
      expect(mocks.updateUser).toHaveBeenCalledWith({ password: 'novasenha1' }),
    )
    await waitFor(() =>
      expect(screen.getByLabelText('Senha atual')).toHaveValue(''),
    )
  })
})
