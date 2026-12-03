import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/componentes.css'
import './styles/base.css'
import { IconoirProvider } from 'iconoir-react'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Ícones Iconoir: 20px, traço 1,75px, decorativos (o texto ao lado é o rótulo) */}
    <IconoirProvider
      iconProps={{
        width: 20,
        height: 20,
        strokeWidth: 1.75,
        'aria-hidden': true,
      }}
    >
      <App />
    </IconoirProvider>
  </StrictMode>,
)
