import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/base.css'
import FormulaVte from './pages/FormulaVte.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FormulaVte />
  </StrictMode>,
)
