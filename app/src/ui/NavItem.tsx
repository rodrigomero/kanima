import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { cx } from './cx'

export interface NavItemProps {
  to: string
  badge?: number | string
  end?: boolean
  children: ReactNode
}

/** Item do menu: link de rota. O NavLink marca aria-current="page" no ativo. */
export function NavItem({ to, badge, end, children }: NavItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => cx('kn-nav', isActive && 'kn-nav--active')}
    >
      {children}
      {badge ? <span className="kn-count">{badge}</span> : null}
    </NavLink>
  )
}
