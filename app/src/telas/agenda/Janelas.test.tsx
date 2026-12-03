import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { AlunoDaLista } from '../../api/alunos'
import type { AulaDaAgenda } from '../../api/aulas'
import { instanteSP } from '../../lib/datas'
import { ToastProvider } from '../../ui'
import { AlterarRegistroModal } from './AlterarRegistroModal'
import { FaltaModal } from './FaltaModal'
import { NovaAulaModal } from './NovaAulaModal'
import { RealizadaModal } from './RealizadaModal'

const mocks = vi.hoisted(() => ({
  registrar: vi.fn(),
  criar: vi.fn(),
  existentes: { data: [] as unknown[] },
}))

vi.mock('../../lib/supabase', () => ({ supabase: {} }))
vi.mock('../../api/aulas', () => ({
  useRegistrarAula: () => ({ mutateAsync: mocks.registrar, isPending: false }),
  useRemarcarAula: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useCriarAula: () => ({ mutateAsync: mocks.criar, isPending: false }),
  useAulasAgendadasDoAlunoNoDia: () => mocks.existentes,
}))

const ana = {
  id: 'a1',
  nome: 'Ana',
  ativo: true,
  saldo: 3,
  cobrar_falta: false,
} as AlunoDaLista
const bruno = {
  ...ana,
  id: 'a2',
  nome: 'Bruno',
  cobrar_falta: true,
} as AlunoDaLista

const aula: AulaDaAgenda = {
  id: 'x1',
  aluno_id: 'a1',
  data_hora: instanteSP('2026-12-01', '15:00').toISOString(),
  duracao_min: 60,
  creditos: 1,
  status: 'agendada',
  conteudo: null,
  motivo: null,
  cobrar_falta: null,
  horario_id: 'h1',
  ocorrencia_em: null,
  disciplina: null,
  remarcada_para_id: null,
  remarcada_para: null,
  criado_em: '2026-11-01T00:00:00Z',
  atualizado_em: null,
  professor_id: 'p1',
}

function ver(ui: React.ReactElement) {
  return render(<ToastProvider>{ui}</ToastProvider>)
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.existentes.data = []
  mocks.registrar.mockResolvedValue({ saldo: 2 })
  mocks.criar.mockResolvedValue({ saldo: 2 })
})

