import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cx } from './cx'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'danger'
  size?: 'sm'
  block?: boolean
  /** Ícone decorativo antes do texto (Iconoir). */
  icon?: ReactNode
}

export function Button({
  variant,
  size,
  block,
  type = 'button',
  className,
  icon,
  children,
  ...resto
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'kn-btn',
        variant && `kn-btn--${variant}`,
        size === 'sm' && 'kn-btn--sm',
        block && 'kn-btn--block',
        icon != null && 'kn-btn--icone',
        className,
      )}
      {...resto}
    >
      {icon}
      {children}
    </button>
  )
}
