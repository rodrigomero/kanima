import {
  Calendar,
  Clock,
  GraphUp,
  Group,
  ProfileCircle,
  Wallet,
} from 'iconoir-react'
import { Link, Outlet } from 'react-router'
import { useSessao } from '../auth/sessao-contexto'
import { NavItem } from '../ui'
import estilos from './AppLayout.module.css'
import { SemConexao } from './SemConexao'
import { SinoDeNotificacoes } from './SinoDeNotificacoes'

export function AppLayout() {
  const { professor, sair } = useSessao()
  return (
    <div className={estilos.raiz}>
      <aside className={estilos.menu}>
        <div className={estilos.marca}>Kanima</div>
        <nav aria-label="Principal" className={estilos.nav}>
          <NavItem to="/agenda" icon={<Calendar />}>
            Agenda
          </NavItem>
          <NavItem to="/alunos" icon={<Group />}>
            Alunos
          </NavItem>
          <NavItem to="/pagamentos" icon={<Wallet />}>
            Pagamentos
          </NavItem>
          <NavItem to="/relatorios" icon={<GraphUp />}>
            Relatórios
          </NavItem>
          <NavItem to="/horarios" icon={<Clock />}>
            Horários fixos
          </NavItem>
        </nav>
        <div className={estilos.rodape}>
          <div className={estilos.nome}>{professor?.nome}</div>
          {professor && (
            <div className={estilos.usuario}>@{professor.usuario}</div>
          )}
          <Link className={estilos.perfil} to="/perfil">
            <ProfileCircle />
            Meu perfil
          </Link>
          <button
            type="button"
            className={estilos.sair}
            onClick={() => void sair()}
          >
            Sair
          </button>
        </div>
      </aside>
      <main className={estilos.conteudo}>
        <div className={estilos.miolo}>
          <div className={estilos.faixaDoSino}>
            <SinoDeNotificacoes />
          </div>
          <SemConexao />
          <Outlet />
        </div>
      </main>
    </div>
  )
}
