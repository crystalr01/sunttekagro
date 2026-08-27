import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    open: true,
    host: true,
    proxy: {
      '/api': 'http://localhost:5001'
    }
  },
  build: {
    target: 'es2015',
    chunkSizeWarningLimit: 1000,
  },
})
