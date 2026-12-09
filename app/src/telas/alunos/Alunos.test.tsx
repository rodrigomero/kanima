import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { SessaoContexto, type EstadoDaSessao } from '../../auth/sessao-contexto'
import { rotas } from '../../rotas'
import { ToastProvider } from '../../ui'
import type { AlunoDaLista } from '../../api/alunos'
import { hojeSP, instanteSP } from '../../lib/datas'

const mocks = vi.hoisted(() => ({
  alunos: {
    data: [] as unknown[],
    isPending: false,
    isError: false,
    isSuccess: true,
  },
  proximas: new Map<string, { data_hora: string; duracao_min: number }>(),
  salvarResponsavel: vi.fn(),
  salvarAluno: vi.fn(),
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
vi.mock('../../lib/supabase', () => ({ supabase: {} }))
vi.mock('../../api/aulas', () => ({
  useProximasAulas: () => ({ data: mocks.proximas }),
}))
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
  mocks.proximas = new Map()
  mocks.alunos = {
    isPending: false,
    isError: false,
    isSuccess: true,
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

const linhaDe = async (nome: string) =>
  (await screen.findByRole('link', { name: nome })).closest('[role="row"]')!

describe('lista de alunos', () => {
  it('mostra os alunos ativos com os dados da linha', async () => {
    abrir()
    const linha = await linhaDe('Ana')
    expect(linha).toHaveTextContent('Colégio Aurora · 3º ano · Ter 15:00')
    expect(linha).toHaveTextContent('R$ 100,00')
    expect(linha).toHaveTextContent('Marina Souza')
    expect(
      within(linha as HTMLElement).getByRole('link', {
        name: /WhatsApp de Marina Souza/,
      }),
    ).toHaveAttribute('href', 'https://wa.me/5511912345678')
    expect(linha).toHaveTextContent('3créditos')
    expect(linha).toHaveTextContent('em dia')
    expect(linha).toHaveTextContent('Sem aula marcada')
    expect(screen.getByRole('link', { name: 'Bruno' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Lia' })).not.toBeInTheDocument()
  })

  it('quem está abaixo do limite vem primeiro, com aviso e botão de pagamento', async () => {
    abrir()
    await linhaDe('Ana')
    const nomes = screen
      .getAllByRole('row')
      .slice(1)
      .map((r) => within(r).queryAllByRole('link')[0]?.textContent)
    expect(nomes.slice(0, 2)).toEqual(['Bruno', 'Ana'])
    const aviso = screen.getByRole('status')
    expect(aviso).toHaveTextContent(
      'Bruno está com 0,5 crédito, abaixo do limite de alerta.',
    )
    expect(
      within(aviso).getByRole('button', { name: 'Registrar pagamento' }),
    ).toBeInTheDocument()
    expect(await linhaDe('Bruno')).toHaveTextContent('abaixo do limite')
  })

  it('mostra a próxima aula como "Hoje"', async () => {
    mocks.proximas = new Map([
      [
        'a1',
        {
          data_hora: instanteSP(hojeSP(), '12:00').toISOString(),
          duracao_min: 60,
        },
      ],
    ])
    abrir()
    expect(await linhaDe('Ana')).toHaveTextContent('Hoje 12:00 · 60 min')
  })

  it('mostra o estado vazio', async () => {
    mocks.alunos.data = []
    abrir()
    expect(
      await screen.findByText(/Você ainda não tem alunos/),
    ).toBeInTheDocument()
  })

  it('busca e filtra por saldo para cobrar e inativos', async () => {
    abrir()
    const u = userEvent.setup()
    await linhaDe('Ana')
    await u.type(screen.getByLabelText('Buscar aluno ou responsável'), 'marina')
    expect(screen.getByRole('link', { name: 'Ana' })).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: 'Bruno' }),
    ).not.toBeInTheDocument()

    await u.clear(screen.getByLabelText('Buscar aluno ou responsável'))
    await u.click(screen.getByRole('button', { name: /Saldo para cobrar/ }))
    expect(screen.queryByRole('link', { name: 'Ana' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Bruno' })).toBeInTheDocument()

    await u.click(screen.getByRole('button', { name: /Inativos/ }))
    expect(screen.getByRole('link', { name: 'Lia' })).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: 'Bruno' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('inativo')).toBeInTheDocument()
  })

  it('clicar na linha abre a ficha', async () => {
    const r = abrir()
    await userEvent.click(
      within((await linhaDe('Ana')) as HTMLElement).getByText(/Colégio Aurora/),
    )
    await waitFor(() => expect(r.state.location.pathname).toBe('/alunos/a1'))
  })

  it('o menu ⋯ abre a edição sem sair da lista', async () => {
    const r = abrir()
    const u = userEvent.setup()
    await linhaDe('Ana')
    await u.click(screen.getByRole('button', { name: 'Mais ações para Ana' }))
    const menu = screen.getByRole('menu')
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((i) => i.textContent),
    ).toEqual(['Ver extrato', 'Editar dados', 'Desativar aluno'])
    await u.click(within(menu).getByRole('menuitem', { name: 'Editar dados' }))
    expect(await screen.findByRole('dialog')).toHaveTextContent('Editar aluno')
    expect(r.state.location.pathname).toBe('/alunos')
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
