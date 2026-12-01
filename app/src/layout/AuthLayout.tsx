import { Outlet } from 'react-router'
import estilos from './AuthLayout.module.css'

/** Cartão central das telas de acesso. Cada página traz o próprio <h1>. */
export function AuthLayout() {
  return (
    <div className={estilos.raiz}>
      <main className={estilos.cartao}>
        <div className={estilos.logo}>Kanima</div>
        <Outlet />
      </main>
    </div>
  )
}
