import type { ReactNode } from 'react'
import { formatarCreditos } from '../lib/numeros'
import { tomDoSaldo } from './saldo'
import { cx } from './cx'

/** Recebe o saldo e o limite já calculados pelo banco (view saldo_aluno). */
export function SaldoBox({
  value,
  limit = 1,
  children,
}: {
  value: number
  limit?: number
  children?: ReactNode
}) {
  const tom = tomDoSaldo(value, limit)
  const situacao =
    tom === 'danger'
      ? ' · devendo aulas'
      : tom === 'warn'
        ? ' · abaixo do limite'
        : ''
  return (
    <div className={cx('kn-saldo', `kn-saldo--${tom}`)}>
      <small>Saldo</small>
      <div className="kn-saldo__n">{formatarCreditos(value)}</div>
      <small>{`crédito(s)${situacao}`}</small>
      {children}
    </div>
  )
}
