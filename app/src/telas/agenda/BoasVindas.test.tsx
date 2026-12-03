import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import type { Guia } from '../../api/guia'
import type { AlunoDaLista } from '../../api/alunos'
import { BoasVindas } from './BoasVindas'

function guia(extra: Partial<Guia> = {}): Guia {
  return {
    visivel: true,
    progresso: {
      temAluno: false,
      temHorario: false,
      temPagamento: false,
      visitouPerfil: false,
    },
    primeiroAluno: null,
    dispensar: vi.fn(),
    ...extra,
  }
}

function montar(g: Guia, pagar = vi.fn()) {
  render(
    <MemoryRouter>
      <BoasVindas guia={g} nome="Maria Souza" onRegistrarPagamento={pagar} />
    </MemoryRouter>,
  )
}

describe('BoasVindas', () => {
  it('conta nova: saudação, 0% e passos que dependem de aluno desligados', () => {
    montar(guia())
    expect(
      screen.getByRole('heading', { name: 'Bem-vindo(a), Maria!' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '0',
    )
    expect(
      screen.getByRole('button', { name: 'Cadastrar aluno' }),
    ).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Criar horário' })).toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'Registrar pagamento' }),
    ).toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'Dispensar este guia' }),
    ).toBeInTheDocument()
  })

  it('avança com os passos feitos e abre o pagamento do primeiro aluno', async () => {
    const aluno = { id: 'a1', nome: 'Ana' } as AlunoDaLista
    const pagar = vi.fn()
    montar(
      guia({
        progresso: {
          temAluno: true,
          temHorario: true,
          temPagamento: false,
          visitouPerfil: false,
        },
        primeiroAluno: aluno,
      }),
      pagar,
    )
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '50',
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Registrar pagamento' }),
    )
    expect(pagar).toHaveBeenCalledWith(aluno)
  })

  it('com tudo feito mostra "Tudo pronto!" e o botão Fechar dispensa', async () => {
    const g = guia({
      progresso: {
        temAluno: true,
        temHorario: true,
        temPagamento: true,
        visitouPerfil: true,
      },
    })
    montar(g)
    expect(
      screen.getByRole('heading', { name: 'Tudo pronto!' }),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(g.dispensar).toHaveBeenCalled()
  })
})
