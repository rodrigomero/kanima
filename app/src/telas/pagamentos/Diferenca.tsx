import { descreverDiferenca } from '../../lib/diferenca'
import estilos from './Pagamentos.module.css'

/** Diferença em reais com sinal e a palavra: o estado nunca fica só na cor. */
export function Diferenca({ valor }: { valor: number }) {
  const d = descreverDiferenca(valor)
  return (
    <span className={estilos[d.sentido]}>
      {d.valor} <span className={estilos.palavra}>{d.palavra}</span>
    </span>
  )
}
