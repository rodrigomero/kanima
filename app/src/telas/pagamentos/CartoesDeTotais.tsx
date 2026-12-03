import type { TotaisDePagamentos } from '../../api/pagamentos'
import { formatarReais } from '../../lib/numeros'
import { Diferenca } from './Diferenca'
import estilos from './Pagamentos.module.css'

export interface CartoesDeTotaisProps {
  totais: TotaisDePagamentos | undefined
  /** Quantidade de pagamentos que entram nos totais (não estornados). */
  quantidade: number | null
}

/** Recebido, Esperado pelo nominal e Diferença. Os valores vêm do banco. */
export function CartoesDeTotais({ totais, quantidade }: CartoesDeTotaisProps) {
  return (
    <section className={estilos.resumo} aria-label="Totais">
      <div className={estilos.cartao}>
        <div className={estilos.kpiTitulo}>Recebido</div>
        <div className={estilos.kpiValor}>
          {totais ? formatarReais(totais.recebido) : '…'}
        </div>
        <div className={estilos.kpiDetalhe}>
          {quantidade === null
            ? ' '
            : quantidade === 0
              ? 'Nenhum pagamento'
              : `${quantidade} ${quantidade === 1 ? 'pagamento' : 'pagamentos'}`}
        </div>
      </div>
      <div className={estilos.cartao}>
        <div className={estilos.kpiTitulo}>Esperado pelo nominal</div>
        <div className={estilos.kpiValor}>
          {totais ? formatarReais(totais.esperado) : '…'}
        </div>
        <div className={estilos.kpiDetalhe}>Créditos × valor da aula</div>
      </div>
      <div className={estilos.cartao}>
        <div className={estilos.kpiTitulo}>Diferença</div>
        <div className={estilos.kpiValor}>
          {totais ? <Diferenca valor={totais.diferenca} /> : '…'}
        </div>
        <div className={estilos.kpiDetalhe}>Recebido menos esperado</div>
      </div>
    </section>
  )
}
