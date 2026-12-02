import { render, screen } from '@testing-library/react'
import type { AlunoDaLista } from '../../api/alunos'
import { ToastProvider } from '../../ui'
import { AlunoModal } from './AlunoModal'

const mocks = vi.hoisted(() => ({
  responsaveis: { isPending: true, data: undefined as unknown[] | undefined },
}))

vi.mock('../../lib/supabase', () => ({ supabase: {} }))
vi.mock('../../api/alunos', () => ({
  useResponsaveis: () => mocks.responsaveis,
  useSalvarResponsavel: () => ({ mutateAsync: vi.fn() }),
  useSalvarAluno: () => ({ mutateAsync: vi.fn() }),
}))

const aluno = {
  id: 'a1',
  professor_id: 'p',
  responsavel_id: 'r1',
  nome: 'Ana',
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
  responsavel: { id: 'r1', nome: 'Marina Souza', celular: null },
  horarios: [],
  saldo: 3,
} satisfies AlunoDaLista

function abrir() {
  return (
    <ToastProvider>
      <AlunoModal aluno={aluno} onClose={() => {}} />
    </ToastProvider>
  )
}

describe('AlunoModal (edição)', () => {
  it('mostra "Carregando…" até os responsáveis chegarem e só então monta o formulário', () => {
    mocks.responsaveis = { isPending: true, data: undefined }
    const { rerender } = render(abrir())
    expect(screen.getByText('Carregando…')).toBeInTheDocument()
    expect(screen.queryByLabelText('Responsável')).not.toBeInTheDocument()

    mocks.responsaveis = {
      isPending: false,
      data: [{ id: 'r1', nome: 'Marina Souza', celular: null, email: null }],
    }
    rerender(abrir())
    expect(screen.queryByText('Carregando…')).not.toBeInTheDocument()
    // a caixa já abre no responsável do aluno, não em "Novo responsável"
    expect(screen.getByLabelText('Responsável')).toHaveValue('r1')
    expect(screen.queryByLabelText('Nome *')).not.toBeInTheDocument()
  })
})
