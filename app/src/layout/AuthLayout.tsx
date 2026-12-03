import { useMemo, useState } from 'react'
import { Outlet, useMatches } from 'react-router'
import {
  AcessoContexto,
  type EstadoDoAcesso,
  type PendenteDeConfirmacao,
} from './acesso-contexto'
import estilos from './AuthLayout.module.css'
import { SemConexao } from './SemConexao'

/** Cartão central das telas de acesso. Cada página traz o próprio <h1>. */
export function AuthLayout() {
  const [pendente, definirPendente] = useState<PendenteDeConfirmacao | null>(
    null,
  )
  const estado = useMemo<EstadoDoAcesso>(
    () => ({ pendente, definirPendente }),
    [pendente],
  )
  // A rota pode pedir o cartão largo (Criar conta) com `handle: { largo: true }`.
  const largo = useMatches().some(
    (m) => (m.handle as { largo?: boolean } | undefined)?.largo,
  )

  return (
    <div className={estilos.raiz}>
      <main
        className={
          largo ? `${estilos.cartao} ${estilos.largo}` : estilos.cartao
        }
      >
        <SemConexao />
        <div className={estilos.logo}>Kanima</div>
        <AcessoContexto.Provider value={estado}>
          <Outlet />
        </AcessoContexto.Provider>
      </main>
    </div>
  )
}
