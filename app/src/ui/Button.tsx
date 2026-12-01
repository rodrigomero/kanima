import type { ButtonHTMLAttributes } from 'react'
import { cx } from './cx'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'danger'
  size?: 'sm'
  block?: boolean
}

export function Button({
  variant,
  size,
  block,
  type = 'button',
  className,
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
        className,
      )}
      {...resto}
    />
  )
}
