import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import type { z } from 'zod'
import { useAcesso } from '../../layout/acesso-contexto'
import { ERRO_PADRAO } from '../../lib/erros'
import { supabase } from '../../lib/supabase'
import { Button, Check, Field, Notice } from '../../ui'
import estilos from './Acesso.module.css'
import { CampoSenha } from './CampoSenha'
import {
  esquemaCadastro,
  ESPERA_USUARIO_MS,
  MSG_FALHA_CADASTRO,
  MSG_USUARIO_EM_USO,
  REGRA_USUARIO,
} from './esquemas'

type Dados = z.infer<typeof esquemaCadastro>

type Disponibilidade = 'verificando' | 'disponivel' | 'em_uso' | null

export function CriarConta() {
  const navegar = useNavigate()
  const { definirPendente } = useAcesso()
  const [erro, setErro] = useState<string | null>(null)
  // Resultado da checagem mais recente e para qual usuário ele vale
  const [checagem, setChecagem] = useState<{
    usuario: string
    disponivel: boolean | null
  } | null>(null)
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Dados>({
    resolver: zodResolver(esquemaCadastro),
    defaultValues: { termos: false },
  })

  const usuario = useWatch({ control, name: 'usuario' }) ?? ''
  const usuarioValido = REGRA_USUARIO.test(usuario)
  useEffect(() => {
    if (!usuarioValido) return
    let cancelado = false
    const espera = setTimeout(() => {
      void supabase
        .rpc('usuario_disponivel', { p_usuario: usuario })
        .then(({ data, error }) => {
          if (cancelado) return
          setChecagem({ usuario, disponivel: error ? null : !!data })
        })
    }, ESPERA_USUARIO_MS)
    return () => {
      cancelado = true
      clearTimeout(espera)
    }
  }, [usuario, usuarioValido])

  let disponibilidade: Disponibilidade = null
  if (usuarioValido) {
    disponibilidade =
      checagem?.usuario !== usuario
        ? 'verificando'
        : checagem.disponivel === null
          ? null // não deu para checar: o banco decide ao enviar
          : checagem.disponivel
            ? 'disponivel'
            : 'em_uso'
  }

  async function enviar(d: Dados) {
    setErro(null)
    if (disponibilidade === 'em_uso') return
    const email = d.email.trim().toLowerCase()
    const celular = d.celular?.trim()
    const { error } = await supabase.auth.signUp({
      email,
      password: d.senha,
      options: {
        data: {
          nome: d.nome.trim(),
          usuario: d.usuario,
          ...(celular ? { celular } : {}),
        },
        emailRedirectTo: `${window.location.origin}/agenda`,
      },
    })
    if (error) {
      setErro(
        error.name === 'AuthRetryableFetchError'
          ? ERRO_PADRAO
          : MSG_FALHA_CADASTRO,
      )
      return
    }
    definirPendente({ tipo: 'email', valor: email })
    void navegar('/confirme-seu-email')
  }

  const erroUsuario =
    errors.usuario?.message ??
    (disponibilidade === 'em_uso' ? MSG_USUARIO_EM_USO : undefined)
  let dicaUsuario: React.ReactNode =
    'Só letras (sem acento) e números, de 3 a 30 caracteres.'
  if (disponibilidade === 'verificando')
    dicaUsuario = <span className={estilos.suave}>Verificando…</span>
  if (disponibilidade === 'disponivel')
    dicaUsuario = <span className={estilos.ok}>✓ Disponível</span>

  const { onChange: aoMudarUsuario, ...campoUsuario } = register('usuario')

  return (
    <form onSubmit={(e) => void handleSubmit(enviar)(e)} noValidate>
      <h1 className={estilos.titulo}>Criar conta</h1>
      <div className={estilos.sub}>Leva menos de um minuto.</div>

      <div className={estilos.par}>
        <Field
          label="Nome completo"
          autoComplete="name"
          error={errors.nome?.message}
          {...register('nome')}
        />
        <Field
          label="Nome de usuário"
          placeholder="ex.: davi"
          autoComplete="username"
          autoCapitalize="none"
          hint={dicaUsuario}
          error={erroUsuario}
          {...campoUsuario}
          onChange={(e) => {
            // minúsculas enquanto digita
            e.target.value = e.target.value.toLowerCase()
            void aoMudarUsuario(e)
          }}
        />
      </div>
      <div className={estilos.par}>
        <Field
          label="E-mail"
          type="email"
          autoComplete="email"
          hint="Usado para confirmar a conta e recuperar a senha."
          error={errors.email?.message}
          {...register('email')}
        />
        <Field
          label="Celular (opcional)"
          type="tel"
          autoComplete="tel"
          error={errors.celular?.message}
          {...register('celular')}
        />
      </div>
      <div className={estilos.par}>
        <CampoSenha
          label="Senha"
          autoComplete="new-password"
          hint="Mínimo de 8 caracteres."
          error={errors.senha?.message}
          {...register('senha')}
        />
        <CampoSenha
          label="Confirmar senha"
          autoComplete="new-password"
          error={errors.confirmacao?.message}
          {...register('confirmacao')}
        />
      </div>

      <div className={estilos.termos}>
        <Check {...register('termos')}>
          Li e aceito os termos de uso e a política de privacidade
        </Check>
        {errors.termos && (
          <div className="kn-fb kn-fb--error" role="alert">
            {errors.termos.message}
          </div>
        )}
      </div>

      {erro && (
        <div className={estilos.aviso}>
          <Notice tone="danger">{erro}</Notice>
        </div>
      )}

      <div className={estilos.acao}>
        <Button type="submit" variant="primary" block disabled={isSubmitting}>
          Criar conta
        </Button>
      </div>

      <div className={estilos.links}>
        <span className={estilos.suave}>Já tem conta?</span>
        <Link to="/entrar">Entrar</Link>
      </div>
    </form>
  )
}
