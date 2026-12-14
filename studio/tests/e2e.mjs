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
  const sound = seminar.locator('.sound-toggle')
  assert.equal(await sound.count(), 1)
  assert.equal(await sound.getAttribute('aria-pressed'), 'false')
  assert.equal(await seminar.locator('nav,select').count(), 0)
  await page.keyboard.press('f')
  await page.waitForFunction(() => !!document.fullscreenElement)
  await page.keyboard.press('f')
  await page.waitForFunction(() => !document.fullscreenElement)
  for (let step = 1; step <= 27; step++) {
    await seminar.locator(`[data-step="${step}"]`).waitFor()
    assert.equal(await page.locator('.obs-topbar').count(), 0)
    assert.equal(await seminar.getByRole('link', { name: 'Projem' }).count(), 0)
    const heading = seminar.locator('h1')
    if (step <= 25) assert.doesNotMatch(await heading.textContent(), /\?/, 'Question in heading on slide ' + step)
    if ([11, 15, 16, 17, 19, 21, 22].includes(step)) {
      assert.equal(await heading.getAttribute('lang'), 'en', 'Title language on ' + step)
      assert.doesNotMatch(await heading.innerText(), /İ/, 'Turkish uppercase in English heading on ' + step)
    }
    if (step === 1) {
      assert.match(await seminar.locator('h1').textContent(), /Spekülatif Tasarım/)
      assert.equal(await seminar.locator('canvas').count(), 1)
    } else if (step === 2) {
      await click('9 dakika ertele')
      assert.equal(await seminar.locator('.digits').first().textContent(), '07:09')
      await click('Rüyayı izle')
      assert.equal(await seminar.locator('.dream button').getAttribute('aria-pressed'), 'true')
    } else if (step === 3) {
      assert.match(await seminar.locator('h1').textContent(), /Spekülatif Tasarım/)
      await seminar.getByRole('button', { name: /Sonuç/ }).click()
      assert.match(await seminar.locator('.statement').textContent(), /toplumsal ve etik/)
      assert.match(await seminar.locator('.reading').textContent(), /Aynı odada/)
    } else if (step === 4) {
      await click('A · Olumlayıcı tasarım')
      assert.match(await seminar.locator('.ab-list').textContent(), /Sorun çözmek/)
      await click('B · Spekülatif tasarım')
    } else if (step === 5) {
      assert.match(await seminar.locator('h1').textContent(), /Tasarım Sistemleri/)
      await seminar.getByRole('button', { name: /Ürün tasarımı/ }).click()
      assert.match(await seminar.locator('.reading').textContent(), /Tasarım odaklı düşünme/)
      await seminar.getByRole('button', { name: /Spekülatif tasarım/ }).click()
      assert.match(await seminar.locator('.reading').textContent(), /toplumu ve amacı/)
    } else if (step === 6) {
      assert.match(await seminar.locator('h1').textContent(), /Söylemsel Tasarım/)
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
    } else if (step === 7) {
      await click('Kamusal sanat')
      assert.match(await seminar.locator('.reading').textContent(), /Wodiczko/)
    } else if (step === 8) {
      await seminar.getByRole('slider').press('ArrowRight')
      assert.match(await seminar.locator('.reading').textContent(), /eleştiriye/)
    } else if (step === 9) {
      const toggle = seminar.getByRole('checkbox')
      assert.equal(await toggle.isChecked(), false)
      assert.match(await seminar.locator('dl').textContent(), /30 TL$/)
      await toggle.check()
      assert.match(await seminar.locator('dl').textContent(), /40 TL$/)
      await seminar.getByRole('slider').press('ArrowRight')
      assert.match(await seminar.locator('dl').textContent(), /80 TL$/)
    } else if (step === 10) {
      await click('Eleştirel tasarım')
      assert.match(await seminar.locator('.reading').textContent(), /Rota kaydı/)
      assert.match(await seminar.locator('h1').textContent(), /Bir Fiş/)
      await page.keyboard.press('n')
      assert.ok(await seminar.locator('dialog').isVisible())
      await page.keyboard.press('Escape')
      assert.equal(await seminar.locator('dialog').isVisible(), false)
      assert.ok(await seminar.locator('[data-step="10"]').isVisible())
    } else if (step === 11) {
      await seminar.locator('.branch-tree [role="button"]').nth(1).click()
      assert.match(await seminar.locator('.caption-bar').textContent(), /Biyolojik ve liberal/)
      await seminar.locator('.branch-tree [role="button"]').nth(3).click()
      assert.match(await seminar.locator('.caption-bar').textContent(), /Nükleer enerji temelli/)
      await seminar.locator('.umk-stage img.visible').first().waitFor()
    } else if (step === 12) {
      assert.match(await seminar.locator('h1').textContent(), /Gelecekler Konisi/)
      await seminar.locator('.cone-svg [aria-label="Alternatif geçmiş"] text').first().click()
      assert.match(await seminar.locator('.reading').textContent(), /Karşı-olgusal tarih/)
      await seminar.locator('.cone-svg [aria-label="Mümkün"] text').click()
      assert.match(await seminar.locator('.reading').textContent(), /Horikawa/)
      await seminar.locator('.cone-svg [aria-label="Muhtemel"] text').click()
      assert.match(await seminar.locator('.reading').textContent(), /dar alan/)
    } else if (step === 13) {
      await seminar.locator('.city g[aria-label="Geçmiş · Makul"] text').click()
      await seminar.locator('img.visible').waitFor()
      assert.match(await seminar.locator('img.visible').getAttribute('src'), /gecmis-makul\.webp/)
      await seminar.locator('.city g[aria-label="Tercih edilen"] text').first().click()
      await seminar.locator('img.visible').waitFor()
      assert.match(await seminar.locator('img.visible').getAttribute('src'), /tercih\.webp/)
    } else if (step === 14) {
      const plate = seminar.locator('.colani-plate img')
      assert.match(await plate.getAttribute('src'), /colani-car\.webp/)
      await click('Canlı döngü')
      assert.match(await plate.getAttribute('src'), /living-biq\.webp/)
      assert.match(await seminar.locator('.reading').textContent(), /Microbial Home/)
      await click('Kutu')
      assert.match(await plate.getAttribute('src'), /box-testarossa\.webp/)
      await click('Colani eğrisi')
      assert.match(await plate.getAttribute('src'), /colani-car\.webp/)
      assert.match(await seminar.locator('.reading').textContent(), /biyo-biçim klişesi/)
    } else if (step === 15) {
      const portraits = seminar.locator('.duo-portraits img')
      assert.equal(await portraits.count(), 2)
      for (const file of ['james-auger.webp', 'jimmy-loizeau.webp']) {
        const portrait = portraits.and(seminar.locator(`[src$="${file}"]`))
        await portrait.evaluate(img => img.decode())
        assert.ok(await portrait.evaluate(img => img.complete && img.naturalWidth > 0), file)
        assert.equal(await portrait.evaluate(img => getComputedStyle(img).filter), 'none', file)
      }
      assert.match(await seminar.locator('.reading').textContent(), /Alex Zivanovic/)
      await click('Deney')
      assert.match(await seminar.locator('.reading').textContent(), /Time/)
    } else if (step === 16) {
      assert.match(await heading.textContent(), /Flypaper Robotic Clock/)
      assert.match(await seminar.locator('.overlay-copy a').textContent(), /Alex Zivanovic/)
      await click('Tartışma')
      assert.equal(await seminar.locator('canvas').count(), 1)
      await click('Fotoğraf')
      assert.match(await seminar.locator('.photo-stage img').getAttribute('src'), /clock.png/)
      await click('3B')
    } else if (step === 17) {
      await click('Gazete')
      await click('Mutfak')
      assert.match(await seminar.locator('.room-copy').textContent(), /2050/)
    } else if (step === 18) {
      await seminar.locator('canvas').waitFor()
      assert.equal(await seminar.locator('canvas').count(), 1)
      await seminar.getByRole('slider').press('End')
      assert.ok(await seminar.locator('.rotor.stopped').count() > 0)
      assert.match(await seminar.locator('article').textContent(), /ücreti/)
    } else if (step === 19) {
      await click('Kurgu')
      assert.equal(await seminar.locator('canvas').count(), 1)
      assert.match(await seminar.locator('article').textContent(), /MIBEC/)
      await click('Fotoğraf')
      assert.match(await seminar.locator('.photo-stage img').getAttribute('src'), /tooth.png/)
      await click('3B')
    } else if (step === 20) {
      await seminar.getByRole('button', { name: /Aldatmaca/ }).click()
      assert.match(await seminar.locator('article').textContent(), /hiledir/)
      assert.match(await seminar.locator('.counter-q').textContent(), /Üretim hattına giremeyecek/)
    } else if (step === 21) {
      await seminar.locator('canvas').waitFor()
      assert.equal(await seminar.locator('canvas').count(), 1)
      assert.match(await seminar.locator('.slide-backdrop img').getAttribute('src'), /bg-growth\.webp/)
      await seminar.getByRole('button', { name: /Yetki/ }).click()
      assert.match(await seminar.locator('.reading').textContent(), /tohumun patentini/)
    } else if (step === 22) {
      await click('İtiraz')
      assert.match(await seminar.locator('.reading').textContent(), /Prado/)
    } else if (step === 23) {
      assert.equal(await seminar.locator('.trip-col').count(), 3)
      await seminar.locator('.trip-col').nth(2).click()
      assert.match(await seminar.locator('article').textContent(), /Time Zone Protocols/)
    } else if (step === 24) {
      await click('Tüm sınıf')
      assert.match(await seminar.locator('.reading').textContent(), /izninizi/)
    } else if (step === 25) {
      await click('Örneği göster')
      assert.match(await seminar.locator('.reading').textContent(), /Vapur/)
      assert.match(await seminar.locator('.consent-note').textContent(), /Rıza notu/)
    } else if (step === 26) {
      assert.equal(await heading.textContent(), 'Son Kritik Soru')
      assert.equal((await seminar.locator('.statement').textContent()).match(/\?/g)?.length, 1)
      await click('Açık')
      assert.match(await seminar.locator('.reading').textContent(), /izin/)
      await click('Kapalı')
      assert.equal(await seminar.locator('.clock-switch').getAttribute('data-state'), 'Kapalı')
    } else if (step === 27) {
      assert.equal(await heading.textContent(), 'Kaynakça')
      const refs = await seminar.locator('.bib-grid li').count()
      assert.ok(refs >= 14 && refs <= 16, 'Expected 14–16 bibliography entries')
      assert.equal(await seminar.locator('.bib-links a[href="#/belgeler"]').count(), 1)
      assert.equal(await seminar.locator('.bib-links a[href$=".pdf"]').count(), 1)
    }
    assert.equal(await seminar.locator('.page-number').innerText(), step + ' / 27')
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].filter(i => i.complete && i.naturalWidth).map(i => i.decode().catch(() => {})))
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    })
    await assertNoOverflow(page, 'Seminar ' + step)
    assert.ok(await page.evaluate(() => Math.max(document.body.scrollHeight, document.documentElement.scrollHeight) <= 720), 'Projector height on ' + step)
    await page.screenshot({ path: shot('seminar-' + step + '.png') })
    if (step < 27) await page.keyboard.press([8,9,18].includes(step) ? 'PageDown' : 'ArrowRight')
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
    assert.equal(await page.locator('.slide-frame').getByRole('link', { name: 'Projem' }).count(), 0)
    assert.equal(await page.locator('canvas').count(), 0)
    if ([1, 6, 9].includes(n)) await assertAllVisibleImagesLoaded(page, 'Slide ' + n, [n === 9 ? 'kitchen.jpg' : 'digicars.png'])
    if ([1, 4, 5, 6, 7, 10, 16].includes(n)) {
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.screenshot({ path: shot(`slide-${String(n).padStart(2, '0')}.png`) })
    }
  }

  // Slide-specific interactive & dark-theme checks
  await page.goto(`${base}/#/slides?slide=1`, { waitUntil: 'networkidle' })
  assert.equal(await page.locator('.obs-topbar').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(11, 15, 22)')
  assert.ok(await page.locator('.slide-frame').evaluate(e => getComputedStyle(e).backgroundColor.match(/\d+/g).slice(0, 3).every(n => Number(n) < 45)))
  assert.ok(await page.locator('.receipt-paper').evaluate(e => getComputedStyle(e).backgroundColor.match(/\d+/g).slice(0, 3).every(n => Number(n) > 230)))
  assert.ok(await page.locator('.project-photo figcaption').evaluate(e => getComputedStyle(e).color.match(/\d+/g).slice(0, 3).every(n => Number(n) > 120)))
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
  assert.equal(await page.locator('.slide-frame h1').textContent(), 'Bugüne dönelim')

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
    '/images/projects/box-testarossa.webp',
    '/images/projects/living-biq.webp',
    '/images/projects/james-auger.webp',
    '/images/projects/jimmy-loizeau.webp',
    '/images/slides/bg-growth.webp',
    '/audio/manifest.json',
    '/audio/step.mp3',
    '/audio/step-2.mp3',
    '/audio/select.mp3',
    '/audio/select-2.mp3',
    '/audio/select-3.mp3',
    '/audio/select-4.mp3',
    '/audio/receipt.mp3',
    '/audio/fan-fault.mp3',
    '/audio/fan-fault-2.mp3',
    '/audio/fan-stop.mp3',
    '/audio/fan-stop-2.mp3',
    '/audio/clock-mech.mp3',
    '/audio/tooth-sonar.mp3',
    '/audio/growth.mp3',
    '/audio/growth-2.mp3',
    '/audio/growth-3.mp3',
    '/audio/chime-bright-1.mp3',
    '/audio/chime-bright-2.mp3',
    '/audio/chime-bright-3.mp3',
    '/audio/dream.mp3',
    '/audio/toggle.mp3',
    '/audio/ornithopter-flight.mp3',
    '/images/istanbul/gecmis-muhtemel.webp',
    '/images/istanbul/gecmis-makul.webp',
    '/images/istanbul/gecmis-mumkun.webp',
  ]) {
    const r = await page.request.get(`${base}${rel}`)
    assert.equal(r.status(), 200, `${rel} HTTP status`)
    const txt = (await r.body()).toString('utf8', 0, 8000)
    assert.equal(txt.includes('<!doctype html'), false, `${rel} served HTML fallback!`)
  }
  const fallbackHtml = await page.request.get(`${base}/sources/ortak-ruya.html`)
  assert.equal(fallbackHtml.status(), 200)

  // 3. The student's project is separate from both decks (pure 3D desert showcase + flight audio).
  await page.getByRole('link', { name: 'Projem' }).click()
  await page.waitForURL('**/#/ornitopter')
  assert.equal(await page.locator('.obs-topbar').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(11, 15, 22)')
  assert.equal(await page.locator('.obs-app').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(11, 15, 22)')
  assert.ok(await page.locator('.flight figcaption').first().evaluate(e => getComputedStyle(e).color.match(/\d+/g).slice(0, 3).every(n => Number(n) > 120)))
  assert.equal(await page.locator('#sefer').count(), 0)
  await assertNoOverflow(page, 'Ornithopter desktop')
  assert.match(await page.locator('.flight h1').textContent(), /Dune/)
  const modelFile = await page.request.get(`${base}/downloads/Ornitopter.glb`)
  const glb = await modelFile.body()
  assert.equal(glb.toString('ascii',0,4), 'glTF')
  assert.equal(glb.readUInt32LE(8), glb.length)
  const model = page.locator('.flight canvas')
  await model.waitFor()
  const open = await model.screenshot({ path: shot('ornithopter.png') })
  assert.ok(open.length > 10000, 'Expected a rendered aircraft')
  await page.getByRole('button', { name: 'Üstten' }).click()
  const top = await model.screenshot({ path: shot('ornithopter-top.png') })
  assert.ok(!top.equals(open))
  await page.getByRole('slider').press('Home')
  const folded = await model.screenshot({ path: shot('ornithopter-folded.png') })
  assert.ok(!folded.equals(top))
  const audioBtn = page.getByRole('button', { name: /Kanat sesi/ })
  await audioBtn.waitFor()
  await audioBtn.click()
  for (const route of ['hub','spaceborne']) {
    await page.goto(`${base}/#/${route}`)
    await page.locator('.flight canvas').waitFor()
  }

  // 4. Live Quiz (#/quiz) — Host room creation, dark surface & Solo flow
  await page.goto(`${base}/#/quiz`, { waitUntil: 'networkidle' })
  await page.locator('[data-host-room-code]').waitFor()
  assert.equal(await page.locator('.obs-topbar').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(11, 15, 22)')
  assert.ok(await page.locator('.quiz-shell').evaluate(e => getComputedStyle(e).backgroundColor.match(/\d+/g).slice(0, 3).every(n => Number(n) < 45)))
  assert.equal(await page.locator('.qr-frame').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(255, 255, 255)')
  assert.equal(await page.locator('.room-code-big').evaluate(e => getComputedStyle(e).color), 'rgb(7, 7, 10)')
  assert.equal(await page.locator('.pill-strip button[aria-pressed="true"]').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(128, 239, 190)')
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
  assert.equal(await page.locator('.prompt-row').count(), 14)
  assert.equal(await page.locator('.docs-page tbody tr').count(), 27)
  await assertNoOverflow(page, 'Documentation desktop')
  await page.screenshot({ path: shot('belgeler.png') })

  // 4c. DreamRoom (#/ruya) & Offline Fallback HTML dark theme check
  await page.goto(`${base}/#/ruya`, { waitUntil: 'networkidle' })
  await page.locator('.dream h1').waitFor()
  assert.equal(await page.locator('.dream').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(11, 15, 22)')
  assert.match(await page.locator('.dream h1').evaluate(e => getComputedStyle(e).fontFamily), /Book Display/)
  await assertNoOverflow(page, 'DreamRoom desktop')
  await page.goto(`${base}/sources/ortak-ruya.html`, { waitUntil: 'networkidle' })
  assert.equal(await page.locator('body').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(11, 15, 22)')
  assert.match(await page.locator('h1').evaluate(e => getComputedStyle(e).fontFamily), /Book Display/)
  await assertNoOverflow(page, 'Ortak Ruya fallback desktop')

  // 5. Mobile 390x844 responsive overflow & render verification
  await mobilePage.goto(`${base}/#/slides`)
  for (let step = 1; step <= 27; step++) {
    await mobilePage.locator(`.seminar [data-step="${step}"]`).waitFor()
    await mobilePage.evaluate(() => document.fonts.ready)
    await assertNoOverflow(mobilePage, 'Mobile seminar ' + step, 390)
    if (step < 27) await mobilePage.keyboard.press('PageDown')
  }
  for (const [route, file] of [
    ['/#/', 'mobile-landing.png'],
    ['/#/belgeler', 'mobile-belgeler.png'],
    ['/#/ornitopter', 'mobile-ornitopter.png'],
    ['/#/slides?slide=1', 'mobile-slide-01.png'],
    ['/#/slides?step=6', 'mobile-umbrella.png'],
    ['/#/slides?step=8', 'mobile-bridge.png'],
    ['/#/slides?step=11', 'mobile-umk.png'],
    ['/#/slides?step=14', 'mobile-colani.png'],
    ['/#/slides?step=15', 'mobile-auger.png'],
    ['/#/slides?step=16', 'mobile-clock.png'],
    ['/#/slides?step=18', 'mobile-fan.png'],
    ['/#/slides?step=21', 'mobile-growth.png'],
    ['/#/slides?step=23', 'mobile-plural.png'],
    ['/#/slides?step=27', 'mobile-references.png'],
    ['/#/quiz', 'mobile-quiz.png'],
    ['/#/ruya', 'mobile-ruya.png'],
  ]) {
    await mobilePage.goto(`${base}${route}`, { waitUntil: 'networkidle' })
    await mobilePage.waitForTimeout(200)
    await assertNoOverflow(mobilePage, `Mobile ${route}`, 392)
    await mobilePage.evaluate(() => window.scrollTo(0, 0))
    await mobilePage.screenshot({ path: shot(file) })
  }

  // 6. Verify Blooket CSV via Python csv.DictReader + anti-bias balance
  const csvCheck = execFileSync('python', ['-'], {
    input: `
import csv, re
with open(r'${path.join(rootDir, 'downloads', 'Spekulatif_Tasarim_Blooket_TR.csv')}', 'r', encoding='utf-8-sig', newline='') as f:
    rows = list(csv.reader(f))
    if rows and not any(c.strip() for c in rows[0]):
        rows = rows[1:]
    headers = [' '.join(h.split()).lower() for h in rows[0]]
    expected = ['question #', 'question text', 'answer 1', 'answer 2', 'answer 3 (optional)', 'answer 4 (optional)', 'time limit (sec) (max: 300 seconds)', 'correct answer(s) (only include answer #)']
    assert headers == expected, f'Bad headers: {headers}'
    data = [dict(zip(headers, r)) for r in rows[1:]]
    assert len(data) == 20, f'Expected 20 rows, got {len(data)}'
    slots = {1: 0, 2: 0, 3: 0, 4: 0}
    longest = 0
    for row in data:
        assert row['question text'].strip()
        ans = [row['answer 1'].strip(), row['answer 2'].strip(), row['answer 3 (optional)'].strip(), row['answer 4 (optional)'].strip()]
        assert all(ans) and max(len(a) for a in ans) <= 75
        assert not re.search(r'dune|ornitopter|stillsuit|arrakis', row['question text'] + ' ' + ' '.join(ans), re.I)
        c = int(row['correct answer(s) (only include answer #)'])
        slots[c] += 1
        lens = [len(a) for a in ans]
        if lens[c - 1] == max(lens):
            longest += 1
    assert slots == {1: 5, 2: 5, 3: 5, 4: 5}, f'Unbalanced slots: {slots}'
    assert longest <= 4, f'Longest answer bias: {longest}/20'
print(f'BLOOKET CSV OK: 20 rows valid, slots=5/5/5/5, longest={longest}/20')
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
    seminar: 27, archive: 18,
    roomCode,
    errors,
    checks: [
      'Root deployment server + static assets + Blooket 20-row CSV (5/5/5/5 slots, <=4/20 longest)',
      'LandingHub book typography, YTU logo, Superflux image and focused presentation route',
      '27 seminar slides (incl. Design Systems & mirrored cone) and 18 archive slides',
      'Global dark editorial system across #/ornitopter, #/quiz, #/slides, #/ruya, and /sources/ortak-ruya.html',
      'LiveQuiz host room creation (#/quiz?role=player&room= QR), solo flow',
      'Mobile 390x844 zero horizontal overflow on all 27 seminar slides and responsive checks across other routes',
    ],
  }, null, 2))
  console.log('E2E PASS: 27 seminar slides, 18 archive slides, dark system, Dune project, quiz and mobile verified')
} finally {
  await hostCtx.close()
  await mobileCtx.close()
  await browser.close()
  if (ownSrv) { ownSrv.srv.closeAllConnections?.(); ownSrv.srv.close() }
}
