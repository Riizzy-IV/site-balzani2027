import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/base.css'
import CasesLp from './pages/CasesLp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CasesLp />
  </StrictMode>,
)