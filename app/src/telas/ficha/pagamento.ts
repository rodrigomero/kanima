import {
  emCentesimos,
  formatarCreditos,
  formatarReais,
  multiplicar,
  somarCreditos,
  subtrairCreditos,
} from '../../lib/numeros'

/**
 * Créditos sugeridos para um pagamento: valor pago ÷ valor da aula, arredondado
 * para o 0,5 mais próximo (meio a meio sobe). R$ 280 a R$ 100 → 3.
 */
export function sugerirCreditos(valorPago: number, valorAula: number): number {
  const aula = emCentesimos(valorAula)
  if (valorPago <= 0 || aula <= 0) return 0
  return Math.round((emCentesimos(valorPago) * 2) / aula) / 2
}

export interface AvisoDePagamento {
  /** Créditos × valor da aula. */
  esperado: number
  /** Valor pago − esperado (negativo = desconto). */
  diferenca: number
  saldoDepois: number
}

/** Pré-visualização do formulário. O saldo atual vem do banco. */
export function calcularAviso(p: {
  valorPago: number
  creditos: number
  valorAula: number
  saldoAtual: number
}): AvisoDePagamento {
  const esperado = multiplicar(p.creditos, p.valorAula)
  return {
    esperado,
    diferenca: subtrairCreditos(p.valorPago, esperado),
    saldoDepois: somarCreditos(p.saldoAtual, p.creditos),
  }
}

/** Texto do aviso ao vivo da janela "Registrar pagamento". */
export function textoDoAviso(
  p: { creditos: number; valorAula: number; saldoAtual: number; nome: string },
  aviso: AvisoDePagamento,
): string {
  const { diferenca } = aviso
  const dif =
    diferenca === 0
      ? 'Diferença: R$ 0,00.'
      : `Diferença: ${diferenca > 0 ? '+' : ''}${formatarReais(diferenca)} (${
          diferenca < 0 ? 'desconto concedido' : 'acima do nominal'
        }).`
  return (
    `Esperado pelo valor nominal: ${formatarReais(aviso.esperado)} ` +
    `(${formatarCreditos(p.creditos)} × ${formatarReais(p.valorAula)}). ${dif} ` +
    `O saldo de ${p.nome} passa de ${formatarCreditos(p.saldoAtual)} para ${formatarCreditos(aviso.saldoDepois)}.`
  )
}

/** "+1" ou "−0,5": créditos com o sinal sempre à vista. */
export function textoDosCreditos(creditos: number): string {
  return `${creditos > 0 ? '+' : ''}${formatarCreditos(creditos)}`
}
