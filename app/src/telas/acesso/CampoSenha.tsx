import { forwardRef, useId, useState, type InputHTMLAttributes } from 'react'
import estilos from './CampoSenha.module.css'

export interface CampoSenhaProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type'
> {
  label: string
  hint?: string
  error?: string
}

/** Campo de senha com botão mostrar/ocultar. Funciona com `register` do React Hook Form. */
export const CampoSenha = forwardRef<HTMLInputElement, CampoSenhaProps>(
  function CampoSenha(
    { label, hint, error, id, className: _c, ...resto },
    ref,
  ) {
    const idGerado = useId()
    const idCampo = id ?? idGerado
    const idMensagem = error || hint ? `${idCampo}-msg` : undefined
    const [visivel, setVisivel] = useState(false)
    return (
      <div className="kn-field">
        <label htmlFor={idCampo} className="kn-label">
          {label}
        </label>
        <div className={estilos.caixa}>
          <input
            {...resto}
            ref={ref}
            id={idCampo}
            type={visivel ? 'text' : 'password'}
            className={`kn-input ${estilos.input}`}
            aria-invalid={error ? true : undefined}
            aria-describedby={idMensagem}
          />
          <button
            type="button"
            className={estilos.botao}
            aria-pressed={visivel}
            aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
            onClick={() => setVisivel((v) => !v)}
          >
            {visivel ? 'ocultar' : 'mostrar'}
          </button>
        </div>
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
