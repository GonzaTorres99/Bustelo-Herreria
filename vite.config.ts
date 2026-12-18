import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { catalogReview, hasCatalog, staticClientReview } from './dev/catalog-review.mjs'
import { privateReviewEnabled, projectReview } from './dev/project-review.mjs'

export default defineConfig(({ command, mode, isPreview }) => {
  const dev = command === 'serve' && !isPreview
  const privateReview = command === 'build' && mode === 'revision-cliente' && privateReviewEnabled()
  const includeCatalog = command === 'build' && mode === 'revision-cliente' && hasCatalog()
  return {
    define: {
      __LOCAL_PROJECTS__: '[]',
      'import.meta.env.CATALOG_REVIEW_URL': JSON.stringify(
        includeCatalog ? '/__catalogo-local/trabajos.json' : dev ? '/__catalogo-local/trabajos' : '',
      ),
    },
    build: { outDir: mode === 'revision-cliente' ? '.dist-revision-cliente' : 'dist' },
    publicDir: dev ? 'public' : false,
    server: { host: '127.0.0.1', cors: false },
    // El filtro de loopback y origen de catalogReview precede a ambos bancos locales.
    plugins: [react(), tailwindcss(), catalogReview(), (dev || privateReview) && projectReview(), staticClientReview(includeCatalog)],
  }
})
