import type { ReactNode } from 'react'
import {
  Hourglass,
  InfoCircle,
  WarningCircle,
  WarningTriangle,
} from 'iconoir-react'
import { cx } from './cx'

const ICONES = {
  info: InfoCircle,
  warn: WarningTriangle,
  danger: WarningCircle,
  pending: Hourglass,
}

export interface NoticeProps {
  tone?: 'info' | 'warn' | 'danger' | 'pending'
  action?: ReactNode
  children: ReactNode
}

export function Notice({ tone = 'info', action, children }: NoticeProps) {
  const Icone = ICONES[tone]
  return (
    <div
      className={cx('kn-notice', `kn-notice--${tone}`)}
      role={tone === 'danger' ? 'alert' : undefined}
    >
      <Icone className="kn-notice__icone" aria-hidden />
      <div className="kn-notice__text">{children}</div>
      {action}
    </div>
  )
}
