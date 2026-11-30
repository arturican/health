import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { AuthBoundary } from './client/AuthBoundary'
import { initializeTheme } from './theme'
import './styles.css'
import './shell.css'

const root = document.getElementById('root')

if (!root) throw new Error('Не найден корневой элемент приложения')

initializeTheme()

createRoot(root).render(
  <StrictMode>
    <AuthBoundary><App /></AuthBoundary>
  </StrictMode>,
)
