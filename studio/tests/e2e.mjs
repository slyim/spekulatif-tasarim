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
const outDir = path.join(rootDir, '.impeccable', 'review')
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
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
}

async function startDistServer() {
  const srv = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1')
    const rel = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, '')
    let fp = path.resolve(rootDir, rel)
    if (!fp.startsWith(rootDir)) { res.statusCode = 403; return res.end('Forbidden') }
    let st = fsSync.existsSync(fp) ? fsSync.statSync(fp) : null
    if (st?.isDirectory()) { fp = path.join(fp, 'index.html'); st = fsSync.existsSync(fp) ? fsSync.statSync(fp) : null }
    if (!st && !path.extname(rel)) { fp = path.join(rootDir, 'index.html'); st = fsSync.existsSync(fp) ? fsSync.statSync(fp) : null }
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
page.on('pageerror', e => errors.push(`Desktop pageerror: ${e.message}`))

const mobilePage = await mobileCtx.newPage()
mobilePage.on('pageerror', e => errors.push(`Mobile pageerror: ${e.message}`))

async function assertNoOverflow(p, label, maxWidth = null) {
  const metrics = await p.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }))
  const limit = maxWidth ?? (metrics.innerWidth + 2)
  assert.ok(
    metrics.scrollWidth <= limit,
    `${label}: horizontal overflow (${metrics.scrollWidth}px > ${limit}px)`
  )
}

async function assertWebGLDrawn(p, label) {
  const ok = await p.evaluate(() => {
    const preferred = Array.from(document.querySelectorAll('.specimen-port canvas'))
    const candidates = preferred.length ? preferred : Array.from(document.querySelectorAll('canvas'))
    return candidates.some(c => {
      if (c.width === 0 || c.height === 0) return false
      try {
        return c.toDataURL('image/png').length > 2000
      } catch {
        return false
      }
    })
  })
  assert.equal(ok, true, `${label}: WebGL canvas failed to render geometry`)
}

async function assertAllVisibleImagesLoaded(p, label, requiredSrcFragments = []) {
  // Scroll through the document once so loading="lazy" images decode cleanly
  await p.evaluate(async () => {
    const step = Math.max(400, window.innerHeight)
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo(0, y)
      await new Promise(r => setTimeout(r, 80))
    }
    window.scrollTo(0, 0)
  })
  await p.waitForTimeout(250)
  const report = await p.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img')).filter(img => {
      const style = getComputedStyle(img)
      const rect = img.getBoundingClientRect()
      return style.display !== 'none' && style.visibility !== 'hidden' && (rect.width > 0 || rect.height > 0)
    })
    return imgs.map(img => ({
      src: img.getAttribute('src') || img.src,
      complete: img.complete,
      naturalWidth: img.naturalWidth,
    }))
  })
  assert.ok(report.length > 0, `${label}: expected visible <img> elements`)
  const broken = report.filter(i => !i.complete || i.naturalWidth <= 0)
  assert.equal(broken.length, 0, `${label}: broken images: ${broken.map(b => b.src).join(', ')}`)
  for (const frag of requiredSrcFragments) {
    assert.ok(
      report.some(i => i.src.includes(frag)),
      `${label}: missing required loaded image matching "${frag}"`
    )
  }
  return report
}

