import fs from 'node:fs'
import path from 'node:path'

const studioDir = path.resolve(import.meta.dirname, '..')
const distDir = path.join(studioDir, 'dist')
const repoRoot = path.resolve(studioDir, '..')

const distIndex = path.join(distDir, 'index.html')
if (!fs.existsSync(distIndex)) {
  throw new Error(`Missing build output: ${distIndex}`)
}

fs.copyFileSync(distIndex, path.join(repoRoot, 'index.html'))

const targetAssets = path.join(repoRoot, 'assets')
fs.rmSync(targetAssets, { recursive: true, force: true })
fs.cpSync(path.join(distDir, 'assets'), targetAssets, { recursive: true })

const distImages = path.join(distDir, 'images')
if (fs.existsSync(distImages)) {
  const targetImages = path.join(repoRoot, 'images')
  fs.rmSync(targetImages, { recursive: true, force: true })
  fs.cpSync(distImages, targetImages, { recursive: true })
}

console.log('Synced studio/dist -> repo root (index.html, assets/' + (fs.existsSync(distImages) ? ', images/' : '') + ').')
