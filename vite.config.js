import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  define: {
    global: 'globalThis',   // ← esto soluciona el error "global is not defined"
  },
  // "npm run preview": la web compilada llama a /auth en su propia dirección, como en Vercel
  preview: {
    proxy: { '/auth': { target: loadEnv(mode, ".").VITE_API_URL || 'http://localhost:8080' } },
  },
}))
