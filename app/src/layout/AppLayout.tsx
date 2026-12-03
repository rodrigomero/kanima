import { Link, Outlet } from 'react-router'
import { useNotificacoes } from '../api/notificacoes'
import { useSessao } from '../auth/sessao-contexto'
import { NavItem } from '../ui'
import estilos from './AppLayout.module.css'
import { SemConexao } from './SemConexao'

export function AppLayout() {
  const { professor, sair } = useSessao()
  const pendencias = useNotificacoes().total
  return (
    <div className={estilos.raiz}>
      <aside className={estilos.menu}>
        <div className={estilos.marca}>Kanima</div>
        <nav aria-label="Principal" className={estilos.nav}>
          <NavItem to="/agenda">Agenda</NavItem>
          <NavItem to="/notificacoes" badge={pendencias}>
            Notificações
          </NavItem>
          <NavItem to="/alunos">Alunos</NavItem>
          <NavItem to="/pagamentos">Pagamentos</NavItem>
          <NavItem to="/relatorios">Relatórios</NavItem>
          <NavItem to="/horarios">Horários fixos</NavItem>
        </nav>
        <div className={estilos.rodape}>
          <div className={estilos.nome}>{professor?.nome}</div>
          {professor && (
            <div className={estilos.usuario}>@{professor.usuario}</div>
          )}
          <Link className={estilos.perfil} to="/perfil">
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
          <SemConexao />
          <Outlet />
        </div>
      </main>
    </div>
  )
}
