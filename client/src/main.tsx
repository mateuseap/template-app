import '@fontsource-variable/bricolage-grotesque'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import project from '../../project.json'
import { App } from './App'
import './style.css'

document.documentElement.style.setProperty('--hue', String(project.hue))
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
