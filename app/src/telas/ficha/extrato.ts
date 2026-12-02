import type { Database } from '../../types/database'

export type TipoDeLancamento = Database['public']['Enums']['tipo_lancamento']
export type FiltroDoExtrato = 'tudo' | 'aulas' | 'pagamentos' | 'estornos'

export const FILTROS_DO_EXTRATO: { valor: FiltroDoExtrato; rotulo: string }[] =
  [
    { valor: 'tudo', rotulo: 'Tudo' },
    { valor: 'aulas', rotulo: 'Aulas' },
    { valor: 'pagamentos', rotulo: 'Pagamentos' },
    { valor: 'estornos', rotulo: 'Estornos e ajustes' },
  ]

/** Tipos de lançamento de cada filtro; `null` = todos. */
export function tiposDoFiltro(
  filtro: FiltroDoExtrato,
): TipoDeLancamento[] | null {
  switch (filtro) {
    case 'aulas':
      return ['aula']
    case 'pagamentos':
      return ['pagamento']
    case 'estornos':
      return ['estorno', 'ajuste']
    default:
      return null
  }
}

/** Mantém só os lançamentos do filtro (a consulta já filtra no banco; serve de apoio e de teste). */
export function filtrarExtrato<T extends { tipo: TipoDeLancamento }>(
  linhas: T[],
  filtro: FiltroDoExtrato,
): T[] {
  const tipos = tiposDoFiltro(filtro)
  return tipos ? linhas.filter((l) => tipos.includes(l.tipo)) : linhas
}

/**
 * "Estornar" só em pagamento e ajuste que ainda não foram estornados.
 * Lançamento de aula se corrige pela própria aula; estorno não se estorna.
 */
export function podeEstornar(l: {
  tipo: TipoDeLancamento
  estornado: boolean | null
}): boolean {
  return (l.tipo === 'pagamento' || l.tipo === 'ajuste') && !l.estornado
}

export const ROTULO_DO_TIPO: Record<TipoDeLancamento, string> = {
  pagamento: 'Pagamento',
  aula: 'Aula',
  estorno: 'Estorno',
  ajuste: 'Ajuste',
}

export const TOM_DO_TIPO = {
  pagamento: 'ok',
  aula: 'info',
  estorno: 'warn',
  ajuste: 'plum',
} as const satisfies Record<TipoDeLancamento, string>
