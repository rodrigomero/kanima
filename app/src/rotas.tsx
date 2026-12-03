import { Navigate, type RouteObject } from 'react-router'
import { RotaProtegida } from './auth/RotaProtegida'
import { RotaPublica } from './auth/RotaPublica'
import { AppLayout } from './layout/AppLayout'
import { AuthLayout } from './layout/AuthLayout'
import { NaoEncontrada } from './telas/NaoEncontrada'
import { ConfirmeEmail } from './telas/acesso/ConfirmeEmail'
import { CriarConta } from './telas/acesso/CriarConta'
import { Entrar } from './telas/acesso/Entrar'
import { RecuperarSenha } from './telas/acesso/RecuperarSenha'
import { RedefinirSenha } from './telas/acesso/RedefinirSenha'
import { Agenda } from './telas/agenda/Agenda'
import { Alunos } from './telas/alunos/Alunos'
import { Ficha } from './telas/ficha/Ficha'
import { Horarios } from './telas/horarios/Horarios'
import { Notificacoes } from './telas/notificacoes/Notificacoes'
import { Pagamentos } from './telas/pagamentos/Pagamentos'
import { Perfil } from './telas/perfil/Perfil'
import { Relatorios } from './telas/relatorios/Relatorios'

export const rotas: RouteObject[] = [
  // Acesso: quem já tem sessão vai para a agenda
  {
    element: <RotaPublica />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/entrar', element: <Entrar /> },
          {
            path: '/criar-conta',
            element: <CriarConta />,
            handle: { largo: true },
          },
          { path: '/confirme-seu-email', element: <ConfirmeEmail /> },
          { path: '/recuperar-senha', element: <RecuperarSenha /> },
        ],
      },
    ],
  },
  // Redefinir senha: usa o visual do acesso, mas exige a sessão criada pelo
  // link de recuperação (por isso NÃO fica dentro da RotaPublica).
  {
    element: <RotaProtegida />,
    children: [
      {
        element: <AuthLayout />,
        children: [{ path: '/redefinir-senha', element: <RedefinirSenha /> }],
      },
    ],
  },
  // App
  {
    element: <RotaProtegida />,
    children: [
      { path: '/', element: <Navigate to="/agenda" replace /> },
      {
        element: <AppLayout />,
        children: [
          { path: '/agenda', element: <Agenda /> },
          { path: '/notificacoes', element: <Notificacoes /> },
          { path: '/alunos', element: <Alunos /> },
          { path: '/alunos/:id', element: <Ficha /> },
          { path: '/pagamentos', element: <Pagamentos /> },
          { path: '/relatorios', element: <Relatorios /> },
          { path: '/horarios', element: <Horarios /> },
          { path: '/perfil', element: <Perfil /> },
        ],
      },
    ],
  },
  // Vitrine de componentes: só no modo de desenvolvimento
  ...(import.meta.env.DEV
    ? [
        {
          path: '/_componentes',
          lazy: async () => {
            const { Vitrine } = await import('./telas/vitrine/Vitrine')
            return { Component: Vitrine }
          },
        } satisfies RouteObject,
      ]
    : []),
  { path: '*', element: <NaoEncontrada /> },
]
