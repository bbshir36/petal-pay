import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { config as c } from './config/appConfig'
import './styles/variables.css'
import './styles/global.css'
const vars = {
  ...c.theme,
  frame: c.scanner.frame,
  bracket: c.scanner.bracket,
  thickness: c.scanner.thickness,
  'frame-radius': c.scanner.radius,
  darkness: c.scanner.darkness,
  'avatar-size': c.receiver.size,
  'avatar-color': c.receiver.color,
  panel: c.simulation.panel,
  'panel-text': c.simulation.text,
  spin: c.simulation.spinner,
  check: c.simulation.check,
  'offer-width': c.offers.width,
  'offer-radius': c.offers.radius,
  'offer-gap': c.offers.gap,
}
Object.entries(vars).forEach(([key, value]) =>
  document.documentElement.style.setProperty('--' + key, value),
)
document.documentElement.dataset.standalone = String(
  navigator.standalone === true ||
    matchMedia('(display-mode: standalone)').matches,
)
createRoot(document.getElementById('root')).render(<App />)
