import type { StatusDaAula } from '../../ui'
import { Badge } from '../../ui'
import { statusDaAula } from './status'

/** Selo de status da aula: branco com borda, para não sumir no fundo do cartão. */
export function SeloDaAula({
  aula,
  agora,
}: {
  aula: { status: StatusDaAula; data_hora: string }
  agora: Date
}) {
  const { rotulo, tom, icone } = statusDaAula(aula, agora)
  return (
    <Badge tone={tom} outline icon={icone}>
      {rotulo}
    </Badge>
  )
}

/**
 * Só o ícone do status, num círculo branco com borda (para blocos pequenos
 * da grade, onde o selo inteiro não cabe). O nome vai no `title` e no leitor
 * de tela pelo rótulo do bloco.
 */
export function IconeDoStatus({
  aula,
  agora,
}: {
  aula: { status: StatusDaAula; data_hora: string }
  agora: Date
}) {
  const { rotulo, tom, icone } = statusDaAula(aula, agora)
  return (
    <span
      className={`kn-badge kn-badge--${tom} kn-badge--contorno kn-badge--so-icone`}
      title={rotulo}
      aria-hidden="true"
    >
      {icone}
    </span>
  )
}
