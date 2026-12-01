import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { cx } from './cx'

export type OpcaoDeCampo = string | { value: string; label: string }

interface FieldBase {
  label?: ReactNode
  hint?: ReactNode
  error?: string
}

type CampoInput = FieldBase & {
  as?: 'input'
} & InputHTMLAttributes<HTMLInputElement>
type CampoTextarea = FieldBase & {
  as: 'textarea'
} & TextareaHTMLAttributes<HTMLTextAreaElement>
type CampoSelect = FieldBase & {
  as: 'select'
  options: OpcaoDeCampo[]
} & SelectHTMLAttributes<HTMLSelectElement>

export type FieldProps = CampoInput | CampoTextarea | CampoSelect

type ElementoDeCampo =
  HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

/**
 * Campo com rótulo, dica e erro. Aceita `ref` e `{...register('nome')}` do
 * React Hook Form nos três formatos (input, textarea e select).
 */
export const Field = forwardRef<ElementoDeCampo, FieldProps>(
  function Field(props, ref) {
    const idGerado = useId()
    const { label, hint, error, as: tipo = 'input', ...resto } = props
    const id = resto.id ?? idGerado
    const idMensagem = error || hint ? `${id}-msg` : undefined
    const comum = {
      id,
      className: cx('kn-input', resto.className),
      'aria-invalid': error ? (true as const) : undefined,
      'aria-describedby': idMensagem,
    }

    let controle: ReactNode
    if (tipo === 'textarea') {
      const { className: _c, ...r } =
        resto as TextareaHTMLAttributes<HTMLTextAreaElement>
      controle = (
        <textarea
          {...r}
          {...comum}
          ref={ref as React.Ref<HTMLTextAreaElement>}
        />
      )
    } else if (tipo === 'select') {
      const { options, className: _c, ...r } = resto as CampoSelect
      controle = (
        <select {...r} {...comum} ref={ref as React.Ref<HTMLSelectElement>}>
          {options.map((o) => {
            const valor = typeof o === 'string' ? o : o.value
            const texto = typeof o === 'string' ? o : o.label
            return (
              <option key={valor} value={valor}>
                {texto}
              </option>
            )
          })}
        </select>
      )
    } else {
      const { className: _c, ...r } =
        resto as InputHTMLAttributes<HTMLInputElement>
      controle = (
        <input
          type="text"
          {...r}
          {...comum}
          ref={ref as React.Ref<HTMLInputElement>}
        />
      )
    }

    return (
      <div className="kn-field">
        {label && (
          <label htmlFor={id} className="kn-label">
            {label}
          </label>
        )}
        {controle}
        {error ? (
          <div id={idMensagem} className="kn-fb kn-fb--error" role="alert">
            {error}
          </div>
        ) : (
          hint && (
            <div id={idMensagem} className="kn-fb">
              {hint}
            </div>
          )
        )}
      </div>
    )
  },
)
