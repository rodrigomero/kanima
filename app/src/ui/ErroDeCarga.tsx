import { Button } from './Button'
import { Notice } from './Notice'

export interface ConsultaComErro {
  isError: boolean
  refetch: () => unknown
}

export interface ErroDeCargaProps {
  /** Ex.: "os alunos" → "Não foi possível carregar os alunos." */
  oQue: string
  /** Consultas da tela: o botão refaz só as que falharam. */
  consultas: ConsultaComErro[]
}

/** Aviso de erro de carregamento com o botão "Tentar de novo". */
export function ErroDeCarga({ oQue, consultas }: ErroDeCargaProps) {
  return (
    <Notice
      tone="danger"
      action={
        <Button
          size="sm"
          onClick={() => {
            for (const c of consultas) if (c.isError) void c.refetch()
          }}
        >
          Tentar de novo
        </Button>
      }
    >
      Não foi possível carregar {oQue}.
    </Notice>
  )
}
