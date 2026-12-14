import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'

// Dev server proxies /api to the backend so the browser sees one origin.
// The backend address comes from the repo-root .env (VITE_PROXY_TARGET); frontend/.env from older setups is still
// read, and a value set in the terminal still wins.
const repoRoot = fileURLToPath(new URL('..', import.meta.url))

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, repoRoot, 'VITE_'), ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env }
  return {
    plugins: [react(), tailwindcss()],
    build: { chunkSizeWarningLimit: 1000 }, // three.js hero chunk is lazy-loaded on Discover only
    server: {
      port: 5173,
      proxy: { '/api': env.VITE_PROXY_TARGET ?? 'http://127.0.0.1:8000' },
    },
  }
})
