import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { z } from 'zod'
import { useSessao, type Professor } from '../../auth/sessao-contexto'
import { ERRO_PADRAO, mensagemDeErro } from '../../lib/erros'
import { supabase } from '../../lib/supabase'
import { Button, Field, Notice, useToast } from '../../ui'
import { MSG_USUARIO_EM_USO } from '../acesso/esquemas'
import { useDisponibilidadeUsuario } from '../acesso/useDisponibilidadeUsuario'
import estilos from './Perfil.module.css'
import { esquemaPerfil, MSG_EMAIL_ENVIADO } from './esquemas'

type Dados = z.infer<typeof esquemaPerfil>

export function DadosDaConta({ professor }: { professor: Professor }) {
  const { sessao, atualizarProfessor } = useSessao()
  const toast = useToast()
  const [erro, setErro] = useState<string | null>(null)
  const [emailEnviado, setEmailEnviado] = useState(false)
  const emailPendente = sessao?.user.new_email ?? null
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Dados>({
    resolver: zodResolver(esquemaPerfil),
    defaultValues: {
      nome: professor.nome,
      usuario: professor.usuario,
      email: professor.email,
      celular: professor.celular ?? '',
      endereco: professor.endereco ?? '',
    },
  })

  const usuario = useWatch({ control, name: 'usuario' }) ?? ''
  // O usuário atual conta como disponível.
  const disponibilidade = useDisponibilidadeUsuario(usuario, professor.usuario)

  async function enviar(d: Dados) {
    setErro(null)
    setEmailEnviado(false)
    if (disponibilidade === 'em_uso') return
    const novoEmail = d.email.trim().toLowerCase()
    const { error } = await supabase
      .from('professor')
      .update({
        nome: d.nome.trim(),
        usuario: d.usuario,
        celular: d.celular?.trim() || null,
        endereco: d.endereco?.trim() || null,
      })
      .eq('id', professor.id)
    if (error) {
      setErro(
        error.code === '23505' ? MSG_USUARIO_EM_USO : mensagemDeErro(error),
      )
      return
    }
    let trocouEmail = false
    if (novoEmail !== professor.email.toLowerCase()) {
      const { error: erroEmail } = await supabase.auth.updateUser({
        email: novoEmail,
      })
      if (erroEmail) {
        await atualizarProfessor()
        setErro(
          `Os dados foram salvos, mas não foi possível trocar o e-mail. ${ERRO_PADRAO}`,
        )
        return
      }
      trocouEmail = true
    }
    await atualizarProfessor()
    // O e-mail só muda de fato depois da confirmação: volta o campo ao atual.
    reset({ ...d, email: professor.email })
    if (trocouEmail) setEmailEnviado(true)
    toast.mostrar('Dados salvos.')
  }

  const erroUsuario =
    errors.usuario?.message ??
    (disponibilidade === 'em_uso' ? MSG_USUARIO_EM_USO : undefined)
  let dicaUsuario: React.ReactNode =
    'Só letras (sem acento) e números, de 3 a 30 caracteres.'
  if (disponibilidade === 'verificando')
    dicaUsuario = <span className={estilos.suave}>Verificando…</span>
  if (disponibilidade === 'disponivel' && usuario !== professor.usuario)
    dicaUsuario = <span className={estilos.ok}>✓ Disponível</span>

  const { onChange: aoMudarUsuario, ...campoUsuario } = register('usuario')

  return (
    <section className={estilos.cartao} aria-label="Dados da conta">
      <h2>Dados da conta</h2>
      <div className={estilos.sub}>Só você vê e altera esses dados.</div>
      <form onSubmit={(e) => void handleSubmit(enviar)(e)} noValidate>
        <Field
          label="Nome"
          autoComplete="name"
          error={errors.nome?.message}
          {...register('nome')}
        />
        <Field
          label="Nome de usuário"
          autoComplete="username"
          autoCapitalize="none"
          hint={dicaUsuario}
          error={erroUsuario}
          {...campoUsuario}
          onChange={(e) => {
            e.target.value = e.target.value.toLowerCase()
            void aoMudarUsuario(e)
          }}
        />
        <Field
          label="E-mail"
          type="email"
          autoComplete="email"
          hint="Trocar o e-mail exige confirmar o novo endereço por um link."
          error={errors.email?.message}
          {...register('email')}
        />
        <div className={estilos.par}>
          <Field
            label="Celular"
            type="tel"
            autoComplete="tel"
            {...register('celular')}
          />
          <Field
            label="Endereço"
            autoComplete="street-address"
            {...register('endereco')}
          />
        </div>

        {emailEnviado && (
          <div className={estilos.aviso}>
            <Notice tone="info">{MSG_EMAIL_ENVIADO}</Notice>
          </div>
        )}
        {!emailEnviado && emailPendente && (
          <div className={estilos.aviso}>
            <Notice tone="pending">
              Aguardando a confirmação do e-mail {emailPendente}. Até confirmar,
              o e-mail atual continua valendo.
            </Notice>
          </div>
        )}
        {erro && (
          <div className={estilos.aviso}>
            <Notice tone="danger">{erro}</Notice>
          </div>
        )}

        <div className={estilos.acao}>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            Salvar dados
          </Button>
        </div>
      </form>
    </section>
  )
}
