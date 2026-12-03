import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { SessaoContexto, type EstadoDaSessao } from '../../auth/sessao-contexto'
import { rotas } from '../../rotas'
import { ToastProvider } from '../../ui'
import type { AlunoDaLista } from '../../api/alunos'

const mocks = vi.hoisted(() => ({
  alunos: { data: [] as unknown[], isPending: false, isError: false },
  salvarResponsavel: vi.fn(),
  salvarAluno: vi.fn(),
}))

vi.mock('../../api/notificacoes', () => ({
  useNotificacoes: () => ({ total: 0 }),
}))
vi.mock('../../lib/supabase', () => ({ supabase: {} }))
vi.mock('../../api/alunos', () => ({
  useAlunos: () => mocks.alunos,
  useResponsaveis: () => ({
    data: [{ id: 'r1', nome: 'Marina Souza', celular: '(11) 91234-5678' }],
  }),
  useSalvarResponsavel: () => ({ mutateAsync: mocks.salvarResponsavel }),
  useSalvarAluno: () => ({ mutateAsync: mocks.salvarAluno }),
}))

const comSessao: EstadoDaSessao = {
  sessao: {} as EstadoDaSessao['sessao'],
  professor: {
    id: 'p',
    nome: 'Davi',
    usuario: 'davi',
    email: 'd@d.com',
    celular: null,
    endereco: null,
    criado_em: '',
  },
  carregando: false,
  sair: async () => {},
  atualizarProfessor: async () => {},
}

function aluno(p: Partial<AlunoDaLista> & { id: string; nome: string }) {
  return {
    professor_id: 'p',
    responsavel_id: null,
    escola: null,
    serie: null,
    endereco: null,
    contato: null,
    valor_aula: 100,
    data_vinculo: null,
    cobrar_falta: false,
    ativo: true,
    limite_alerta: 1,
    observacoes: null,
    data_nascimento: null,
    temas_interesses: null,
    objetivo: null,
    restricoes: null,
    responsavel: null,
    horarios: [],
    saldo: 3,
    ...p,
  }
}

function abrir() {
  const roteador = createMemoryRouter(rotas, { initialEntries: ['/alunos'] })
  render(
    <SessaoContexto.Provider value={comSessao}>
      <ToastProvider>
        <RouterProvider router={roteador} />
      </ToastProvider>
    </SessaoContexto.Provider>,
  )
  return roteador
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.alunos = {
    isPending: false,
    isError: false,
    data: [
      aluno({
        id: 'a1',
        nome: 'Ana',
        escola: 'Colégio Aurora',
        serie: '3º ano',
        saldo: 3,
        valor_aula: 100,
        responsavel_id: 'r1',
        responsavel: {
          id: 'r1',
          nome: 'Marina Souza',
          celular: '(11) 91234-5678',
        },
        horarios: [
          { dia_semana: 2, hora_inicio: '15:00:00', vigente_ate: null },
        ],
      }),
      aluno({ id: 'a2', nome: 'Bruno', saldo: 0.5 }),
      aluno({ id: 'a3', nome: 'Lia', saldo: -1, ativo: false }),
    ],
  }
  mocks.salvarResponsavel.mockResolvedValue({ id: 'r-novo' })
  mocks.salvarAluno.mockResolvedValue({ id: 'a-novo' })
})

describe('lista de alunos', () => {
  it('mostra os alunos ativos com os dados da linha', async () => {
    abrir()
    const linha = (await screen.findByText('Ana')).closest('tr')!
    expect(linha).toHaveTextContent('Colégio Aurora · 3º ano')
    expect(linha).toHaveTextContent('Marina Souza')
    expect(linha).toHaveTextContent('Ter 15:00')
    expect(linha).toHaveTextContent('R$ 100,00')
    expect(screen.getByText('Bruno')).toBeInTheDocument()
    expect(screen.queryByText('Lia')).not.toBeInTheDocument()
  })

  it('mostra o estado vazio', async () => {
    mocks.alunos.data = []
    abrir()
    expect(
      await screen.findByText(/Você ainda não tem alunos/),
    ).toBeInTheDocument()
  })

  it('filtra por responsável, saldo para cobrar e inativos', async () => {
    abrir()
    const u = userEvent.setup()
    await screen.findByText('Ana')
    await u.type(screen.getByLabelText('Buscar'), 'marina')
    expect(screen.getByText('Ana')).toBeInTheDocument()
    expect(screen.queryByText('Bruno')).not.toBeInTheDocument()

    await u.clear(screen.getByLabelText('Buscar'))
    await u.click(screen.getByLabelText('Só com saldo para cobrar'))
    expect(screen.queryByText('Ana')).not.toBeInTheDocument()
    expect(screen.getByText('Bruno')).toBeInTheDocument()

    await u.click(screen.getByLabelText('Mostrar inativos'))
    expect(screen.getByText('Lia')).toBeInTheDocument()
    expect(screen.getByText('inativo')).toBeInTheDocument()
  })

  it('clicar na linha abre a ficha', async () => {
    const r = abrir()
    await userEvent.click((await screen.findByText('Ana')).closest('tr')!)
    await waitFor(() => expect(r.state.location.pathname).toBe('/alunos/a1'))
  })
})

