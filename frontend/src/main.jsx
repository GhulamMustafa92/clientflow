import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AiBot from './components/AiBot.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <AiBot/>
  </StrictMode>,
)
