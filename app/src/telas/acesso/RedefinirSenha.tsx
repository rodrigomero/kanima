import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { z } from 'zod'
import { definirAvisoDeAcesso } from '../../layout/acesso-contexto'
import { supabase } from '../../lib/supabase'
import { Button, Notice } from '../../ui'
import estilos from './Acesso.module.css'
import { CampoSenha } from './CampoSenha'

const esquema = z
  .object({
    senha: z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres.'),
    confirmacao: z.string(),
  })
  .refine((d) => d.senha === d.confirmacao, {
    path: ['confirmacao'],
    message: 'As senhas não conferem.',
  })
type Dados = z.infer<typeof esquema>

export function RedefinirSenha() {
  const navegar = useNavigate()
  const [erro, setErro] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Dados>({ resolver: zodResolver(esquema) })

  async function enviar({ senha }: Dados) {
    setErro(null)
    const { error } = await supabase.auth.updateUser({ password: senha })
    if (error) {
      setErro(
        'Não foi possível alterar a senha. Escolha outra senha ou peça um novo link.',
      )
      return
    }
    // A sessão veio do link de recuperação: encerra, para entrar com a nova senha.
    // O aviso vai antes: o logout já provoca o redirecionamento para /entrar.
    definirAvisoDeAcesso('Senha alterada. Entre com a nova senha.')
    await supabase.auth.signOut()
    void navegar('/entrar', { replace: true })
  }

  return (
    <form onSubmit={(e) => void handleSubmit(enviar)(e)} noValidate>
      <h1 className={estilos.titulo}>Criar nova senha</h1>
      <div className={estilos.sub}>
        Escolha uma senha com pelo menos 8 caracteres.
      </div>

      <CampoSenha
        label="Nova senha"
        autoComplete="new-password"
        error={errors.senha?.message}
        {...register('senha')}
      />
      <CampoSenha
        label="Confirmar nova senha"
        autoComplete="new-password"
        error={errors.confirmacao?.message}
        {...register('confirmacao')}
      />

      {erro && (
        <div className={estilos.aviso}>
          <Notice tone="danger">{erro}</Notice>
        </div>
      )}

      <div className={estilos.acao}>
        <Button type="submit" variant="primary" block disabled={isSubmitting}>
          Salvar nova senha
        </Button>
      </div>
    </form>
  )
}
