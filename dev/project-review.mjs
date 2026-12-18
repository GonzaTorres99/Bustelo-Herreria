import { createReadStream, existsSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { resolve, sep } from 'node:path'

export function privateReviewEnabled() { return process.env.BUSTELO_REVISION_PRIVADA === '1' }

const prefix = '/__proyectos-local/'
const privatePath = /\/(?:\.(?:auditoria|preparacion)-proyectos-destacados|fotos herreria bustelo)(?:\/|$)/i

// Solo se instancia en el servidor de desarrollo, detrás del filtro de origen local.
/** @returns {import('vite').Plugin} */
export function projectReview() {
  const files = new Map()

  function variant(asset) {
    const path = realpathSync(asset.archivo_local)
    const directory = resolve('.preparacion-proyectos-destacados/images/proyectos')
    if (!path.startsWith(directory + sep) || !path.endsWith('.webp') || statSync(path).size !== asset.bytes) {
      throw new Error('Archivo de proyecto fuera del banco local o distinto del manifiesto.')
    }
    const src = prefix + path.slice(directory.length + 1).replaceAll(sep, '/')
    files.set(src, path)
    return { src, width: asset.ancho, height: asset.alto }
  }

  function projectData(item) {
    const photos = new Map(item.fotos.map(({ id, descripcion, variantes }) => [
      id, { id, alt: descripcion, ...variant(variantes.liviana), large: variant(variantes.calidad), rightsConfirmed: false },
    ]))
    function photo(id) {
      if (!photos.has(id)) throw new Error('Falta la foto ' + id + ' de ' + item.slug)
      return photos.get(id)
    }
    return {
      slug: item.slug, name: item.nombre, cover: photo(item.portada),
      alternateCover: photo(item.portada_alternativa), provisionalCover: item.portada_provisional,
      gallery: item.galeria.map(photo),
    }
  }

  return {
    name: 'project-local-review',
    apply: (_config, { command, mode }) => command === 'serve' || (command === 'build' && mode === 'revision-cliente' && process.env.BUSTELO_REVISION_PRIVADA === '1'),
    generateBundle() {
      for (const [url, file] of files) this.emitFile({ type: 'asset', fileName: url.slice(1), source: readFileSync(file) })
    },
    config() {
      const manifest = resolve('.auditoria-proyectos-destacados/manifiesto-optimizacion.json')
      if (!existsSync(manifest)) return
      const { proyectos } = JSON.parse(readFileSync(manifest, 'utf8').replace(/^\uFEFF/, ''))
      return { define: { __LOCAL_PROJECTS__: JSON.stringify(proyectos.map(projectData)) } }
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const url = request.url?.split('?')[0] ?? ''
        // Bloquear también solicitudes de módulos (?import) antes de la transformación de Vite.
        try {
          if (privatePath.test(decodeURIComponent(url).replaceAll('\\', '/'))) return response.writeHead(403).end()
        } catch {
          return response.writeHead(400).end()
        }
        if (!url.startsWith(prefix)) return next()
        response.setHeader('Cache-Control', 'private, no-store')
        response.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
        if (request.headers['sec-fetch-site'] === 'cross-site') return response.writeHead(403).end()
        const path = files.get(url)
        if (!path) return response.writeHead(404).end()
        response.setHeader('Content-Type', 'image/webp')
        const stream = createReadStream(path)
        stream.on('error', () => response.destroy())
        stream.pipe(response)
      })
    },
  }
}
