import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { z } from 'zod'
import { supabase } from '../../lib/supabase'
import { Button, Field, Notice } from '../../ui'
import estilos from './Acesso.module.css'

const esquema = z.object({ email: z.email('Informe um e-mail válido.') })
type Dados = z.infer<typeof esquema>

export function RecuperarSenha() {
  const [enviado, setEnviado] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Dados>({ resolver: zodResolver(esquema) })

  async function enviar({ email }: Dados) {
    // O resultado é ignorado de propósito: o aviso é sempre o mesmo, exista a conta ou não.
    await supabase.auth
      .resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/redefinir-senha`,
      })
      .catch(() => undefined)
    setEnviado(true)
  }

  return (
    <form onSubmit={(e) => void handleSubmit(enviar)(e)} noValidate>
      <h1 className={estilos.titulo}>Recuperar senha</h1>
      <div className={estilos.sub}>
        Informe o e-mail da sua conta. Enviamos um link para criar uma nova
        senha.
      </div>

      <Field
        label="E-mail"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />

      {enviado && (
        <div className={estilos.aviso}>
          <Notice tone="info">
            Se existir uma conta com esse e-mail, enviamos o link agora. Confira
            a caixa de entrada e o spam.
          </Notice>
        </div>
      )}

      <div className={estilos.acao}>
        <Button type="submit" variant="primary" block disabled={isSubmitting}>
          Enviar link
        </Button>
      </div>

      <div className={estilos.links}>
        <Link to="/entrar">Voltar para entrar</Link>
      </div>
    </form>
  )
}
