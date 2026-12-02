import { z } from 'zod'

export const REGRA_USUARIO = /^[a-z0-9]{3,30}$/
export const ESPERA_USUARIO_MS = 400
export const MSG_USUARIO_INVALIDO =
  'Use só letras sem acento e números (3 a 30 caracteres).'
export const MSG_USUARIO_EM_USO = 'Esse nome de usuário já está em uso.'
export const MSG_FALHA_CADASTRO =
  'Não foi possível criar a conta. Confira o nome de usuário e tente de novo.'

export const esquemaCadastro = z
  .object({
    nome: z.string().trim().min(1, 'Informe seu nome.'),
    usuario: z.string().regex(REGRA_USUARIO, MSG_USUARIO_INVALIDO),
    email: z.email('Informe um e-mail válido.'),
    celular: z.string().trim().optional(),
    senha: z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres.'),
    confirmacao: z.string(),
    termos: z.boolean().refine((v) => v, 'Aceite os termos para continuar.'),
  })
  .refine((d) => d.senha === d.confirmacao, {
    path: ['confirmacao'],
    message: 'As senhas não conferem.',
  })

export const MSG_CREDENCIAIS = 'Usuário ou senha incorretos.'
export const MSG_TENTATIVAS =
  'Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.'
