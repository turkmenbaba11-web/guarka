import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GuArKa uses its custom domain at the site root.
export default defineConfig({
  base: '/',
  plugins: [react()],
})
