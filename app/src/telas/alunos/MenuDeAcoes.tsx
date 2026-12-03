import { MoreHoriz } from 'iconoir-react'
import { useEffect, useId, useRef, useState } from 'react'
import estilos from './Alunos.module.css'

export interface AcaoDoMenu {
  rotulo: string
  perigo?: boolean
  onSelecionar: () => void
}

/**
 * Botão "⋯" que abre uma lista de ações. Fecha com Esc, clique fora ou ao
 * escolher; setas ↑ ↓ andam entre as opções.
 */
export function MenuDeAcoes({
  rotulo,
  acoes,
}: {
  /** Nome acessível do botão, ex.: "Mais ações para Bruno". */
  rotulo: string
  acoes: AcaoDoMenu[]
}) {
  const [aberto, setAberto] = useState(false)
  const raiz = useRef<HTMLDivElement>(null)
  const botao = useRef<HTMLButtonElement>(null)
  const id = useId()

  useEffect(() => {
    if (!aberto) return
    const itens =
      raiz.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')
    itens?.[0]?.focus()
    function fora(e: MouseEvent) {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false)
    }
    document.addEventListener('mousedown', fora)
    return () => document.removeEventListener('mousedown', fora)
  }, [aberto])

  function teclas(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      setAberto(false)
      botao.current?.focus()
      return
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const itens = [
      ...(raiz.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]',
      ) ?? []),
    ]
    const atual = itens.indexOf(document.activeElement as HTMLButtonElement)
    const passo = e.key === 'ArrowDown' ? 1 : -1
    itens[(atual + passo + itens.length) % itens.length]?.focus()
  }

  return (
    <div
      ref={raiz}
      className={estilos.menu}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={teclas}
    >
      <button
        ref={botao}
        type="button"
        className={`kn-btn kn-btn--sm ${estilos.botaoMenu}`}
        aria-label={rotulo}
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-controls={aberto ? id : undefined}
        onClick={() => setAberto((a) => !a)}
      >
        <MoreHoriz />
      </button>
      {aberto && (
        <div
          id={id}
          role="menu"
          aria-label={rotulo}
          className={estilos.menuLista}
        >
          {acoes.map((a) => (
            <button
              key={a.rotulo}
              type="button"
              role="menuitem"
              className={a.perigo ? estilos.itemPerigo : undefined}
              onClick={() => {
                setAberto(false)
                a.onSelecionar()
              }}
            >
              {a.rotulo}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
