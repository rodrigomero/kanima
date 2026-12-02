import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { z } from 'zod'
import {
  definirAvisoDeAcesso,
  lerAvisoDeAcesso,
  useAcesso,
} from '../../layout/acesso-contexto'
import { corpoDoErroDeFuncao, ERRO_PADRAO } from '../../lib/erros'
import { supabase } from '../../lib/supabase'
import { Button, Field, Notice } from '../../ui'
import estilos from './Acesso.module.css'
import { CampoSenha } from './CampoSenha'
import { MSG_CREDENCIAIS, MSG_TENTATIVAS } from './esquemas'

const esquema = z.object({
  identificador: z.string().trim().min(1, 'Informe seu usuário ou e-mail.'),
  senha: z.string().min(1, 'Informe sua senha.'),
})
type Dados = z.infer<typeof esquema>

export function Entrar() {
  const navegar = useNavigate()
  const { definirPendente } = useAcesso()
  // Lido uma vez só: o aviso some quando a pessoa sai da tela.
  const [aviso] = useState(() => lerAvisoDeAcesso())
  useEffect(() => () => definirAvisoDeAcesso(null), [])
  const [erro, setErro] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Dados>({ resolver: zodResolver(esquema) })

  async function enviar({ identificador, senha }: Dados) {
    setErro(null)
    definirAvisoDeAcesso(null)
    const { data, error } = await supabase.functions.invoke('login', {
      body: { identificador, senha },
    })
    if (error) {
      const corpo = await corpoDoErroDeFuncao(error)
      switch (corpo?.erro) {
        case 'credenciais':
          setErro(MSG_CREDENCIAIS)
          return
        case 'muitas_tentativas':
          setErro(MSG_TENTATIVAS)
          return
        case 'email_nao_confirmado':
          definirPendente({ tipo: 'identificador', valor: identificador })
          void navegar('/confirme-seu-email')
          return
        default:
          setErro(ERRO_PADRAO)
          return
      }
    }
    const tokens = data as {
      access_token?: string
      refresh_token?: string
    } | null
    if (!tokens?.access_token || !tokens.refresh_token) {
      setErro(ERRO_PADRAO)
      return
    }
    const { error: erroSessao } = await supabase.auth.setSession({
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
    })
    if (erroSessao) {
      setErro(ERRO_PADRAO)
      return
    }
    void navegar('/agenda', { replace: true })
  }

  return (
    <form onSubmit={(e) => void handleSubmit(enviar)(e)} noValidate>
      <h1 className={estilos.titulo}>Entrar</h1>
      <div className={estilos.sub}>Use seu nome de usuário ou e-mail.</div>

      {aviso && (
        <div className={estilos.aviso}>
          <Notice tone="info">{aviso}</Notice>
        </div>
      )}

      <Field
        label="Usuário ou e-mail"
        placeholder="ex.: davi"
        autoComplete="username"
        autoCapitalize="none"
        error={errors.identificador?.message}
        {...register('identificador')}
      />
      <CampoSenha
        label="Senha"
        autoComplete="current-password"
        error={errors.senha?.message}
        {...register('senha')}
      />

      {erro && (
        <div className={estilos.aviso}>
          <Notice tone="danger">{erro}</Notice>
        </div>
      )}

      <div className={estilos.acao}>
        <Button type="submit" variant="primary" block disabled={isSubmitting}>
          Entrar
        </Button>
      </div>

      <div className={estilos.links}>
        <Link to="/recuperar-senha">Esqueci minha senha</Link>
        <Link to="/criar-conta">Criar conta</Link>
      </div>
    </form>
  )
}
