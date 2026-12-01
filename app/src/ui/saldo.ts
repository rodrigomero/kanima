export type TomDeSaldo = 'ok' | 'warn' | 'danger'

/** Tom do saldo: negativo = danger, abaixo do limite = warn, senão ok. */
export function tomDoSaldo(valor: number, limite = 1): TomDeSaldo {
  return valor < 0 ? 'danger' : valor < limite ? 'warn' : 'ok'
}

export const palavraDoSaldo: Record<TomDeSaldo, string> = {
  ok: 'Saldo em dia',
  warn: 'Saldo baixo',
  danger: 'Saldo negativo',
}
