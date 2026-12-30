import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// GitHub Pages serves unknown SPA paths through 404.html. Restore only
// explicitly allowed first-party routes from the same-origin fallback parameter.
const fallbackPath = new URLSearchParams(window.location.search).get('__ghp')
if (fallbackPath) {
  const cleanPath = fallbackPath.replace(/\/+$/, '') || '/'
  const allowedAppPaths = new Set([
    '/moytra1998',
    '/sellers',
    '/seller-faq',
    '/seller-rules',
    '/refunds',
    '/contacts',
    '/platform-rules',
    '/guarka',
    '/guarka/moytra1998',
    '/guarka/sellers',
    '/guarka/seller-faq',
    '/guarka/seller-rules',
    '/guarka/refunds',
    '/guarka/contacts',
    '/guarka/platform-rules',
  ])
  if (allowedAppPaths.has(cleanPath)) {
    window.history.replaceState(null, '', cleanPath)
  } else {
    window.history.replaceState(null, '', '/')
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>,
)
