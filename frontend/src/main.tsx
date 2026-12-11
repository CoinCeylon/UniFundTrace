import { Buffer } from 'buffer'

const globalScope = globalThis as typeof globalThis & {
  Buffer: typeof Buffer
  global: typeof globalThis
}
globalScope.Buffer = Buffer
globalScope.global = globalThis

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@meshsdk/react/styles.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
