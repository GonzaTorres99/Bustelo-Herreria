import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { catalogReview } from './dev/catalog-review.mjs'

export default defineConfig(({ command, mode, isPreview }) => ({
  define: { 'import.meta.env.LOCAL_CATALOG_REVIEW': command === 'serve' && !isPreview },
  // public/ contiene referencias internas. Los recursos publicables se importan desde src/assets.
  publicDir: command === 'serve' || mode === 'revision' ? 'public' : false,
  server: {
    host: '127.0.0.1',
    cors: false,
  },
  plugins: [react(), tailwindcss(), catalogReview()],
}))
