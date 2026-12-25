import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import '@originlabsbr/halora/css/min'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './brand.css'
import './style.css'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
