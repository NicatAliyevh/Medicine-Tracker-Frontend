import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#111a15',
            color: '#e8f5e9',
            border: '1px solid #1e3022',
            fontFamily: "'DM Sans', sans-serif",
            borderRadius: '10px',
          },
          success: { iconTheme: { primary: '#4ade80', secondary: '#0a0f0d' } },
          error: { iconTheme: { primary: '#f87171', secondary: '#0a0f0d' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
