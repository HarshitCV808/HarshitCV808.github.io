import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { resolve } from 'node:path'

// A plain multi-page site, not a single-page app: GitHub Pages serves each page as a
// real file (200) and 404.html for every missing path with a true 404 status.
const page = (p) => resolve(import.meta.dirname, p)

export default defineConfig({
  plugins: [react()],
  appType: 'mpa', // dev server: no SPA fallback that would answer unknown paths with 200
  build: {
    rollupOptions: {
      input: {
        home: page('index.html'),
        register: page('register/index.html'),
        about: page('about/index.html'),
        lost: page('404.html'),
      },
    },
  },
})
