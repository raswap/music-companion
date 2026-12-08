import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './theme.css'
import './index.css'
import { PracticePage } from '@/pages/practice'
import { startLanguage } from '@/services/i18n'
import { loadFonts } from './fonts'

startLanguage()
loadFonts()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PracticePage />
  </StrictMode>,
)
