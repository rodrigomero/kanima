import { Navigate, type RouteObject } from 'react-router'
import { RotaProtegida } from './auth/RotaProtegida'
import { RotaPublica } from './auth/RotaPublica'
import { AppLayout } from './layout/AppLayout'
import { AuthLayout } from './layout/AuthLayout'
import { NaoEncontrada } from './telas/NaoEncontrada'
import { Pagina } from './telas/Pagina'

export const rotas: RouteObject[] = [
  // Acesso: quem já tem sessão vai para a agenda
  {
    element: <RotaPublica />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/entrar', element: <Pagina titulo="Entrar" /> },
          { path: '/criar-conta', element: <Pagina titulo="Criar conta" /> },
          {
            path: '/confirme-seu-email',
            element: <Pagina titulo="Confirme seu e-mail" />,
          },
          {
            path: '/recuperar-senha',
            element: <Pagina titulo="Recuperar senha" />,
          },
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
        children: [
          {
            path: '/redefinir-senha',
            element: <Pagina titulo="Redefinir senha" />,
          },
        ],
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
          { path: '/agenda', element: <Pagina titulo="Agenda" /> },
          { path: '/notificacoes', element: <Pagina titulo="Notificações" /> },
          { path: '/alunos', element: <Pagina titulo="Alunos" /> },
          { path: '/alunos/:id', element: <Pagina titulo="Ficha do aluno" /> },
          { path: '/pagamentos', element: <Pagina titulo="Pagamentos" /> },
          { path: '/relatorios', element: <Pagina titulo="Relatórios" /> },
          { path: '/horarios', element: <Pagina titulo="Horários fixos" /> },
          { path: '/perfil', element: <Pagina titulo="Meu perfil" /> },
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
