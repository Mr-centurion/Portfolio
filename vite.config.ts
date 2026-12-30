import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base:
    (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
      ?.DEPLOY_TARGET === 'gh-pages'
      ? '/Portfolio/'
      : '/',
  plugins: [react(), tailwindcss()],
})
