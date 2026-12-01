import { Link } from 'react-router'
import { Pagina } from './Pagina'

export function NaoEncontrada() {
  return (
    <div style={{ padding: 'var(--space-8)' }}>
      <Pagina titulo="Página não encontrada" />
      <p>
        <Link to="/agenda" style={{ color: 'var(--accent-ink)' }}>
          Voltar para a agenda
        </Link>
      </p>
    </div>
  )
}
