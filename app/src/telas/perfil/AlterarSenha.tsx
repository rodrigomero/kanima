import { zodResolver } from '@hookform/resolvers/zod'
import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { type Professor } from '../../auth/sessao-contexto'
import { supabase } from '../../lib/supabase'
import { Button, Notice, useToast } from '../../ui'
import { CampoSenha } from '../acesso/CampoSenha'
import estilos from './Perfil.module.css'
import {
  esquemaSenha,
  MSG_ALTERAR_SENHA_FALHOU,
  MSG_SENHA_ATUAL_ERRADA,
} from './esquemas'

type Dados = z.infer<typeof esquemaSenha>

export function AlterarSenha({
  professor,
  children,
}: {
  professor: Professor
  children?: ReactNode
}) {
  const toast = useToast()
  const [erro, setErro] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Dados>({ resolver: zodResolver(esquemaSenha) })

  async function enviar(d: Dados) {
    setErro(null)
    // Confere a senha atual entrando de novo com o e-mail do professor.
    const { error: erroAtual } = await supabase.auth.signInWithPassword({
      email: professor.email,
      password: d.atual,
    })
    if (erroAtual) {
      // Só "credenciais inválidas" vira a mensagem de senha errada; o resto é falha genérica.
      setErro(
        erroAtual.code === 'invalid_credentials' || erroAtual.status === 400
          ? MSG_SENHA_ATUAL_ERRADA
          : MSG_ALTERAR_SENHA_FALHOU,
      )
      return
    }
    const { error } = await supabase.auth.updateUser({ password: d.nova })
    if (error) {
      setErro(MSG_ALTERAR_SENHA_FALHOU)
      return
    }
    reset({ atual: '', nova: '', confirmacao: '' })
    toast.mostrar('Senha alterada.')
  }

  return (
    <section className={estilos.cartao} aria-label="Alterar senha">
      <h2>Alterar senha</h2>
      <div className={estilos.sub}>Use pelo menos 8 caracteres.</div>
      <form onSubmit={(e) => void handleSubmit(enviar)(e)} noValidate>
        <CampoSenha
          label="Senha atual"
          autoComplete="current-password"
          error={errors.atual?.message}
          {...register('atual')}
        />
        <CampoSenha
          label="Nova senha"
          autoComplete="new-password"
          error={errors.nova?.message}
          {...register('nova')}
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
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            Alterar senha
          </Button>
        </div>
      </form>
      {children}
    </section>
  )
}
