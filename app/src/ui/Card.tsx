import type { ReactNode } from 'react'
import { cx } from './cx'

export function Card({
  title,
  flush,
  children,
}: {
  title?: string
  flush?: boolean
  children: ReactNode
}) {
  return (
    <div className={cx('kn-card', flush && 'kn-card--flush')}>
      {title && <h2 className="kn-card__title">{title}</h2>}
      {children}
    </div>
  )
}
