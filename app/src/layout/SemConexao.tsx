import { useConexao } from '../lib/useConexao'
import { Notice } from '../ui'

/** Aviso fixo no topo enquanto o aparelho está sem internet. */
export function SemConexao() {
  const conectado = useConexao()
  if (conectado) return null
  return (
    <div role="status" style={{ marginBottom: 'var(--space-4)' }}>
      <Notice tone="warn">
        Sem conexão com a internet. O que você fizer agora não será salvo; os
        dados voltam a carregar sozinhos quando a conexão voltar.
      </Notice>
    </div>
  )
}
