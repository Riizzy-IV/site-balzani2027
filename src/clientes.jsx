import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/base.css'
import ClientesLp from './pages/ClientesLp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClientesLp />
  </StrictMode>,
)