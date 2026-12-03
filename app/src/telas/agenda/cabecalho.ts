import type { AulaDaAgenda } from '../../api/aulas'
import { formatarDiaCurto, formatarHora } from '../../lib/datas'

/** "Ter, 01/12 às 15:00", de uma aula. */
export function quandoDaAula(aula: Pick<AulaDaAgenda, 'data_hora'>): string {
  return `${formatarDiaCurto(aula.data_hora)} às ${formatarHora(aula.data_hora)}`
}
