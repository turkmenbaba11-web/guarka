import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// GitHub Pages serves unknown SPA paths through 404.html. Restore only the
// approved admin route from that same-origin fallback parameter; never accept
// an arbitrary external redirect.
const fallbackPath = new URLSearchParams(window.location.search).get('__ghp')
if (fallbackPath) {
  const allowedAdminPaths = new Set(['/moytra1998', '/moytra1998/'])
  if (allowedAdminPaths.has(fallbackPath)) {
    window.history.replaceState(null, '', '/moytra1998')
  } else {
    window.history.replaceState(null, '', '/')
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>,
)