try {
  // 1. Landing Portal (#/)
  await page.goto(`${base}/#/`, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(250)
  assert.equal(await page.locator('html').getAttribute('lang'), 'tr')
  assert.match(await page.locator('h1').first().evaluate(e => getComputedStyle(e).fontFamily), /Exo 2/)
  await assertNoOverflow(page, 'LandingHub desktop')

  await assertAllVisibleImagesLoaded(page, 'LandingHub', [
    'ytu-logo.svg',
    'figure-earth.png',
    'figure-orbital.png',
    'figure-lunar.png',
    'figure-martian.png',
    'lineage-orbital.png',
    'lineage-lunar.png',
    'lineage-martian.png',
    'lineage-deepspace.png',
    'lineage-genship.png',
    'lineage-habitat.png',
  ])

  // Hero figure selection telemetry updates
  for (const [btnLabel, expectedName] of [
    ['Dünya 1G', /DÜNYA İNSANI/i],
    ['Ay 1/6G', /AY İNSANI/i],
    ['Mars 3/8G', /MARS İNSANI/i],
    ['Yörünge 0G', /YÖRÜNGE İNSANI/i],
  ]) {
    await page.locator('.figure-select-btn', { hasText: btnLabel }).click()
    assert.match((await page.locator('.target-console-name').textContent()) || '', expectedName)
  }

  await assertWebGLDrawn(page, 'LandingHub 3D workbench')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: shot('landing.png') })

  // 2. All 18 Interactive Slides (#/slides?slide=1..18)
  await page.setViewportSize({ width: 1280, height: 760 })
  for (let n = 1; n <= 18; n++) {
    await page.goto(`${base}/#/slides?slide=${n}`, { waitUntil: 'networkidle' })
    await page.locator('.slide-frame').waitFor()
    await page.waitForTimeout(160)
    await assertNoOverflow(page, `Slide ${n}`)
    if ([1, 4, 5, 6, 7].includes(n)) {
      await assertWebGLDrawn(page, `Slide ${n}`)
    }
    if ([1, 4, 5, 6, 7, 10, 16].includes(n)) {
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.screenshot({ path: shot(`slide-${String(n).padStart(2, '0')}.png`) })
    }
  }

  // Slide-specific interactive checks
  await page.goto(`${base}/#/slides?slide=1`, { waitUntil: 'networkidle' })
  await page.locator('.receipt-row', { hasText: 'Mahremiyet' }).click()
  assert.match((await page.locator('.literal-note').textContent()) || '', /Faturaya eklendi/)

  await page.goto(`${base}/#/slides?slide=4`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /02 · Colani Biyodinamik/ }).click()
  assert.equal(await page.getByRole('button', { name: /02 · Colani Biyodinamik/ }).getAttribute('aria-pressed'), 'true')

  await page.goto(`${base}/#/slides?slide=5`, { waitUntil: 'networkidle' })
  await page.locator('[data-stage="yetki"]').click()
  assert.match((await page.locator('.slide-left').textContent()) || '', /Kim karar verir, kim reddedebilir\?/)
  await page.getByRole('button', { name: 'Metin / tablo', exact: true }).click()
  assert.equal(await page.locator('.table-mono tbody tr').count(), 5)
  await page.getByRole('button', { name: 'Metin / tablo', exact: true }).click()

  await page.goto(`${base}/#/slides?slide=6`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Communo-Nuclearists', exact: true }).click()
  assert.match((await page.locator('.slide-left').textContent()) || '', /3 km’lik toryumla çalışan tren/)

  await page.goto(`${base}/#/slides?slide=10`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Örneği ve eleştiriyi oku', exact: true }).click()
  assert.match((await page.locator('.slide-left').textContent()) || '', /Prado & Pedro Oliveira/)
  await page.getByRole('button', { name: 'İçerik notuna dön', exact: true }).click()
  await page.getByRole('button', { name: 'Bu örneği geç', exact: true }).click()

  await page.goto(`${base}/#/slides?slide=15`, { waitUntil: 'networkidle' })
  await page.locator('#tension-rule').fill('Test kural değişikliği')
  const [dlCard] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Metni indir', exact: true }).click(),
  ])
  assert.ok((await fs.readFile(await dlCard.path(), 'utf8')).includes('Test kural değişikliği'))

  await page.goto(`${base}/#/slides?slide=16`, { waitUntil: 'networkidle' })
  assert.equal(await page.getByRole('button', { name: /Uzay İnsanları Stüdyosu/ }).count(), 1)
  assert.equal(await page.getByRole('button', { name: /İsteğe Bağlı Canlı Quiz/ }).count(), 1)
  assert.equal(await page.locator('.slide16-qr svg').count(), 1)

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

  // 3. Spaceborne Humans Studio (#/spaceborne) & backward-compatible #/hub alias
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(`${base}/#/spaceborne`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(260)
  await assertNoOverflow(page, 'Spaceborne desktop')
  const spaceborneImgs = await assertAllVisibleImagesLoaded(page, 'Spaceborne')
  await assertWebGLDrawn(page, 'Spaceborne 3D stage')

  const spaceborneAudit = await page.evaluate(() => {
    const text = document.body.innerText
    const imgSrcs = Array.from(document.querySelectorAll('img')).map(i => i.getAttribute('src') || i.src)
    const countMatches = patterns => patterns.filter(re => re.test(text)).length
    return {
      h1: (document.querySelector('h1')?.textContent || '').trim(),
      pressuresMatched: countMatches([
        /mikro\s*yerçekimi|microgravity/i,
        /radyasyon|radiation/i,
        /kapalı\s*(ortam|çevre)|closed\s*env/i,
        /patojen|pathogen/i,
        /farklı\s*yerçekimi|different\s*gravity/i,
      ]),
      lineageImgs: new Set(imgSrcs.filter(s => /lineage-/.test(s))).size,
      lineageText: countMatches([
        /yörünge\s*insan|orbital\s*human/i,
        /ay\s*insan|lunar\s*human/i,
        /mars\s*insan|martian\s*human/i,
        /derin\s*uzay|deep\s*space/i,
        /kuşak\s*gemi|generation\s*ship/i,
        /yapay\s*habitat|artificial\s*habitat/i,
      ]),
      featureImgs: new Set(imgSrcs.filter(s => /feature-/.test(s))).size,
      featureText: countMatches([
        /göz|eyes/i,
        /deri|cilt|skin/i,
        /kemik|iskelet|bone/i,
        /kulak|denge|ear/i,
        /beden\s*oran|vücut\s*oran|oranlar|body\s*proportion/i,
        /saç|hair/i,
      ]),
      habitatImgs: new Set(imgSrcs.filter(s => /habitat-/.test(s))).size,
      habitatText: countMatches([
        /yörünge\s*(habitat|istasyon)|orbital\s*habitat/i,
        /ay\s*(kent|şehir|yerleşim)|lunar\s*cit/i,
        /mars\s*(yerleşim|koloni)|martian\s*settlement/i,
        /kuşak\s*gemi|generation\s*ship/i,
        /yapay\s*habitat|artificial\s*habitat/i,
      ]),
    }
  })

  assert.ok(spaceborneAudit.pressuresMatched >= 5, `Spaceborne pressures < 5 (got ${spaceborneAudit.pressuresMatched})`)
  assert.ok(Math.max(spaceborneAudit.lineageImgs, spaceborneAudit.lineageText) >= 6, `Spaceborne lineages < 6 (imgs=${spaceborneAudit.lineageImgs}, text=${spaceborneAudit.lineageText})`)
  assert.ok(Math.max(spaceborneAudit.featureImgs, spaceborneAudit.featureText) >= 6, `Spaceborne macro features < 6 (imgs=${spaceborneAudit.featureImgs}, text=${spaceborneAudit.featureText})`)
  assert.ok(Math.max(spaceborneAudit.habitatImgs, spaceborneAudit.habitatText) >= 5, `Spaceborne habitats < 5 (imgs=${spaceborneAudit.habitatImgs}, text=${spaceborneAudit.habitatText})`)
  assert.ok(spaceborneImgs.length >= 1, 'Spaceborne image panels missing')

  // Verify Dünya Bugün 1.00G baseline calibration returns exact 172 cm / 0.0 cm / %100
  await page.locator('.sb-anthro-item', { hasText: 'Dünya Bugün' }).click()
  const earthReadoutText = (await page.locator('.sb-live-readouts').textContent()) || ''
  assert.match(earthReadoutText, /172 cm/)
  assert.match(earthReadoutText, /%100/)

  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: shot('spaceborne.png') })

  // Backward-compatible #/hub alias
  await page.goto(`${base}/#/hub`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(200)
  await assertNoOverflow(page, 'Spaceborne #/hub alias')
  await assertWebGLDrawn(page, 'Spaceborne #/hub alias')
  assert.equal((await page.locator('h1').first().textContent())?.trim(), spaceborneAudit.h1)

  // 4. Live Quiz (#/quiz) — Host room creation & Solo flow
  await page.goto(`${base}/#/quiz`, { waitUntil: 'networkidle' })
  await page.locator('[data-host-room-code]').waitFor()
  const roomCode = (await page.locator('[data-host-room-code]').textContent()).trim()
  assert.equal(roomCode.length, 4)
  assert.equal(await page.locator('.qr-frame svg').count(), 1)
  assert.match((await page.locator('.quiz-shell').textContent()) || '', /#\/quiz\?role=player&room=/)
  await assertNoOverflow(page, 'Quiz Host desktop')
  await page.screenshot({ path: shot('quiz-host.png') })

  await page.getByRole('button', { name: 'Tek Başına Oyna', exact: true }).click()
  await page.locator('.quiz-opt-btn').first().waitFor()
  assert.equal(await page.locator('.quiz-opt-btn').count(), 4)
  await assertWebGLDrawn(page, 'Quiz Solo 3D specimen')
  await page.locator('.quiz-opt-btn').first().click()
  await page.getByRole('button', { name: /Sonraki Soru/ }).waitFor()
  await assertNoOverflow(page, 'Quiz Solo desktop')
  await page.screenshot({ path: shot('quiz-solo.png') })
  await page.getByRole('button', { name: /Sonraki Soru/ }).click()
  assert.match((await page.locator('.quiz-question-meta').textContent()) || '', /2\/12/)

  // 5. Mobile 390x844 responsive overflow & render verification
  for (const [route, file] of [
    ['/#/', 'mobile-landing.png'],
    ['/#/spaceborne', 'mobile-spaceborne.png'],
    ['/#/slides?slide=1', 'mobile-slide-01.png'],
    ['/#/quiz', 'mobile-quiz.png'],
  ]) {
    await mobilePage.goto(`${base}${route}`, { waitUntil: 'networkidle' })
    await mobilePage.waitForTimeout(200)
    await assertNoOverflow(mobilePage, `Mobile ${route}`, 392)
    await mobilePage.evaluate(() => window.scrollTo(0, 0))
    await mobilePage.screenshot({ path: shot(file) })
  }

  // 6. Verify Blooket CSV via Python csv.DictReader
  const csvCheck = execFileSync('python', ['-'], {
    input: `
import csv
with open(r'${path.join(rootDir, 'downloads', 'Spekulatif_Tasarim_Blooket_TR.csv')}', 'r', encoding='utf-8', newline='') as f:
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
    servedRoot: rootDir,
    slides: 18,
    roomCode,
    spaceborneAudit,
    errors,
    checks: [
      'Root deployment server + static assets + Blooket 20-row CSV',
      'LandingHub Exo 2 typography, YTU logo, hero figure plates, mosaic portraits, live telemetry clicks & 3D workbench',
      'All 18 slides zero horizontal overflow, WebGL renders on [1,4,5,6,7], Slide 16 Spaceborne/Quiz handoff & QR',
      'Spaceborne (#/spaceborne & #/hub alias): >=5 pressures, >=6 lineages, >=6 anatomical features, >=5 habitats, live WebGL & loaded images',
      'LiveQuiz host room creation (#/quiz?role=player&room= QR), solo flow & WebGL specimen',
      'Mobile 390x844 zero horizontal overflow (<=392px) across #/, #/spaceborne, #/slides?slide=1, #/quiz',
    ],
  }, null, 2))
  console.log('E2E PASS: Observatory portal, 18 slides, Spaceborne studio, Live Quiz & mobile verified')
} finally {
  await hostCtx.close()
  await mobileCtx.close()
  await browser.close()
  if (ownSrv) { ownSrv.srv.closeAllConnections?.(); ownSrv.srv.close() }
}
