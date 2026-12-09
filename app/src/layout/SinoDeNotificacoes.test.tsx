import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter } from 'react-router'
import type { Notificacoes } from '../api/notificacoes'
import { SinoDeNotificacoes } from './SinoDeNotificacoes'

const mocks = vi.hoisted(() => ({
  dados: {} as Notificacoes,
  dispensar: vi.fn(),
}))

vi.mock('../api/notificacoes', () => ({
  useNotificacoes: () => mocks.dados,
}))
vi.mock('../telas/agenda/JanelasDeAula', () => ({
  JanelasDeAula: () => null,
}))
vi.mock('../telas/ficha/Modais', () => ({ PagamentoModal: () => null }))

function dados(extra: Partial<Notificacoes> = {}): Notificacoes {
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

const lia = { id: 'l', nome: 'Lia', saldo: -1, limite_alerta: 1 }
const ana = {
  id: 'a',
  nome: 'Ana',
  responsavel: null,
  temas_interesses: 'dinossauros',
}
const aniversario = { aluno: ana, data: '2026-12-01', dias: 0, idade: 9 }

function comPendencias() {
  return dados({
    total: 2,
    saldos: [{ aluno: lia, tom: 'danger' }] as Notificacoes['saldos'],
    aniversarios: [aniversario] as Notificacoes['aniversarios'],
  })
}

function montar() {
  render(
    <MemoryRouter>
      <SinoDeNotificacoes />
      <Link to="/alunos">Ir para Alunos</Link>
      <p>Fora do sino</p>
    </MemoryRouter>,
  )
}

const sino = () => screen.getByRole('button', { name: /^Notificações,/ })
const balao = () => screen.queryByRole('dialog', { name: 'Notificações' })

describe('Sino de notificações', () => {
  it.each([
    [0, 'Notificações, nenhuma pendência'],
    [1, 'Notificações, 1 pendência'],
    [5, 'Notificações, 5 pendências'],
  ])('com %i, o rótulo é "%s"', (total, rotulo) => {
    mocks.dados = dados({ total })
    montar()
    expect(screen.getByRole('button', { name: rotulo })).toBeInTheDocument()
  })

  it('abre e fecha pelo clique no sino, levando o foco ao balão', async () => {
    mocks.dados = comPendencias()
    montar()
    expect(balao()).not.toBeInTheDocument()
    await userEvent.click(sino())
    expect(balao()).toHaveFocus()
    expect(sino()).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(sino())
    expect(balao()).not.toBeInTheDocument()
  })

  it('Esc e o botão de fechar devolvem o foco ao sino', async () => {
    mocks.dados = comPendencias()
    montar()
    await userEvent.click(sino())
    await userEvent.keyboard('{Escape}')
    expect(balao()).not.toBeInTheDocument()
    expect(sino()).toHaveFocus()

    await userEvent.click(sino())
    await userEvent.click(
      screen.getByRole('button', { name: 'Fechar notificações' }),
    )
    expect(balao()).not.toBeInTheDocument()
    expect(sino()).toHaveFocus()
  })

  it('clique fora fecha', async () => {
    mocks.dados = comPendencias()
    montar()
    await userEvent.click(sino())
    await userEvent.click(screen.getByText('Fora do sino'))
    expect(balao()).not.toBeInTheDocument()
  })

  it('abre na primeira aba com itens e troca de aba', async () => {
    mocks.dados = comPendencias()
    montar()
    await userEvent.click(sino())
    expect(screen.getByRole('tab', { name: /Saldo/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByText('Saldo negativo')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Ver extrato' }),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('tab', { name: /Aniversários/ }))
    expect(screen.queryByText('Saldo negativo')).not.toBeInTheDocument()
    expect(screen.getByText('Ana faz 9 anos hoje')).toBeInTheDocument()
    // sem celular do responsável, não há "Parabenizar"
    expect(
      screen.queryByRole('button', { name: 'Parabenizar' }),
    ).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Dispensar' }))
    expect(mocks.dispensar).toHaveBeenCalledWith(aniversario)
  })

  it('sem pendências, mostra "Tudo em dia!"', async () => {
    mocks.dados = dados()
    montar()
    await userEvent.click(sino())
    expect(screen.getByText('Tudo em dia!')).toBeInTheDocument()
    expect(
      screen.getByText('Todas as aulas que já passaram estão registradas.'),
    ).toBeInTheDocument()
  })

  it('fecha ao mudar de rota', async () => {
    mocks.dados = comPendencias()
    montar()
    await userEvent.click(sino())
    // pelo teclado, para não contar como clique fora
    screen.getByRole('link', { name: 'Ir para Alunos' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(balao()).not.toBeInTheDocument()
  })
})
