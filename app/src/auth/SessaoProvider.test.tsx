import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { Session } from '@supabase/supabase-js'
import { act, render } from '@testing-library/react'
import { SessaoProvider } from './SessaoProvider'

type Ouvinte = (evento: string, sessao: Session | null) => void
let ouvinte: Ouvinte = () => {}

vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      onAuthStateChange: (fn: Ouvinte) => {
        ouvinte = fn
        return { data: { subscription: { unsubscribe: () => {} } } }
      },
      signOut: async () => {},
    },
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: null }) }),
      }),
    }),
  },
}))

const sessaoDe = (id: string) => ({ user: { id } }) as Session

function montar() {
  const cliente = new QueryClient()
  render(
    <QueryClientProvider client={cliente}>
      <SessaoProvider>
        <div />
      </SessaoProvider>
    </QueryClientProvider>,
  )
  return cliente
}

describe('SessaoProvider e o cache das consultas', () => {
  it('apaga o cache ao sair e ao entrar com outra conta', () => {
    const cliente = montar()
    act(() => ouvinte('INITIAL_SESSION', sessaoDe('a')))
    cliente.setQueryData(['alunos'], ['aluno da conta A'])

    act(() => ouvinte('SIGNED_OUT', null))
    expect(cliente.getQueryData(['alunos'])).toBeUndefined()

    cliente.setQueryData(['alunos'], ['sobra da tela de login'])
    act(() => ouvinte('SIGNED_IN', sessaoDe('b')))
    expect(cliente.getQueryData(['alunos'])).toBeUndefined()
  })

  it('mantém o cache quando a sessão só é renovada para a mesma conta', () => {
    const cliente = montar()
    act(() => ouvinte('INITIAL_SESSION', sessaoDe('a')))
    cliente.setQueryData(['alunos'], ['aluno da conta A'])

    act(() => ouvinte('TOKEN_REFRESHED', sessaoDe('a')))
    expect(cliente.getQueryData(['alunos'])).toEqual(['aluno da conta A'])
  })
})
