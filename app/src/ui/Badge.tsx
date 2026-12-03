import type { ReactNode } from 'react'
import { formatarCreditos } from '../lib/numeros'
import { cx } from './cx'
import { palavraDoSaldo, tomDoSaldo } from './saldo'

export type TomDoBadge = 'ok' | 'warn' | 'danger' | 'info' | 'plum' | 'neutral'

export function Badge({
  tone = 'neutral',
  outline,
  icon,
  children,
}: {
  tone?: TomDoBadge
  /** Fundo branco com borda na cor do tom (para selos sobre fundos coloridos). */
  outline?: boolean
  icon?: ReactNode
  children: ReactNode
}) {
  return (
    <span
      className={cx(
        'kn-badge',
        `kn-badge--${tone}`,
        outline && 'kn-badge--contorno',
      )}
    >
      {icon}
      {children}
    </span>
  )
}

/** Recebe o saldo e o limite já calculados pelo banco (view saldo_aluno). */
export function SaldoBadge({
  value,
  limit = 1,
}: {
  value: number
  limit?: number
}) {
  const tom = tomDoSaldo(value, limit)
  return (
    <span
      className={cx('kn-sbadge', `kn-badge--${tom}`)}
      title={palavraDoSaldo[tom]}
      aria-label={`${palavraDoSaldo[tom]}: ${formatarCreditos(value)} crédito(s)`}
    >
      {formatarCreditos(value)}
    </span>
  )
}
