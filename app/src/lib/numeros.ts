// Auxiliares numéricos só para EXIBIÇÃO. Créditos e dinheiro trabalham em
// centésimos inteiros para nunca acumular erro de ponto flutuante.
// O saldo de verdade vem sempre do banco (view saldo_aluno).

const MENOS = '−' // sinal de menos tipográfico

const fmtCreditos = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

const fmtReais = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

/** Valor em centésimos inteiros (arredondado). */
export function emCentesimos(valor: number): number {
  return Math.round(valor * 100)
}

function comSinal(texto: string): string {
  return texto.replace('-', MENOS).replace(/ /g, ' ')
}

/** formatarCreditos(1.5) → "1,5"; negativos usam o sinal "−". */
export function formatarCreditos(valor: number): string {
  const arredondado = emCentesimos(valor) / 100
  return comSinal(fmtCreditos.format(arredondado === 0 ? 0 : arredondado))
}

/** formatarReais(1080) → "R$ 1.080,00". */
export function formatarReais(valor: number): string {
  const arredondado = emCentesimos(valor) / 100
  return comSinal(fmtReais.format(arredondado === 0 ? 0 : arredondado))
}

/**
 * Lê o que o usuário digitou ("0,5", "0.5", "-1,25"). Devolve null se o texto
 * não for um número simples. Não aceita separador de milhar (ambíguo).
 */
export function lerDecimal(texto: string): number | null {
  const limpo = texto.trim().replace(MENOS, '-')
  if (!/^[+-]?\d+([.,]\d+)?$/.test(limpo)) return null
  const numero = Number(limpo.replace(',', '.'))
  return Number.isFinite(numero) ? numero : null
}

/** Soma em centésimos inteiros: somarCreditos(0.1, 0.2) → 0.3. */
export function somarCreditos(...valores: number[]): number {
  const total = valores.reduce((acc, v) => acc + emCentesimos(v), 0)
  return total / 100
}

/** Subtrai em centésimos inteiros: subtrairCreditos(3, 1) → 2. */
export function subtrairCreditos(a: number, b: number): number {
  return (emCentesimos(a) - emCentesimos(b)) / 100
}

/** Multiplica em centésimos inteiros: multiplicar(3, 100) → 300; multiplicar(1.5, 92.5) → 138.75. */
export function multiplicar(a: number, b: number): number {
  return Math.round((emCentesimos(a) * emCentesimos(b)) / 100) / 100
}

/** Soma de valores em reais, em centésimos inteiros (mesmo cálculo dos créditos). */
export const somarReais = somarCreditos
