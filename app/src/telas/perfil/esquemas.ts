import { z } from 'zod'
import { MSG_USUARIO_INVALIDO, REGRA_USUARIO } from '../acesso/esquemas'

export const MSG_SENHA_ATUAL_ERRADA = 'A senha atual está incorreta.'
export const MSG_ALTERAR_SENHA_FALHOU =
  'Não foi possível alterar a senha. Tente de novo.'
export const MSG_EMAIL_ENVIADO =
  'Enviamos um link de confirmação para o novo e-mail. Até confirmar, o e-mail atual continua valendo.'

export const esquemaPerfil = z.object({
  nome: z.string().trim().min(1, 'Informe seu nome.'),
  usuario: z.string().regex(REGRA_USUARIO, MSG_USUARIO_INVALIDO),
  email: z.email('Informe um e-mail válido.'),
  celular: z.string().trim().optional(),
  endereco: z.string().trim().optional(),
})

export const esquemaSenha = z
  .object({
    atual: z.string().min(1, 'Informe a senha atual.'),
    nova: z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres.'),
    confirmacao: z.string(),
  })
  .refine((d) => d.nova === d.confirmacao, {
    path: ['confirmacao'],
    message: 'As senhas não conferem.',
  })
  .refine((d) => d.nova !== d.atual, {
    path: ['nova'],
    message: 'A nova senha precisa ser diferente da atual.',
  })