describe('janela Realizada', () => {
  it('só tem conteúdo e créditos, sem jogo nem observação', () => {
    ver(<RealizadaModal aula={aula} aluno={ana} onClose={vi.fn()} />)
    expect(
      screen.getByLabelText('Resumo do conteúdo (inclua o vocabulário)'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Créditos da aula')).toHaveValue('1')
    expect(screen.queryByText(/jogo ou atividade/i)).toBeNull()
    expect(screen.queryByText(/observação sobre o aluno/i)).toBeNull()
  })

  it('mostra a prévia do saldo e a atualiza com os créditos', async () => {
    ver(<RealizadaModal aula={aula} aluno={ana} onClose={vi.fn()} />)
    expect(
      screen.getByText(
        'Ao salvar, o sistema gera um lançamento de −1 crédito(s) para Ana. O saldo passa de 3 para 2.',
      ),
    ).toBeInTheDocument()
    const campo = screen.getByLabelText('Créditos da aula')
    await userEvent.clear(campo)
    await userEvent.type(campo, '0,5')
    expect(
      screen.getByText(/O saldo passa de 3 para 2,5\./),
    ).toBeInTheDocument()
  })

  it('envia a aula como realizada e mostra o saldo vindo do banco', async () => {
    const onClose = vi.fn()
    ver(<RealizadaModal aula={aula} aluno={ana} onClose={onClose} />)
    await userEvent.type(
      screen.getByLabelText('Resumo do conteúdo (inclua o vocabulário)'),
      '  Dinossauros  ',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Salvar aula' }))
    expect(mocks.registrar).toHaveBeenCalledWith({
      aulaId: 'x1',
      alunoId: 'a1',
      status: 'realizada',
      conteudo: 'Dinossauros',
      creditos: 1,
    })
    expect(
      await screen.findByText(
        'Aula salva. Lançamento de −1 crédito(s). Saldo de Ana: 2.',
      ),
    ).toBeInTheDocument()
    expect(onClose).toHaveBeenCalled()
  })

  it('recusa créditos inválidos', async () => {
    ver(<RealizadaModal aula={aula} aluno={ana} onClose={vi.fn()} />)
    const campo = screen.getByLabelText('Créditos da aula')
    await userEvent.clear(campo)
    await userEvent.type(campo, '0')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar aula' }))
    expect(
      screen.getByText('Informe os créditos da aula (maior que zero).'),
    ).toBeInTheDocument()
    expect(mocks.registrar).not.toHaveBeenCalled()
  })
})

describe('janela Falta', () => {
  it('marca o desconto conforme o padrão do aluno e grava "Motivo — detalhe"', async () => {
    ver(<FaltaModal aula={aula} aluno={bruno} onClose={vi.fn()} />)
    expect(
      screen.getByLabelText('Descontar o crédito desta aula'),
    ).toBeChecked()
    await userEvent.type(screen.getByLabelText('Detalhe (opcional)'), 'febre')
    await userEvent.click(
      screen.getByRole('button', { name: 'Confirmar falta' }),
    )
    expect(mocks.registrar).toHaveBeenCalledWith({
      aulaId: 'x1',
      alunoId: 'a2',
      status: 'falta_aluno',
      motivo: 'Doença — febre',
      cobrarFalta: true,
    })
  })

  it('aluno que não cobra falta começa desmarcado', () => {
    ver(<FaltaModal aula={aula} aluno={ana} onClose={vi.fn()} />)
    expect(
      screen.getByLabelText('Descontar o crédito desta aula'),
    ).not.toBeChecked()
  })
})

describe('Alterar registro', () => {
  it('avisa quando a aula tem mais de 60 dias', () => {
    const antiga = {
      ...aula,
      status: 'realizada' as const,
      data_hora: instanteSP('2020-01-10', '15:00').toISOString(),
    }
    ver(<AlterarRegistroModal aula={antiga} aluno={ana} onClose={vi.fn()} />)
    expect(
      screen.getByText(
        /Esta aula é de \d+ dias atrás\. Confirme se quer mesmo alterar o registro\./,
      ),
    ).toBeInTheDocument()
  })

  it('não avisa em aula recente', () => {
    const recente = { ...aula, status: 'realizada' as const }
    ver(<AlterarRegistroModal aula={recente} aluno={ana} onClose={vi.fn()} />)
    expect(screen.queryByText(/dias atrás/)).toBeNull()
  })
})

describe('Nova aula', () => {
  function abrir(dia = '2099-12-01') {
    const onRegistrarNessa = vi.fn()
    ver(
      <NovaAulaModal
        alunosAtivos={[ana, bruno]}
        diaInicial={dia}
        onClose={vi.fn()}
        onIrParaDia={vi.fn()}
        onRegistrarNessa={onRegistrarNessa}
      />,
    )
    return { onRegistrarNessa }
  }

  it('sem jogo nem observação; padrões 60 min e 1 crédito', () => {
    abrir()
    expect(screen.getByLabelText('Duração (min)')).toHaveValue('60')
    expect(screen.getByLabelText('Créditos')).toHaveValue('1')
    expect(screen.queryByText(/jogo ou atividade/i)).toBeNull()
    expect(screen.queryByText(/observação sobre o aluno/i)).toBeNull()
  })

  it('"já aconteceu" troca a data para ontem quando estava no futuro', async () => {
    abrir()
    await userEvent.click(
      screen.getByLabelText('Registrar aula que já aconteceu'),
    )
    const data = screen.getByLabelText('Data') as HTMLInputElement
    expect(data.value < '2099-12-01').toBe(true)
    expect(screen.getByLabelText('O que aconteceu?')).toBeInTheDocument()
  })

  it('avisa de aula agendada no mesmo dia e oferece registrar nela', async () => {
    mocks.existentes.data = [aula]
    const { onRegistrarNessa } = abrir('2026-12-01')
    expect(
      screen.getByText(/Ana já tem uma aula agendada em/),
    ).toBeInTheDocument()
    await userEvent.click(
      screen.getByRole('button', { name: 'Registrar nessa aula' }),
    )
    expect(onRegistrarNessa).toHaveBeenCalledWith(aula)
  })

  it('agenda uma aula avulsa pelo relógio de São Paulo', async () => {
    abrir()
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(mocks.criar).toHaveBeenCalledWith({
      alunoId: 'a1',
      dataHora: instanteSP('2099-12-01', '15:00'),
      duracaoMin: 60,
      creditos: 1,
      status: 'agendada',
      conteudo: undefined,
      motivo: undefined,
      cobrarFalta: undefined,
    })
  })
})
