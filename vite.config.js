import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative asset paths work on both the custom domain and the GitHub Pages project URL.
export default defineConfig({
  base: './',
  plugins: [react()],
})
