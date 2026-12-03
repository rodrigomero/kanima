// Diferença entre o valor recebido e o esperado pelo nominal. Só exibição:
// as contas de dinheiro usam os auxiliares em centésimos de numeros.ts.
import { formatarReais, subtrairCreditos } from './numeros'

export type SentidoDaDiferenca = 'abaixo' | 'acima' | 'igual'

export interface DiferencaTextual {
  sentido: SentidoDaDiferenca
  /** "−R$ 20,00", "+R$ 20,00" ou "R$ 0,00". */
  valor: string
  /** "abaixo do nominal", "acima do nominal" ou "igual ao nominal". */
  palavra: string
}

/** Valor pago menos valor esperado, em centésimos. */
export function diferencaEntre(pago: number, esperado: number): number {
  return subtrairCreditos(pago, esperado)
}

/** Estado nunca só por cor: o sinal e a palavra sempre acompanham o valor. */
export function descreverDiferenca(diferenca: number): DiferencaTextual {
  if (Math.round(diferenca * 100) === 0) {
    return {
      sentido: 'igual',
      valor: formatarReais(0),
      palavra: 'igual ao nominal',
    }
  }
  if (diferenca < 0) {
    return {
      sentido: 'abaixo',
      valor: formatarReais(diferenca),
      palavra: 'abaixo do nominal',
    }
  }
  return {
    sentido: 'acima',
    valor: `+${formatarReais(diferenca)}`,
    palavra: 'acima do nominal',
  }
}
