import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'

const ROOT_ASSET_PREFIXES = ['/sources/', '/downloads/', '/fonts/', '/gifs/', '/images/', '/audio/', '/assets/plates/']
const REPO_ROOT = path.resolve(__dirname, '..')

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.pdf': 'application/pdf',
  '.md': 'text/markdown; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.gif': 'image/gif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
}

function serveRepoRootAssets(): Plugin {
  const attachMiddleware = (middlewares: { use: Function }) => {
    middlewares.use((req: { url?: string }, res: any, next: Function) => {
      const rawUrl = req.url?.split('?')[0] ?? ''
      const isRootAsset =
        rawUrl === '/favicon.svg' ||
        ROOT_ASSET_PREFIXES.some((prefix) => rawUrl.startsWith(prefix))
      if (!isRootAsset) return next()

      const decoded = decodeURIComponent(rawUrl).replace(/^\/+/, '')
      const target = path.resolve(REPO_ROOT, decoded)
      if (!target.startsWith(REPO_ROOT + path.sep)) return next()

      if (fs.existsSync(target) && fs.statSync(target).isFile()) {
        const ext = path.extname(target).toLowerCase()
        res.setHeader('Content-Type', MIME_TYPES[ext] ?? 'application/octet-stream')
        fs.createReadStream(target).pipe(res)
        return
      }
      next()
    })
  }

  return {
    name: 'serve-repo-root-assets',
    configureServer(server) {
      attachMiddleware(server.middlewares)
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares)
    },
  }
}

export default defineConfig({
  plugins: [vue(), serveRepoRootAssets()],
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
  },
})
