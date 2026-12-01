import type { ReactNode } from 'react'
import { cx } from './cx'

export interface NoticeProps {
  tone?: 'info' | 'warn' | 'danger' | 'pending'
  action?: ReactNode
  children: ReactNode
}

export function Notice({ tone = 'info', action, children }: NoticeProps) {
  return (
    <div
      className={cx('kn-notice', `kn-notice--${tone}`)}
      role={tone === 'danger' ? 'alert' : undefined}
    >
      <div className="kn-notice__text">{children}</div>
      {action}
    </div>
  )
}
