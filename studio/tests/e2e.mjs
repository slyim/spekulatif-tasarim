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
  '.mp4': 'video/mp4',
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
  assert.match(await page.locator('h1').first().evaluate(e => getComputedStyle(e).fontFamily), /Book Display/)
  assert.equal(await page.locator('.cover h1').evaluate(e => getComputedStyle(e).textTransform), 'uppercase')
  assert.ok(await page.evaluate(() => document.fonts.check('48px "Book Display"', 'SPEKÜLATİF TASARIM')))
  await assertNoOverflow(page, 'LandingHub desktop')

  await assertAllVisibleImagesLoaded(page, 'LandingHub', ['ytu-logo.svg', 'kitchen.jpg'])
  assert.equal(await page.locator('.obs-topbar').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(11, 15, 22)')
  assert.equal(await page.locator('canvas').count(), 0)
  assert.equal(await page.locator('.cover .hero-plate img').evaluate(img => getComputedStyle(img).filter), 'none')
  await page.locator('.cover a.obs-btn-primary').click()
  await page.setViewportSize({ width: 1280, height: 720 })
  const seminar = page.locator('.seminar')
  const click = name => seminar.getByRole('button', { name, exact: true }).click()
  await seminar.waitFor()
  assert.equal(await seminar.locator('nav,select').count(), 0)
  await page.keyboard.press('f')
  await page.waitForFunction(() => !!document.fullscreenElement)
  await page.keyboard.press('f')
  await page.waitForFunction(() => !document.fullscreenElement)
  for (let step = 1; step <= 25; step++) {
    await seminar.locator(`[data-step="${step}"]`).waitFor()
    assert.equal(await page.locator('.obs-topbar').count(), 0)
    assert.doesNotMatch(await seminar.textContent(), /Dune|ornitopter|stillsuit/i)
    if (step === 1) {
      assert.match(await seminar.locator('h1').textContent(), /Spekülatif Tasarım/)
      assert.equal(await seminar.locator('canvas').count(), 1)
    } else if (step === 2) {
      await click('9 dakika ertele')
      assert.equal(await seminar.locator('.digits').first().textContent(), '07:09')
      await click('Rüyayı izle')
      assert.equal(await seminar.locator('.dream button').getAttribute('aria-pressed'), 'true')
    } else if (step === 3) {
      assert.match(await seminar.locator('h1').textContent(), /Spekülatif tasarım nedir/)
      await seminar.getByRole('button', { name: /Sonuç/ }).click()
      assert.match(await seminar.locator('.statement').textContent(), /toplumsal ve etik/)
      assert.match(await seminar.locator('.reading').textContent(), /Aynı odada/)
    } else if (step === 4) {
      await click('A · Olumlayıcı tasarım')
      assert.match(await seminar.locator('.ab-list').textContent(), /Sorun çözmek/)
      await click('B · Spekülatif tasarım')
    } else if (step === 5) {
      assert.match(await seminar.locator('h1').textContent(), /Spekülatif tasarım nerede/)
      assert.equal(await seminar.locator('ul li button').count(), 15)
      assert.equal(await seminar.getByRole('button', { name: 'Speculative Design', exact: true }).getAttribute('aria-pressed'), 'true')
      await click('Critical Design')
      assert.match(await seminar.locator('.example').textContent(), /kaydetmek/)
      await click('Design Fiction')
      assert.match(await seminar.locator('.example').textContent(), /30 gün/)
      await click('Un-Design')
      assert.match(await seminar.locator('.example').textContent(), /ekranı ve ölçümü/)
      await click('Speculative Design')
      assert.match(await seminar.locator('figcaption').textContent(), /Tharp.*2019.*s\. 84/)
    } else if (step === 6) {
      await click('Kamusal sanat')
      assert.match(await seminar.locator('.reading').textContent(), /Wodiczko/)
    } else if (step === 7) {
      await seminar.getByRole('slider').press('ArrowRight')
      assert.match(await seminar.locator('.reading').textContent(), /eleştiriye/)
    } else if (step === 8) {
      const toggle = seminar.getByRole('checkbox')
      assert.equal(await toggle.isChecked(), false)
      assert.match(await seminar.locator('dl').textContent(), /30 TL$/)
      await toggle.check()
      assert.match(await seminar.locator('dl').textContent(), /40 TL$/)
      await seminar.getByRole('slider').press('ArrowRight')
      assert.match(await seminar.locator('dl').textContent(), /80 TL$/)
    } else if (step === 9) {
      await click('Eleştirel tasarım')
      assert.match(await seminar.locator('.reading').textContent(), /Rota kaydı/)
      assert.match(await seminar.locator('h1').textContent(), /Bir fiş/)
      await page.keyboard.press('n')
      assert.ok(await seminar.locator('dialog').isVisible())
      await page.keyboard.press('Escape')
      assert.equal(await seminar.locator('dialog').isVisible(), false)
      assert.ok(await seminar.locator('[data-step="9"]').isVisible())
    } else if (step === 10) {
      await seminar.locator('.branch-tree [role="button"]').nth(1).click()
      assert.match(await seminar.locator('.caption-bar').textContent(), /Biyolojik ve liberal/)
      await seminar.locator('.branch-tree [role="button"]').nth(3).click()
      assert.match(await seminar.locator('.caption-bar').textContent(), /Nükleer enerji temelli/)
      await seminar.locator('.umk-stage img.visible').first().waitFor()
    } else if (step === 11) {
      assert.match(await seminar.locator('h1').textContent(), /Gelecekler Konisi nedir/)
      await seminar.locator('.cone-svg [aria-label="Mümkün"] text').click()
      assert.match(await seminar.locator('.reading').textContent(), /Horikawa/)
      await seminar.locator('.cone-svg [aria-label="Muhtemel"] text').click()
      assert.match(await seminar.locator('.reading').textContent(), /dar alan/)
    } else if (step === 12) {
      await click('Tercih edilen')
      await seminar.locator('img.visible').waitFor()
      assert.match(await seminar.locator('img.visible').getAttribute('src'), /tercih.webp/)
    } else if (step === 13) {
      assert.match(await seminar.locator('.colani-plate img').getAttribute('src'), /colani-car\.webp/)
      await click('Canlı döngü')
      assert.match(await seminar.locator('.reading').textContent(), /Microbial Home/)
      await click('Colani eğrisi')
      assert.match(await seminar.locator('.reading').textContent(), /biyo-biçim klişesi/)
    } else if (step === 14) {
      await click('Deney')
      assert.match(await seminar.locator('.reading').textContent(), /Time/)
    } else if (step === 15) {
      await click('Tartışma')
      assert.equal(await seminar.locator('canvas').count(), 1)
      await click('Fotoğraf')
      assert.match(await seminar.locator('.photo-stage img').getAttribute('src'), /clock.png/)
      await click('3B')
    } else if (step === 16) {
      await click('Gazete')
      await click('Mutfak')
      assert.match(await seminar.locator('.room-copy').textContent(), /2050/)
    } else if (step === 17) {
      await seminar.getByRole('slider').press('End')
      assert.ok(await seminar.locator('.rotor.stopped').count())
      assert.match(await seminar.locator('article').textContent(), /ücreti/)
    } else if (step === 18) {
      await click('Kurgu')
      assert.equal(await seminar.locator('canvas').count(), 1)
      assert.match(await seminar.locator('article').textContent(), /MIBEC/)
      await click('Fotoğraf')
      assert.match(await seminar.locator('.photo-stage img').getAttribute('src'), /tooth.png/)
      await click('3B')
    } else if (step === 19) {
      await seminar.getByRole('button', { name: /Aldatmaca/ }).click()
      assert.match(await seminar.locator('article').textContent(), /hiledir/)
      assert.match(await seminar.locator('.counter-q').textContent(), /Üretim hattına giremeyecek/)
    } else if (step === 20) {
      await seminar.getByRole('button', { name: /Yetki/ }).click()
      assert.match(await seminar.locator('.reading').textContent(), /tohumun patentini/)
    } else if (step === 21) {
      await click('İtiraz')
      assert.match(await seminar.locator('.reading').textContent(), /Prado/)
    } else if (step === 22) {
      assert.equal(await seminar.locator('.trip-col').count(), 3)
      await seminar.locator('.trip-col').nth(2).click()
      assert.match(await seminar.locator('article').textContent(), /Time Zone Protocols/)
    } else if (step === 23) {
      await click('Tüm sınıf')
      assert.match(await seminar.locator('.reading').textContent(), /izninizi/)
    } else if (step === 24) {
      await click('Örneği göster')
      assert.match(await seminar.locator('.reading').textContent(), /Vapur/)
      assert.match(await seminar.locator('.consent-note').textContent(), /Rıza notu/)
    } else if (step === 25) {
      await click('Açık')
      assert.match(await seminar.locator('.reading').textContent(), /izin/)
    }
    assert.equal(await seminar.locator('.page-number').innerText(), step + ' / 25')
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].filter(i => i.complete && i.naturalWidth).map(i => i.decode().catch(() => {})))
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    })
    await assertNoOverflow(page, 'Seminar ' + step)
    assert.ok(await page.evaluate(() => document.body.scrollHeight <= innerHeight + 1), 'Projector height on ' + step)
    await page.screenshot({ path: shot('seminar-' + step + '.png') })
    if (step < 25) await page.keyboard.press([7,8,17].includes(step) ? 'PageDown' : 'ArrowRight')
  }
  await page.keyboard.press('Escape')
  await page.locator('.cover').waitFor()
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: shot('landing.png') })

  // 2. All 18 Interactive Slides (#/slides?slide=1..18)
  await page.setViewportSize({ width: 1280, height: 760 })
  for (let n = 1; n <= 18; n++) {
    await page.goto(`${base}/#/slides?slide=${n}`, { waitUntil: 'networkidle' })
    await page.locator('.slide-frame').waitFor()
    await page.waitForTimeout(160)
    await assertNoOverflow(page, `Slide ${n}`)
    assert.doesNotMatch(await page.locator('.slide-frame').textContent(), /Dune|ornitopter|stillsuit/i)
    assert.equal(await page.locator('canvas').count(), 0)
    if ([1, 6, 9].includes(n)) await assertAllVisibleImagesLoaded(page, 'Slide ' + n, [n === 9 ? 'kitchen.jpg' : 'digicars.png'])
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
  await assertAllVisibleImagesLoaded(page, 'Train photo', ['train.png'])
  assert.equal(await page.locator('.project-photo img').evaluate(img => getComputedStyle(img).filter), 'none')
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

  await page.goto(`${base}/#/slides?slide=16&research=1`, { waitUntil: 'networkidle' })
  assert.doesNotMatch(await page.locator('.slide-frame').textContent(), /Dune|ornitopter/i)

  // Local served static resources byte checks
  for (const rel of [
    '/sources/arastirma-raporu-tr.md',
    '/sources/research-report.md',
    '/sources/ornitopter-tr.md',
    '/sources/speculative-everything.pdf',
    '/downloads/Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf',
    '/downloads/Spekulatif_Tasarim_Blooket_TR.csv',
    '/images/hero-reel.mp4',
    '/images/projects/colani-car.webp',
  ]) {
    const r = await page.request.get(`${base}${rel}`)
    assert.equal(r.status(), 200, `${rel} HTTP status`)
    const txt = (await r.body()).toString('utf8', 0, 8000)
    assert.equal(txt.includes('<!doctype html'), false, `${rel} served HTML fallback!`)
  }

  // 3. The student's project is separate from both decks.
  await page.getByRole('link', { name: 'Projem' }).click()
  await page.waitForURL('**/#/ornitopter')
  await assertNoOverflow(page, 'Ornithopter desktop')
  await assertAllVisibleImagesLoaded(page, 'Project', ['dune-stillsuit.jpg'])
  assert.match(await page.locator('.flight h1').textContent(), /Dune/)
  const modelFile = await page.request.get(`${base}/downloads/Ornitopter.glb`)
  const glb = await modelFile.body()
  assert.equal(glb.toString('ascii',0,4), 'glTF')
  assert.equal(glb.readUInt32LE(8), glb.length)
  const model = page.locator('.flight canvas')
  const open = await model.screenshot({ path: shot('ornithopter.png') })
  assert.ok(open.length > 10000, 'Expected a rendered aircraft')
  await page.getByRole('button', { name: 'Üstten' }).click()
  const top = await model.screenshot({ path: shot('ornithopter-top.png') })
  assert.ok(!top.equals(open))
  await page.getByRole('slider').press('Home')
  const folded = await model.screenshot({ path: shot('ornithopter-folded.png') })
  assert.ok(!folded.equals(top))
  await page.getByRole('button', { name: 'Kararını ver' }).click()
  const result = page.locator('#sefer dd')
  assert.deepEqual(await result.allTextContents(), ['İşçi','İşçi','Sağlık görevlisi'])
  await page.getByRole('button', { name: 'Sağlık hizmeti önceliği' }).click()
  assert.deepEqual(await result.allTextContents(), ['İşçi','Sağlık görevlisi','İşçi'])
  await page.getByRole('button', { name: 'Başvuru sırasını değiştir' }).click()
  await page.getByRole('button', { name: 'İlk başvuran' }).click()
  assert.deepEqual(await result.allTextContents(), ['Sağlık görevlisi','Sağlık görevlisi','İşçi'])
  for (const route of ['hub','spaceborne']) {
    await page.goto(`${base}/#/${route}`)
    await page.locator('.flight canvas').waitFor()
  }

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
  assert.equal(await page.locator('.quiz-split canvas').count(), 0)
  await page.locator('.quiz-opt-btn').first().click()
  await page.getByRole('button', { name: /Sonraki Soru/ }).waitFor()
  await assertNoOverflow(page, 'Quiz Solo desktop')
  await page.screenshot({ path: shot('quiz-solo.png') })
  await page.getByRole('button', { name: /Sonraki Soru/ }).click()
  assert.match((await page.locator('.quiz-question-meta').textContent()) || '', /2\/12/)

  // 4b. Documentation & AI Prompt Log (#/belgeler)
  await page.goto(`${base}/#/belgeler`, { waitUntil: 'networkidle' })
  await page.locator('.docs-page h1').waitFor()
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
  assert.equal(await page.locator('.obs-topbar').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(11, 15, 22)')
  assert.equal(await page.locator('.prompt-row').count(), 10)
  await assertNoOverflow(page, 'Documentation desktop')
  await page.screenshot({ path: shot('belgeler.png') })

  // 5. Mobile 390x844 responsive overflow & render verification
  for (const [route, file] of [
    ['/#/', 'mobile-landing.png'],
    ['/#/belgeler', 'mobile-belgeler.png'],
    ['/#/ornitopter', 'mobile-ornitopter.png'],
    ['/#/slides?slide=1', 'mobile-slide-01.png'],
    ['/#/slides?step=5', 'mobile-umbrella.png'],
    ['/#/slides?step=7', 'mobile-bridge.png'],
    ['/#/slides?step=10', 'mobile-umk.png'],
    ['/#/slides?step=15', 'mobile-clock.png'],
    ['/#/slides?step=22', 'mobile-plural.png'],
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
with open(r'${path.join(rootDir, 'downloads', 'Spekulatif_Tasarim_Blooket_TR.csv')}', 'r', encoding='utf-8-sig', newline='') as f:
    rows = list(csv.reader(f))
    if rows and not any(c.strip() for c in rows[0]):
        rows = rows[1:]
    headers = [' '.join(h.split()).lower() for h in rows[0]]
    expected = ['question #', 'question text', 'answer 1', 'answer 2', 'answer 3 (optional)', 'answer 4 (optional)', 'time limit (sec) (max: 300 seconds)', 'correct answer(s) (only include answer #)']
    assert headers == expected, f'Bad headers: {headers}'
    data = [dict(zip(headers, r)) for r in rows[1:]]
    assert len(data) == 20, f'Expected 20 rows, got {len(data)}'
    for row in data:
        assert row['question text'].strip()
        assert row['answer 1'].strip() and row['answer 2'].strip()
        assert row['correct answer(s) (only include answer #)'] in {'1', '2', '3', '4'}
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
    seminar: 25, archive: 18,
    roomCode,
    errors,
    checks: [
      'Root deployment server + static assets + Blooket 20-row CSV',
      'LandingHub book typography, YTU logo, Superflux image and focused presentation route',
      '25 seminar slides and 18 separate archive slides, photographs and interactive exercises',
      'Ornithopter views, wing positions, legacy links and seating rules',
      'LiveQuiz host room creation (#/quiz?role=player&room= QR), solo flow',
      'Mobile 390x844 zero horizontal overflow (<=392px) across #/, #/ornitopter, #/slides?slide=1, #/slides?step=5/10/16, #/quiz',
    ],
  }, null, 2))
  console.log('E2E PASS: 25 seminar slides, 18 archive slides, separate Dune project, quiz and mobile verified')
} finally {
  await hostCtx.close()
  await mobileCtx.close()
  await browser.close()
  if (ownSrv) { ownSrv.srv.closeAllConnections?.(); ownSrv.srv.close() }
}