describe('novo aluno', () => {
  async function abrirJanela() {
    abrir()
    const u = userEvent.setup()
    await u.click(await screen.findByRole('button', { name: 'Novo aluno' }))
    const janela = await screen.findByRole('dialog')
    return { u, janela }
  }

  it('não grava sem nome e sem valor', async () => {
    const { u, janela } = await abrirJanela()
    await u.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(
      await within(janela).findByText('Informe o nome do aluno.'),
    ).toBeInTheDocument()
    expect(
      within(janela).getByText(/Informe o valor da aula/),
    ).toBeInTheDocument()
    expect(
      within(janela).getByText('Informe o nome do responsável.'),
    ).toBeInTheDocument()
    expect(mocks.salvarAluno).not.toHaveBeenCalled()
  })

  it('grava o responsável novo primeiro e depois o aluno', async () => {
    const { u, janela } = await abrirJanela()
    await u.type(within(janela).getByLabelText('Nome do aluno *'), 'Davi Jr')
    await u.type(within(janela).getByLabelText('Valor da aula (R$) *'), '92,5')
    await u.type(within(janela).getByLabelText('Nome *'), 'Marina')
    await u.type(
      within(janela).getByLabelText('Dia de vencimento (1 a 31)'),
      '10',
    )
    await u.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(mocks.salvarAluno).toHaveBeenCalled())
    expect(mocks.salvarResponsavel).toHaveBeenCalledWith(
      expect.objectContaining({ nome: 'Marina', dia_vencimento: 10 }),
    )
    expect(mocks.salvarAluno).toHaveBeenCalledWith(
      expect.objectContaining({
        nome: 'Davi Jr',
        valor_aula: 92.5,
        responsavel_id: 'r-novo',
      }),
    )
  })

  it('com responsável existente (irmãos) não cria outro responsável', async () => {
    const { u, janela } = await abrirJanela()
    await u.type(within(janela).getByLabelText('Nome do aluno *'), 'Clara')
    await u.type(within(janela).getByLabelText('Valor da aula (R$) *'), '100')
    await u.selectOptions(within(janela).getByLabelText('Responsável'), 'r1')
    await u.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(mocks.salvarAluno).toHaveBeenCalled())
    expect(mocks.salvarResponsavel).not.toHaveBeenCalled()
    expect(mocks.salvarAluno).toHaveBeenCalledWith(
      expect.objectContaining({ responsavel_id: 'r1' }),
    )
  })

  it('sem responsável (aluno adulto) grava responsavel_id nulo', async () => {
    const { u, janela } = await abrirJanela()
    await u.type(within(janela).getByLabelText('Nome do aluno *'), 'Paulo')
    await u.type(within(janela).getByLabelText('Valor da aula (R$) *'), '80')
    await u.selectOptions(
      within(janela).getByLabelText('Responsável'),
      'Sem responsável (aluno adulto)',
    )
    await u.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(mocks.salvarAluno).toHaveBeenCalled())
    expect(mocks.salvarResponsavel).not.toHaveBeenCalled()
    expect(mocks.salvarAluno).toHaveBeenCalledWith(
      expect.objectContaining({ responsavel_id: null }),
    )
  })

  it('se gravar o aluno falhar, mostra o erro e não cria o responsável de novo', async () => {
    mocks.salvarAluno.mockRejectedValueOnce(new Error('Falhou ao gravar.'))
    const { u, janela } = await abrirJanela()
    await u.type(within(janela).getByLabelText('Nome do aluno *'), 'Davi Jr')
    await u.type(within(janela).getByLabelText('Valor da aula (R$) *'), '100')
    await u.type(within(janela).getByLabelText('Nome *'), 'Marina')
    await u.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(
      await within(janela).findByText('Falhou ao gravar.'),
    ).toBeInTheDocument()
    await u.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(mocks.salvarAluno).toHaveBeenCalledTimes(2))
    expect(mocks.salvarResponsavel).toHaveBeenCalledTimes(1)
    expect(mocks.salvarAluno).toHaveBeenLastCalledWith(
      expect.objectContaining({ responsavel_id: 'r-novo' }),
    )
  })
})
