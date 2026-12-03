import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  publicDir: false,
  plugins: [tailwindcss()],
  resolve: {
    alias: { '~': fileURLToPath(new URL('../src', import.meta.url)) },
  },
})
