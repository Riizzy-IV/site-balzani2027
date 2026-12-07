import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/base.css'
import CaseValeDasMontanhas from './pages/CaseValeDasMontanhas.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CaseValeDasMontanhas />
  </StrictMode>,
)
