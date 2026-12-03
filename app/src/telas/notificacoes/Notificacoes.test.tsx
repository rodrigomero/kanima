import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import type { Notificacoes as Dados } from '../../api/notificacoes'
import { Notificacoes } from './Notificacoes'

const mocks = vi.hoisted(() => ({ dados: {} as Dados, dispensar: vi.fn() }))

vi.mock('../../api/notificacoes', () => ({
  useNotificacoes: () => mocks.dados,
}))
vi.mock('../agenda/JanelasDeAula', () => ({ JanelasDeAula: () => null }))
vi.mock('../ficha/Modais', () => ({ PagamentoModal: () => null }))

function dados(extra: Partial<Dados> = {}): Dados {
  return {
    semRegistro: [],
    saldos: [],
    aniversarios: [],
    alunos: [],
    carregando: false,
    erro: false,
    consultas: [],
    total: 0,
    dispensarAniversario: mocks.dispensar,
    ...extra,
  }
}

function montar() {
  render(
    <MemoryRouter>
      <Notificacoes />
    </MemoryRouter>,
  )
}

describe('Notificações', () => {
  it('grupos vazios mostram a mensagem de cada um', () => {
    mocks.dados = dados()
    montar()
    expect(
      screen.getByText('Nenhuma aula aguardando registro.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Todos os alunos com saldo em dia.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Nenhum aniversário nos próximos 7 dias.'),
    ).toBeInTheDocument()
  })

  it('mostra saldo negativo e baixo com contagem, e as ações do desenho', async () => {
    const lia = { id: 'l', nome: 'Lia', saldo: -1, limite_alerta: 1 }
    const bruno = { id: 'b', nome: 'Bruno', saldo: 0.5, limite_alerta: 1 }
    mocks.dados = dados({
      saldos: [
        { aluno: lia, tom: 'danger' },
        { aluno: bruno, tom: 'pending' },
      ] as Dados['saldos'],
    })
    montar()
    const grupo = screen.getByRole('region', { name: 'Saldo para cobrar' })
    expect(within(grupo).getByText('2')).toBeInTheDocument()
    expect(within(grupo).getByText('Saldo negativo')).toBeInTheDocument()
    expect(within(grupo).getByText(/está devendo aulas/)).toBeInTheDocument()
    expect(
      within(grupo).getByText(/abaixo do limite de alerta \(1\)/),
    ).toBeInTheDocument()
    expect(
      within(grupo).getAllByRole('button', { name: 'Ver extrato' }),
    ).toHaveLength(2)
  })

  it('Dispensar chama a dispensa do aniversário', async () => {
    const ana = {
      id: 'a',
      nome: 'Ana',
      responsavel: null,
      temas_interesses: 'dinossauros',
    }
    const item = { aluno: ana, data: '2026-12-01', dias: 0, idade: 9 }
    mocks.dados = dados({ aniversarios: [item] as Dados['aniversarios'] })
    montar()
    expect(screen.getByText('Ana faz 9 anos hoje')).toBeInTheDocument()
    expect(screen.getByText('Hoje')).toBeInTheDocument()
    // sem celular do responsável, não há "Parabenizar"
    expect(
      screen.queryByRole('button', { name: 'Parabenizar' }),
    ).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Dispensar' }))
    expect(mocks.dispensar).toHaveBeenCalledWith(item)
  })
})
