import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves this project under /guarka/.
export default defineConfig({
  base: '/guarka/',
  plugins: [react()],
})
