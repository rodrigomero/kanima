import { useEffect, useState } from 'react'

/** O instante de agora, atualizado a cada minuto (para "sem registro" e "hoje"). */
export function useAgora(): Date {
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setAgora(new Date()), 60_000)
    return () => clearInterval(id)
  }, [])
  return agora
}
