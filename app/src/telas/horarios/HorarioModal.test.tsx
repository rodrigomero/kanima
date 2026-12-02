import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { AlunoDaLista } from '../../api/alunos'
import type { HorarioDaLista } from '../../api/horarios'
import { ToastProvider } from '../../ui'
import { HorarioModal } from './HorarioModal'

const mocks = vi.hoisted(() => ({ criar: vi.fn(), alterar: vi.fn() }))

vi.mock('../../lib/supabase', () => ({ supabase: {} }))
vi.mock('../../api/horarios', () => ({
  useCriarHorarios: () => ({ mutateAsync: mocks.criar }),
  useAlterarHorario: () => ({ mutateAsync: mocks.alterar }),
}))

const ana = { id: 'a1', nome: 'Ana', ativo: true } as AlunoDaLista
const pedroHorario: HorarioDaLista = {
  id: 'h1',
  aluno_id: 'a2',
  dia_semana: 3,
  hora_inicio: '16:00:00',
  duracao_min: 30,
  creditos: 0.5,
  vigente_de: '2025-01-01',
  vigente_ate: null,
  aluno: { id: 'a2', nome: 'Pedro', ativo: true },
}

function abrir(horario?: HorarioDaLista) {
  render(
    <ToastProvider>
      <HorarioModal
        horario={horario}
        alunosAtivos={[ana]}
        todosOsHorarios={[pedroHorario]}
        aulasFuturas={4}
        onClose={vi.fn()}
      />
    </ToastProvider>,
  )
}

beforeEach(() => vi.clearAllMocks())

describe('HorarioModal', () => {
  it('sugere os créditos pela duração até o usuário editar', async () => {
    abrir()
    const duracao = screen.getByLabelText('Duração (min)')
    const creditos = screen.getByLabelText('Créditos por aula')
    await userEvent.clear(duracao)
    await userEvent.type(duracao, '30')
    expect(creditos).toHaveValue('0,5')
    await userEvent.clear(creditos)
    await userEvent.type(creditos, '2')
    await userEvent.clear(duracao)
    await userEvent.type(duracao, '90')
    expect(creditos).toHaveValue('2')
  })

  it('avisa do conflito sem bloquear', async () => {
    abrir()
    await userEvent.click(screen.getByLabelText('Qua'))
    await userEvent.clear(screen.getByLabelText('Hora de início'))
    await userEvent.type(screen.getByLabelText('Hora de início'), '16:00')
    expect(
      screen.getByText('Qua 16:00: conflita com Pedro (16:00–16:30).'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeEnabled()
  })

  it('exige ao menos um dia e envia vários dias de uma vez', async () => {
    mocks.criar.mockResolvedValue([{}, {}])
    abrir()
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(
      await screen.findByText('Escolha pelo menos um dia da semana.'),
    ).toBeInTheDocument()
    expect(mocks.criar).not.toHaveBeenCalled()
    await userEvent.click(screen.getByLabelText('Qui'))
    await userEvent.click(screen.getByLabelText('Ter'))
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(mocks.criar).toHaveBeenCalledWith(
      expect.objectContaining({
        alunoId: 'a1',
        dias: [2, 4],
        horaInicio: '15:00',
      }),
    )
    expect(
      await screen.findByText(/2 horário\(s\) criado\(s\) para Ana/),
    ).toBeInTheDocument()
  })

  it('na edição, mostra o aviso de aulas futuras e não ignora o próprio horário no conflito', async () => {
    mocks.alterar.mockResolvedValue(3)
    abrir(pedroHorario)
    expect(
      screen.getByText(
        /4 aula\(s\) futura\(s\) agendada\(s\) serão ajustadas\./,
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText(/conflita com/)).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(mocks.alterar).toHaveBeenCalledWith({
      horarioId: 'h1',
      dia: 3,
      horaInicio: '16:00',
      duracaoMin: 30,
      creditos: 0.5,
    })
    expect(
      await screen.findByText(
        'Horário atualizado. 3 aula(s) futura(s) ajustada(s).',
      ),
    ).toBeInTheDocument()
  })
})
