import { useState } from 'react'
import { Link } from 'react-router'
import { useAcesso } from '../../layout/acesso-contexto'
import { ERRO_PADRAO } from '../../lib/erros'
import { supabase } from '../../lib/supabase'
import { Button, Notice, useToast } from '../../ui'
import estilos from './Acesso.module.css'

export function ConfirmeEmail() {
  const { pendente } = useAcesso()
  const { mostrar } = useToast()
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function reenviar() {
    if (!pendente) return
    setEnviando(true)
    setErro(null)
    try {
      if (pendente.tipo === 'email') {
        const { error } = await supabase.auth.resend({
          type: 'signup',
          email: pendente.valor,
          options: { emailRedirectTo: `${window.location.origin}/agenda` },
        })
        if (error) {
          setErro(
            error.status === 429
              ? 'Aguarde um instante antes de pedir outro link.'
              : ERRO_PADRAO,
          )
          return
        }
      } else {
        const { error } = await supabase.functions.invoke(
          'reenviar-confirmacao',
          { body: { identificador: pendente.valor } },
        )
        if (error) {
          setErro(ERRO_PADRAO)
          return
        }
      }
      mostrar('Novo link enviado.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div>
      <h1 className={estilos.titulo}>Confirme seu e-mail</h1>
      <div className={estilos.sub}>
        {pendente?.tipo === 'identificador' &&
          'Sua conta ainda não foi confirmada. '}
        {pendente?.tipo === 'email' ? (
          <>
            Enviamos um link para <b>{pendente.valor}</b>. Abra o e-mail e
            clique no link para ativar a conta.
          </>
        ) : (
          'Enviamos um link para o e-mail da conta. Abra o e-mail e clique no link para ativar a conta.'
        )}
      </div>

      <div className={estilos.aviso}>
        <Notice tone="info">
          Não chegou? Veja o spam ou peça um novo link.
        </Notice>
      </div>
      {erro && (
        <div className={estilos.aviso}>
          <Notice tone="danger">{erro}</Notice>
        </div>
      )}

      {pendente && (
        <div className={estilos.acao}>
          <Button block disabled={enviando} onClick={() => void reenviar()}>
            Reenviar e-mail
          </Button>
        </div>
      )}

      <div className={estilos.links}>
        <Link to="/entrar">Voltar para entrar</Link>
      </div>
    </div>
  )
}
