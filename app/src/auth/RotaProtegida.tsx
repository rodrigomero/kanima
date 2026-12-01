import { Navigate, Outlet } from 'react-router'
import { Carregando } from './Carregando'
import { useSessao } from './sessao-contexto'

/** Só deixa passar com sessão; senão vai para /entrar. Espera a sessão inicial resolver. */
export function RotaProtegida() {
  const { sessao, carregando } = useSessao()
  if (carregando) return <Carregando />
  if (!sessao) return <Navigate to="/entrar" replace />
  return <Outlet />
}
