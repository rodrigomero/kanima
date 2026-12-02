import { Link, Outlet } from 'react-router'
import { useSessao } from '../auth/sessao-contexto'
import { NavItem } from '../ui'
import estilos from './AppLayout.module.css'

// Contador de pendências: fixo em 0 por enquanto (preenchido na Etapa 11).
const PENDENCIAS = 0

export function AppLayout() {
  const { professor, sair } = useSessao()
  return (
    <div className={estilos.raiz}>
      <aside className={estilos.menu}>
        <div className={estilos.marca}>Kanima</div>
        <nav aria-label="Principal" className={estilos.nav}>
          <NavItem to="/agenda">Agenda</NavItem>
          <NavItem to="/notificacoes" badge={PENDENCIAS}>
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
          <Outlet />
        </div>
      </main>
    </div>
  )
}
