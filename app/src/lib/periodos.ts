// Períodos dos relatórios. Tudo em datas de calendário "AAAA-MM-DD" (São Paulo).
import { limitesDoMes, nomeDoMes } from './datas'

export type AtalhoDePeriodo = 'este-mes' | 'mes-passado' | 'ultimos-3-meses'

export interface Periodo {
  inicio: string
  fim: string
}

export const ATALHOS_DE_PERIODO: { valor: AtalhoDePeriodo; rotulo: string }[] =
  [
    { valor: 'este-mes', rotulo: 'Este mês' },
    { valor: 'mes-passado', rotulo: 'Mês passado' },
    { valor: 'ultimos-3-meses', rotulo: 'Últimos 3 meses' },
  ]

/** Primeiro dia do mês, `meses` meses depois (ou antes, se negativo) da data. */
export function deslocarMes(data: string, meses: number): string {
  const [a = 0, m = 1] = data.split('-').map(Number)
  const indice = a * 12 + (m - 1) + meses
  const ano = Math.floor(indice / 12)
  const mes = (indice % 12) + 1
  return `${ano}-${String(mes).padStart(2, '0')}-01`
}

/** "Dezembro de 2026". */
export function rotuloDoMes(data: string): string {
  return `${nomeDoMes(data)} de ${data.slice(0, 4)}`
}

/**
 * Período de cada atalho. "Últimos 3 meses" = o mês atual e os dois anteriores,
 * do dia 1 do mais antigo até hoje.
 */
export function periodoDoAtalho(
  atalho: AtalhoDePeriodo,
  hoje: string,
): Periodo {
  switch (atalho) {
    case 'este-mes':
      return limitesDoMes(hoje)
    case 'mes-passado':
      return limitesDoMes(deslocarMes(hoje, -1))
    case 'ultimos-3-meses':
      return { inicio: deslocarMes(hoje, -2), fim: hoje }
  }
}

/** Qual atalho corresponde exatamente ao período (para destacar o botão). */
export function atalhoDoPeriodo(
  periodo: Periodo,
  hoje: string,
): AtalhoDePeriodo | null {
  for (const { valor } of ATALHOS_DE_PERIODO) {
    const p = periodoDoAtalho(valor, hoje)
    if (p.inicio === periodo.inicio && p.fim === periodo.fim) return valor
  }
  return null
}
