import { createReadStream, existsSync, readFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'

const prefix = '/__catalogo-local/'
const stationReference = 'images/proyectos/estacion-la-plata/referencia-interior-01.jpg'
const localHosts = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])
const localAddresses = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])
const order = [
  'escalera-01', 'baranda-01', 'puerta-01', 'porton-01', 'parrilla-01',
  'baranda-02', 'puerta-02', 'baranda-03', 'escalera-02', 'parrilla-04',
  'baranda-04', 'puerta-03', 'parrilla-02', 'escalera-03', 'parrilla-03',
]
// F61 tiene un domicilio visible. El vínculo de F13 y F14 con F10 sigue en revisión.
const withheld = new Set(['F61', 'F13', 'F14'])

export function hasCatalog() {
  return existsSync(resolve('.preparacion-catalogo/inventario.json'))
}

function reviewData(root) {
  const directory = resolve(root, '.preparacion-catalogo')
  const inventory = resolve(directory, 'inventario.json')
  const files = new Map()
  if (!existsSync(inventory)) return { works: [], files }
  const { trabajos, fotografias } = JSON.parse(readFileSync(inventory, 'utf8').replace(/^\uFEFF/, ''))
  const copyFile = resolve(directory, 'descripciones.json')
  const descriptions = existsSync(copyFile) ? JSON.parse(readFileSync(copyFile, 'utf8').replace(/^\uFEFF/, '')) : {}
  const selected = new Map(fotografias.filter(photo =>
    photo.estado_seleccion === 'seleccionada_editorial' && !withheld.has(photo.id)
  ).map(photo => [photo.id, photo]))

  function photoData(id) {
    const item = selected.get(id)
    if (!item) return null
    function variant(type) {
      const asset = item.variantes.find(variant => variant.tipo === type)
      if (!asset) return undefined
      const path = resolve(directory, asset.archivo_optimizado)
      if (!path.startsWith(resolve(directory, 'imagenes') + sep) || !path.endsWith('.webp')) {
        throw new Error('Derivado de catálogo fuera del directorio de imágenes.')
      }
      const src = prefix + id + '-' + type + '.webp'
      files.set(src, path)
      return { src, width: asset.ancho, height: asset.alto }
    }
    const cover = variant('catalogo')
    if (!cover) throw new Error('Falta la variante de catálogo de ' + id)
    return { ...cover, large: variant('ampliada'), alt: item.texto_alternativo_provisional,
      framing: 'contain', publication: 'pending' }
  }

  const works = order.flatMap(id => {
    const item = trabajos.find(work => work.id === id)
    if (!item) return []
    const cover = photoData(item.foto_principal_id)
    if (!cover) return []
    const description = descriptions[id]
    return [{ id, title: item.titulo_provisional, category: item.categoria, cover, description,
      photos: item.fotos_complementarias_ids.map(photoData).filter(Boolean),
      review: 'provisional', publication: 'pending' }]
  })
  return { works, files }
}

/** @returns {import('vite').Plugin} */
export function staticClientReview(includeCatalog) {
  return {
    name: 'client-static-review',
    apply: (_config, { command, mode }) => command === 'build' && ['revision', 'revision-cliente'].includes(mode),
    generateBundle() {
      // Única referencia pública del prototipo en ambos modos de revisión.
      this.emitFile({ type: 'asset', fileName: stationReference, source: readFileSync(resolve('public', stationReference)) })
      if (!includeCatalog) return
      const { works, files } = reviewData(process.cwd())
      if (works.length === 0) this.error('No hay trabajos locales para compilar la revisión del cliente.')
      this.emitFile({ type: 'asset', fileName: prefix.slice(1) + 'trabajos.json', source: JSON.stringify(works) })
      for (const [url, path] of files) {
        this.emitFile({ type: 'asset', fileName: url.slice(1), source: readFileSync(path) })
      }
    },
  }
}

/** @returns {import('vite').Plugin} */
export function catalogReview() {
  return {
    name: 'catalog-local-review',
    apply: 'serve',
    config(config) {
      // En Windows el proyecto y la carpeta de originales tienen el mismo nombre.
      const originals = resolve(config.root ?? '.', 'bustelo herreria').replaceAll(sep, '/')
      return { server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**',
        '**/.preparacion-catalogo/**', '**/.auditoria-proyectos-destacados/**',
        '**/.preparacion-proyectos-destacados/**', '**/public/fotos herreria bustelo/**', originals + '/**'] } } }
    },
    configureServer(server) {
      if (!localHosts.has(server.config.server.host)) {
        throw new Error('La revisión fotográfica requiere un servidor de desarrollo en loopback.')
      }
      let data
      server.middlewares.use((request, response, next) => {
        const host = request.headers.host ?? ''
        const origin = request.headers.origin
        if (!localAddresses.has(request.socket.remoteAddress) ||
            !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host) ||
            (origin && origin !== 'http://' + host && origin !== 'https://' + host)) {
          response.writeHead(403).end()
          return
        }
        const url = request.url?.split('?')[0]
        if (!url?.startsWith(prefix)) return next()
        response.setHeader('Cache-Control', 'private, no-store')
        response.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
        if (request.headers['sec-fetch-site'] === 'cross-site') {
          response.writeHead(403).end()
          return
        }
        data ??= reviewData(server.config.root)
        if (url === prefix + 'trabajos') {
          response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(data.works))
          return
        }
        const path = data.files.get(url)
        if (!path) return response.writeHead(404).end()
        response.setHeader('Cache-Control', 'private, max-age=300')
        response.setHeader('Content-Type', 'image/webp')
        const stream = createReadStream(path)
        stream.on('error', () => response.destroy())
        stream.pipe(response)
      })
    },
  }
}
