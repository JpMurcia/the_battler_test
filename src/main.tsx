import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { applyTheme } from './theme/applyTheme'
import { DEFAULT_THEME } from './theme/presets'
import { ThemeProvider } from './theme/ThemeContext'

// Antes de montar: el primer pintado ya lleva tema (specs/046, research.md Decisión 5).
applyTheme(DEFAULT_THEME)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
