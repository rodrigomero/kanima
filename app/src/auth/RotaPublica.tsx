import { Navigate, Outlet } from 'react-router'
import { Carregando } from './Carregando'
import { useSessao } from './sessao-contexto'

/** Telas de acesso: quem já tem sessão vai direto para a agenda. */
export function RotaPublica() {
  const { sessao, carregando } = useSessao()
  if (carregando) return <Carregando />
  if (sessao) return <Navigate to="/agenda" replace />
  return <Outlet />
}
