import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { setupAndroidBackButton } from './capacitor.js'

// Só tem efeito no app Android (Capacitor); na web é ignorado.
setupAndroidBackButton()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
