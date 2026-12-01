import type { ReactNode } from 'react'
import { Badge } from './Badge'
import { cx } from './cx'

export interface ActionRowProps {
  tone?: 'pending' | 'danger' | 'info'
  badge?: string
  title: string
  meta?: string
  children?: ReactNode
}

export function ActionRow({
  tone = 'pending',
  badge,
  title,
  meta,
  children,
}: ActionRowProps) {
  const tomDoBadge =
    tone === 'danger' ? 'danger' : tone === 'info' ? 'info' : 'warn'
  return (
    <div className={cx('kn-action', `kn-action--${tone}`)}>
      <div className="kn-action__main">
        {badge && <Badge tone={tomDoBadge}>{badge}</Badge>}
        <div className="kn-action__title">{title}</div>
        {meta && <div className="kn-action__meta">{meta}</div>}
      </div>
      <div className="kn-action__acts">{children}</div>
    </div>
  )
}
