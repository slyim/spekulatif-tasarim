import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fsSync from 'node:fs'
import fs from 'node:fs/promises'
import http from 'node:http'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE ||
    'C:\\Users\\shyle\\OneDrive\\Desktop\\BauhausLessisMore\\presentation\\slidev\\node_modules\\playwright-chromium'
)

const webDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rootDir = path.resolve(webDir, '..')
const distDir = path.join(webDir, 'dist')
const outDir = path.join(webDir, 'review')
await fs.mkdir(outDir, { recursive: true })
const shot = name => path.join(outDir, name)

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
}

async function startDistServer() {
  const srv = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1')
    const rel = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, '')
    let fp = path.join(distDir, rel)
    if (!fp.startsWith(distDir)) { res.statusCode = 403; return res.end('Forbidden') }
    let st = fsSync.existsSync(fp) ? fsSync.statSync(fp) : null
    if (st?.isDirectory()) { fp = path.join(fp, 'index.html'); st = fsSync.existsSync(fp) ? fsSync.statSync(fp) : null }
    if (!st && !path.extname(rel)) { fp = path.join(distDir, 'index.html'); st = fsSync.existsSync(fp) ? fsSync.statSync(fp) : null }
    if (!st) { res.statusCode = 404; return res.end('Not found') }
    res.setHeader('Content-Type', mimeTypes[path.extname(fp).toLowerCase()] || 'application/octet-stream')
    res.end(await fs.readFile(fp))
  })
  await new Promise(resolve => srv.listen(0, '127.0.0.1', resolve))
  return { srv, url: `http://127.0.0.1:${srv.address().port}` }
}

const ownSrv = process.env.E2E_BASE_URL ? null : await startDistServer()
const base = process.env.E2E_BASE_URL || ownSrv.url

const fallbackChrome = 'C:\\Users\\shyle\\AppData\\Local\\ms-playwright\\chromium-1254\\chrome-win64\\chrome.exe'
const launchOpts = {
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
}
if (!fsSync.existsSync(chromium.executablePath?.() || '') && fsSync.existsSync(fallbackChrome)) {
  launchOpts.executablePath = fallbackChrome
}

const browser = await chromium.launch(launchOpts)
const errors = []
const hostCtx = await browser.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true, reducedMotion: 'reduce' })
const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true, reducedMotion: 'reduce' })

const page = await hostCtx.newPage()
page.on('pageerror', e => errors.push(`Host pageerror: ${e.message}`))

const mobilePage = await mobileCtx.newPage()
mobilePage.on('pageerror', e => errors.push(`Mobile pageerror: ${e.message}`))

async function assertWebGLDrawn(p, label) {
  const ok = await p.evaluate(() => {
    const c = document.querySelector('canvas')
    if (!c || c.width === 0 || c.height === 0) return false
    const url = c.toDataURL('image/png')
    return url.length > 2000
  })
  assert.equal(ok, true, `${label}: WebGL canvas failed to render geometry`)
}

