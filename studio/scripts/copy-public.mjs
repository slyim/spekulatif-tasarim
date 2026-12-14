import { cpSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '../..')
for (const path of ['assets/plates', 'audio', 'downloads', 'favicon.svg', 'fonts', 'gifs', 'images', 'sources']) {
  cpSync(resolve(root, path), resolve(root, 'studio/dist', path), { recursive: true })
}
