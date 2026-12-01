import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { ToastContexto } from './toast-contexto'

export const DURACAO_DO_TOAST_MS = 4000

export function Toast({ children }: { children: ReactNode }) {
  return (
    <div className="kn-toast" role="status">
      {children}
    </div>
  )
}

interface ItemDeToast {
  id: number
  mensagem: string
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemDeToast[]>([])
  const proximoId = useRef(1)
  const temporizadores = useRef(new Set<ReturnType<typeof setTimeout>>())

  const mostrar = useCallback((mensagem: string) => {
    const id = proximoId.current++
    setItens((atual) => [...atual, { id, mensagem }])
    const t = setTimeout(() => {
      temporizadores.current.delete(t)
      setItens((atual) => atual.filter((i) => i.id !== id))
    }, DURACAO_DO_TOAST_MS)
    temporizadores.current.add(t)
  }, [])

  useEffect(() => {
    const lista = temporizadores.current
    return () => lista.forEach(clearTimeout)
  }, [])

  const api = useMemo(() => ({ mostrar }), [mostrar])

  return (
    <ToastContexto.Provider value={api}>
      {children}
      <div className="kn-toasts">
        {itens.map((i) => (
          <Toast key={i.id}>{i.mensagem}</Toast>
        ))}
      </div>
    </ToastContexto.Provider>
  )
}
