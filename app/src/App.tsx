import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { SessaoProvider } from './auth/SessaoProvider'
import { queryClient } from './lib/queryClient'
import { rotas } from './rotas'
import { ToastProvider } from './ui'

const roteador = createBrowserRouter(rotas)

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessaoProvider>
        <ToastProvider>
          <RouterProvider router={roteador} />
        </ToastProvider>
      </SessaoProvider>
    </QueryClientProvider>
  )
}
