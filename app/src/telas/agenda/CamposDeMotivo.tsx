import { Field } from '../../ui'
import estilos from './Agenda.module.css'
import { QUEM_PEDIU, type MotivoLido } from './motivos'

export interface CamposDeMotivoProps {
  lista: string[]
  /** Mostra "Quem cancelou/pediu?" (cancelar e remarcar). */
  comQuem?: boolean
  rotuloDoQuem?: string
  valor: MotivoLido
  onChange: (novo: MotivoLido) => void
  /** Texto de exemplo do detalhe. */
  exemplo?: string
}

/** Quem pediu (opcional), motivo da lista e detalhe livre. */
export function CamposDeMotivo({
  lista,
  comQuem,
  rotuloDoQuem = 'Quem cancelou?',
  valor,
  onChange,
  exemplo = 'Ex.: avisou pelo WhatsApp',
}: CamposDeMotivoProps) {
  return (
    <>
      <div className={comQuem ? estilos.par : undefined}>
        {comQuem && (
          <Field
            as="select"
            label={rotuloDoQuem}
            value={valor.quem}
            onChange={(e) => onChange({ ...valor, quem: e.target.value })}
            options={QUEM_PEDIU}
          />
        )}
        <Field
          as="select"
          label="Motivo"
          value={valor.motivo}
          onChange={(e) => onChange({ ...valor, motivo: e.target.value })}
          options={lista}
        />
      </div>
      <Field
        label="Detalhe (opcional)"
        placeholder={exemplo}
        value={valor.detalhe}
        onChange={(e) => onChange({ ...valor, detalhe: e.target.value })}
      />
    </>
  )
}
