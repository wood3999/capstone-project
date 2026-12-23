import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import BoardUpload from './BoardUpload.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BoardUpload />
  </StrictMode>,
)
