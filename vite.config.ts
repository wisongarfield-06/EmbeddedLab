import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: { assetsInlineLimit: 8192, target: 'es2020', modulePreload: false }
})