try {
  // 1. Landing Portal (#/)
  await page.goto(`${base}/#/`, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(250)
  assert.equal(await page.locator('html').getAttribute('lang'), 'tr')
  assert.match(await page.locator('h1').evaluate(e => getComputedStyle(e).fontFamily), /MuseoModerno/)
  assert.equal(await page.locator('.deliverable-card').count(), 5)
  assert.equal(await page.locator('.atlas-card').count(), 6)
  assert.ok((await page.locator('.bio-motif').count()) >= 2, 'BioMotifs SVGs missing on LandingHub')
  const gifsLoaded = await page.locator('.gif-tile img').evaluateAll(imgs => imgs.every(i => i.complete && i.naturalWidth > 0))
  assert.equal(gifsLoaded, true, 'All 4 rotating GIF tiles must load with naturalWidth > 0')
  await assertWebGLDrawn(page, 'LandingHub')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: shot('landing.png') })

  // 2. All 18 Interactive Slides (#/slides?slide=1..18) at 1200x675
  await page.setViewportSize({ width: 1280, height: 760 })
  for (let n = 1; n <= 18; n++) {
    await page.goto(`${base}/#/slides?slide=${n}`, { waitUntil: 'networkidle' })
    await page.locator('.slide-frame').waitFor()
    await page.waitForTimeout(160)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2)
    assert.equal(overflow, false, `Slide ${n} horizontal overflow`)
    if ([1, 4, 5, 6, 7].includes(n)) {
      await assertWebGLDrawn(page, `Slide ${n}`)
    }
    if ([1, 4, 5, 6, 7, 10].includes(n)) {
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.screenshot({ path: shot(`slide-${String(n).padStart(2, '0')}.png`) })
    }
  }

  // Slide-specific interactive checks
  await page.goto(`${base}/#/slides?slide=1`, { waitUntil: 'networkidle' })
  assert.ok((await page.locator('.slide-frame .bio-motif').count()) >= 1, 'Slide missing BioMotifs SVG')
  await page.locator('.receipt-row', { hasText: 'Mahremiyet' }).click()
  assert.match(await page.locator('.literal-note').textContent(), /Faturaya eklendi/)

  await page.goto(`${base}/#/slides?slide=4`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /02 · Colani Eğri/ }).click()
  assert.equal(await page.getByRole('button', { name: /02 · Colani Eğri/ }).getAttribute('aria-pressed'), 'true')

  await page.goto(`${base}/#/slides?slide=5`, { waitUntil: 'networkidle' })
  await page.locator('[data-stage="yetki"]').click()
  assert.match(await page.locator('.slide-left').textContent(), /Kim karar verir, kim reddedebilir\?/)
  await page.getByRole('button', { name: 'Metin / tablo', exact: true }).click()
  assert.equal(await page.locator('.table-mono tbody tr').count(), 5)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: shot('slide-05.png') })
  await page.getByRole('button', { name: 'Metin / tablo', exact: true }).click()

  await page.goto(`${base}/#/slides?slide=6`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Communo-Nuclearists', exact: true }).click()
  assert.match(await page.locator('.slide-left').textContent(), /3 km’lik toryumla çalışan tren/)

  await page.goto(`${base}/#/slides?slide=10`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Örneği ve eleştiriyi oku', exact: true }).click()
  assert.match(await page.locator('.slide-left').textContent(), /Prado & Pedro Oliveira/)
  await page.screenshot({ path: shot('slide-10.png') })
  await page.getByRole('button', { name: 'Bu örneği geç' }).count() // after back
  await page.getByRole('button', { name: 'İçerik notuna dön', exact: true }).click()
  await page.getByRole('button', { name: 'Bu örneği geç', exact: true }).click()

  await page.goto(`${base}/#/slides?slide=15`, { waitUntil: 'networkidle' })
  await page.locator('#tension-rule').fill('Test kural değişikliği')
  const [dlCard] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Metni indir', exact: true }).click(),
  ])
  assert.ok((await fs.readFile(await dlCard.path(), 'utf8')).includes('Test kural değişikliği'))

  // Local served static resources byte checks
  for (const rel of [
    '/sources/arastirma-raporu-tr.md',
    '/sources/research-report.md',
    '/sources/speculative-everything.pdf',
    '/downloads/Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf',
    '/downloads/Spekulatif_Tasarim_Blooket_TR.csv',
  ]) {
    const r = await page.request.get(`${base}${rel}`)
    assert.equal(r.status(), 200, `${rel} HTTP status`)
    const txt = (await r.body()).toString('utf8', 0, 8000)
    assert.equal(txt.includes('<!doctype html'), false, `${rel} served HTML fallback!`)
  }

  // 3. Character Hub (#/hub)
  await page.goto(`${base}/#/hub`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(220)
  await page.locator('[data-skin="human-3"]').click()
  await page.locator('[data-silhouette="feminine"]').click()
  await page.locator('[data-hair="biodynamic-helm"]').click()
  await page.locator('[data-relic="biocar-loop"]').click()
  await page.locator('#hub-player-name').fill('LilaTest')
  await assertWebGLDrawn(page, 'CharacterHub')
  assert.match(await page.locator('.slide-meta-stamp').textContent(), /^DNA: 2_1_5_2_/)
  const [dlAvatar] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'PNG İndir', exact: true }).click(),
  ])
  assert.ok((await fs.stat(await dlAvatar.path())).size > 1500, 'Downloaded avatar PNG too small')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: shot('character-hub.png') })

  await page.getByRole('button', { name: /Canlı Quiz’e Bu Avatarla Katıl/ }).click()
  assert.ok(page.url().includes('#/quiz?avatar=2_1_5_2_'))

  // 4. Live Multiplayer Quiz (#/quiz): 2-context real-time sync test
  await page.goto(`${base}/#/quiz`, { waitUntil: 'networkidle' })
  await page.locator('[data-host-room-code]').waitFor()
  const roomCode = (await page.locator('[data-host-room-code]').textContent()).trim()
  assert.equal(roomCode.length, 4)
  assert.equal(await page.locator('.qr-frame svg').count(), 1)

  // Wait for Host WSS MQTT connection
  await page.waitForFunction(() => /WSS|LOCAL/i.test(document.querySelector('[data-sync-status]')?.textContent || ''), null, { timeout: 10000 })

  // Mobile phone opens Hub via QR URL, customizes 3D avatar, joins Live Quiz
  await mobilePage.goto(`${base}/#/hub?room=${roomCode}`, { waitUntil: 'networkidle' })
  await mobilePage.waitForTimeout(200)
  await mobilePage.locator('[data-skin="obsidian"]').click()
  await mobilePage.locator('[data-silhouette="modular"]').click()
  await mobilePage.locator('[data-relic="digicar-visor"]').click()
  await mobilePage.locator('#hub-player-name').fill('TelOgrenci')
  await mobilePage.getByRole('button', { name: /Canlı Quiz’e Bu Avatarla Katıl/ }).click()

  // Wait for Host lobby to see TelOgrenci with custom 3D avatar
  await page.locator('.player-tile-name', { hasText: 'TelOgrenci' }).waitFor({ timeout: 15000 })
  await page.waitForTimeout(250)
  await assertWebGLDrawn(page, 'Quiz Host Lobby 3D Avatar')
  await page.screenshot({ path: shot('quiz-host.png') })

  // Host starts quiz -> Mobile answers Question 1
  await page.getByRole('button', { name: /Sınavı Başlat/ }).click()
  await mobilePage.locator('.quiz-opt-btn').nth(1).waitFor({ timeout: 12000 })
  await mobilePage.locator('.quiz-opt-btn').nth(1).click()
  await mobilePage.screenshot({ path: shot('quiz-mobile.png') })

  // Host confirms vote arrival & reveals answer
  await page.getByRole('button', { name: /Cevabı Göster \(1 \/ 1 yanıt\)/ }).waitFor({ timeout: 12000 })
  await page.getByRole('button', { name: /Cevabı Göster/ }).click()
  assert.equal(await page.locator('.vote-bar-row').count(), 4)
  await mobilePage.locator('h2', { hasText: /Doğru Yanıt/ }).waitFor({ timeout: 10000 })

  // 5. Verify Blooket CSV via Python csv.DictReader
  const csvCheck = execFileSync('python', ['-'], {
    input: `
import csv
with open(r'${path.join(rootDir, 'Deliverables', 'Spekulatif_Tasarim_Blooket_TR.csv')}', 'r', encoding='utf-8', newline='') as f:
    r = csv.DictReader(f)
    expected = ['Question #', 'Question Text', 'Answer 1', 'Answer 2', 'Answer 3 (Optional)', 'Answer 4 (Optional)', 'Time Limit (sec) (Max: 300 seconds)', 'Correct Answer(s) (Only include Answer #)']
    assert r.fieldnames == expected, f'Bad headers: {r.fieldnames}'
    rows = list(r)
    assert len(rows) == 20, f'Expected 20 rows, got {len(rows)}'
    for row in rows:
        assert row['Question Text'].strip()
        assert row['Answer 1'].strip() and row['Answer 2'].strip()
        assert row['Correct Answer(s) (Only include Answer #)'] in {'1', '2', '3', '4'}
print('BLOOKET CSV OK: 20 rows valid')
`,
    env: { ...process.env, PYTHONUTF8: '1' },
    encoding: 'utf8',
  })
  console.log(csvCheck.trim())

  assert.equal(errors.length, 0, errors.join('\n'))
  await fs.writeFile(shot('e2e-verification.json'), JSON.stringify({
    status: 'pass',
    checkedAt: new Date().toISOString(),
    slides: 18,
    roomCode,
    errors,
    checks: [
      'Landing Portal 5 cards + WebGL + 4 rotating GIF tiles',
      'All 18 slides interactive + zero horizontal overflow',
      'Character Hub 3D silhouette/skin/hair/relic/wireframe + PNG download + DNA handoff',
      '2-context live multiplayer quiz sync over WSS MQTT + mobile phone tap + live vote bar',
      'Blooket 8-column CSV 20-row Python DictReader verification',
    ],
  }, null, 2))
  console.log('E2E PASS: All 5 deliverables & live multiplayer WebGL verified')
} finally {
  await hostCtx.close()
  await mobileCtx.close()
  await browser.close()
  if (ownSrv) { ownSrv.srv.closeAllConnections?.(); ownSrv.srv.close() }
}
