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
fs.mkdirSync(targetAssets, { recursive: true })
for (const entry of fs.readdirSync(targetAssets, { withFileTypes: true })) {
  if (entry.isFile()) {
    fs.rmSync(path.join(targetAssets, entry.name), { force: true })
  }
}
for (const entry of fs.readdirSync(path.join(distDir, 'assets'), { withFileTypes: true })) {
  const src = path.join(distDir, 'assets', entry.name)
  const dst = path.join(targetAssets, entry.name)
  if (entry.isDirectory()) {
    fs.cpSync(src, dst, { recursive: true })
  } else {
    fs.copyFileSync(src, dst)
  }
}

const distImages = path.join(distDir, 'images')
if (fs.existsSync(distImages)) {
  const targetImages = path.join(repoRoot, 'images')
  fs.rmSync(targetImages, { recursive: true, force: true })
  fs.cpSync(distImages, targetImages, { recursive: true })
}

console.log('Synced studio/dist -> repo root (index.html, assets/ preserving assets/plates/' + (fs.existsSync(distImages) ? ', images/' : '') + ').')
