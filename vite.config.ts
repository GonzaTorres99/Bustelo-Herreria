import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { catalogReview, staticCatalogReview } from './dev/catalog-review.mjs'

export default defineConfig(({ command, mode, isPreview }) => ({
  define: {
    'import.meta.env.CATALOG_REVIEW_URL': JSON.stringify(
      command === 'build' && mode === 'revision-cliente' ? '/__catalogo-local/trabajos.json'
        : command === 'serve' && !isPreview ? '/__catalogo-local/trabajos' : '',
    ),
  },
  build: { outDir: mode === 'revision-cliente' ? '.dist-revision-cliente' : 'dist' },
  // public/ contiene referencias internas. Los recursos publicables se importan desde src/assets.
  publicDir: command === 'serve' || mode === 'revision' ? 'public' : false,
  server: {
    host: '127.0.0.1',
    cors: false,
  },
  plugins: [react(), tailwindcss(), catalogReview(), staticCatalogReview()],
}))
