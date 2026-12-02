import {
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

export interface ModalProps {
  aberto: boolean
  /** Chamado ao pressionar Esc (o pai decide fechar). */
  onClose: () => void
  title: string
  subtitle?: string
  footer?: ReactNode
  children?: ReactNode
}

/**
 * Janela modal com o <dialog> nativo (`showModal`): foco preso dentro dela,
 * Esc fecha, fundo `::backdrop` em --scrim. O foco volta para quem abriu.
 */
export function Modal({
  aberto,
  onClose,
  title,
  subtitle,
  footer,
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const quemAbriu = useRef<HTMLElement | null>(null)
  const idTitulo = useId()

  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    if (aberto && !dialogo.open) {
      quemAbriu.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null
      dialogo.showModal()
    } else if (!aberto && dialogo.open) {
      dialogo.close()
      quemAbriu.current?.focus()
      quemAbriu.current = null
    }
  }, [aberto])

  function aoApertar(e: KeyboardEvent<HTMLDialogElement>) {
    if (e.key === 'Escape') {
      e.preventDefault() // evita o fechamento nativo: quem manda é o pai
      onClose()
    }
  }

  return (
    <dialog
      ref={ref}
      className="kn-dialog"
      aria-labelledby={idTitulo}
      onKeyDown={aoApertar}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
    >
      <div className="kn-modal">
        <div className="kn-modal__head">
          <h3 id={idTitulo} className="kn-modal__title">
            {title}
          </h3>
          {subtitle && <div className="kn-modal__sub">{subtitle}</div>}
        </div>
        <div className="kn-modal__body">{children}</div>
        {footer && <div className="kn-modal__foot">{footer}</div>}
      </div>
    </dialog>
  )
}
