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
const tmpPdfDir = path.join(webDir, 'review', 'pdf_tmp')
const previewPngDir = path.join(webDir, 'review', 'pdf_pages')
const tmpGifDir = path.join(webDir, 'review', 'gif_frames')
const gifOutDeliv = path.join(rootDir, 'Deliverables', '3d_rotating_gifs')
const gifOutPublic = path.join(webDir, 'public', 'gifs')
const outPdf = path.join(rootDir, 'Deliverables', 'Spekulatif_Tasarim_Sunum_TR.pdf')

for (const d of [tmpPdfDir, previewPngDir, tmpGifDir, gifOutDeliv, gifOutPublic, path.dirname(outPdf)]) {
  await fs.mkdir(d, { recursive: true })
}

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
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

const { srv, url: base } = await startDistServer()
const fallbackChrome = 'C:\\Users\\shyle\\AppData\\Local\\ms-playwright\\chromium-1254\\chrome-win64\\chrome.exe'
const launchOpts = {
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
}
if (!fsSync.existsSync(chromium.executablePath?.() || '') && fsSync.existsSync(fallbackChrome)) {
  launchOpts.executablePath = fallbackChrome
}

const browser = await chromium.launch(launchOpts)
const context = await browser.newContext({ viewport: { width: 1200, height: 675 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
const page = await context.newPage()

const errors = []
page.on('pageerror', e => errors.push(e.message))

try {
  // PART A: Export 18 Monochrome Screen-Mode Vector PDF Pages
  await page.emulateMedia({ media: 'screen' })
  for (let n = 1; n <= 18; n++) {
    await page.goto(`${base}/?export=1#/slides?slide=${n}`, { waitUntil: 'networkidle' })
    await page.locator('.slide-frame.export-mode').waitFor()
    await page.evaluate(async () => {
      document.documentElement.classList.add('export-mode')
      await document.fonts.ready
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    })
    await page.waitForTimeout(180)

    await page.evaluate(() => {
      for (const sheet of [...document.styleSheets]) {
        try {
          for (let i = sheet.cssRules.length - 1; i >= 0; i--) {
            const rule = sheet.cssRules[i]
            if (rule.type === CSSRule.MEDIA_RULE && /print/i.test(rule.conditionText || '')) {
              sheet.deleteRule(i)
            }
          }
        } catch { /* ignore */ }
      }
      let inject = document.getElementById('mono-export-page-css')
      if (!inject) {
        inject = document.createElement('style')
        inject.id = 'mono-export-page-css'
        document.head.append(inject)
      }
      inject.textContent = `
        @page { size: 1200px 675px; margin: 0; }
        html, body, #app, .mono-app, main, .mono-stage, .slide-stage-wrap {
          width: 1200px !important; height: 675px !important;
          margin: 0 !important; padding: 0 !important; overflow: hidden !important;
          background: #000000 !important;
        }
        .slide-frame { width: 1200px !important; height: 675px !important; }
      `
      for (const a of document.querySelectorAll('a[href]')) {
        const href = a.getAttribute('href') || ''
        if (href.includes('arastirma-raporu-tr.md')) a.setAttribute('href', './Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf')
        else if (href.includes('research-report.md')) a.setAttribute('href', './Speculative_Design_Research_Report_EN.md')
      }
    })

    const geom = await page.evaluate(() => {
      const f = document.querySelector('.slide-frame').getBoundingClientRect()
      const foot = document.querySelector('.slide-foot').getBoundingClientRect()
      return { width: Math.round(f.width), height: Math.round(f.height), footBottom: Math.round(foot.bottom) }
    })
    assert.ok(geom.footBottom <= 676, `Slide ${n} footer bottom (${geom.footBottom}) exceeds 675px`)

    const pPath = path.join(tmpPdfDir, `page-${String(n).padStart(2, '0')}.pdf`)
    await page.pdf({
      path: pPath,
      width: '1200px',
      height: '675px',
      printBackground: true,
      preferCSSPageSize: true,
      tagged: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    })
  }

  const pyMerge = `
import glob, os, pymupdf
pdfs = sorted(glob.glob(os.path.join(${JSON.stringify(tmpPdfDir)}, 'page-*.pdf')))
assert len(pdfs) == 18, f'Expected 18, got {len(pdfs)}'
out = pymupdf.open()
for p in pdfs:
    src = pymupdf.open(p)
    for pg in src:
        for lk in list(pg.get_links()):
            uri = lk.get('uri', '')
            if '127.0.0.1' in uri or 'localhost' in uri:
                if 'arastirma-raporu-tr' in uri or 'Spekulatif_Tasarim_Arastirma_Raporu_TR' in uri:
                    lk['uri'] = 'Spekulatif_Tasarim_Arastirma_Raporu_TR.pdf'
                    pg.update_link(lk)
                elif 'research-report' in uri:
                    lk['uri'] = 'Speculative_Design_Research_Report_EN.md'
                    pg.update_link(lk)
                else:
                    pg.delete_link(lk)
    out.insert_pdf(src)
    src.close()
out.set_metadata({
    'title': 'Nasıl bir dünya? — Spekülatif Tasarım 3B Monokrom Sunum (YTÜ ILT_3811)',
    'author': 'Lila Aydın (2308A025)',
    'subject': 'Spekülatif Tasarım — Monokrom Siyah-Beyaz 3B Araştırma Sunumu',
})
out.save(${JSON.stringify(outPdf)}, garbage=4, deflate=True)
doc = pymupdf.open(${JSON.stringify(outPdf)})
assert len(doc) == 18
rects = set((round(p.rect.width, 1), round(p.rect.height, 1)) for p in doc)
assert len(rects) == 1, f'Mixed sizes: {rects}'
for idx, p in enumerate(doc, 1):
    for lk in p.get_links():
        uri = lk.get('uri', '')
        assert '127.0.0.1' not in uri and 'localhost' not in uri, f'Page {idx} localhost link: {uri}'
    p.get_pixmap(dpi=144).save(os.path.join(${JSON.stringify(previewPngDir)}, f'page-{idx:02d}.png'))
norm = lambda i: ' '.join(doc[i].get_text().split())
assert 'Kim karar verir, kim reddedebilir?' in norm(4), 'Page 5 missing gradient question'
assert 'Uzun vadeli sorumlulukları kim yönetir?' in norm(5), 'Page 6 missing UmK question'
assert 'Michael Burton & Michiko Nitta' in norm(9) and 'Luiza Prado & Pedro Oliveira' in norm(9) and 'İçerik notu' in norm(9), 'Page 10 missing advisory/debate'
assert 'Hangi mücadele görünmez olur?' in norm(12), 'Page 13 missing maintenance question'
print('MONO PDF OK:', len(doc), 'pages, size:', rects)
`
  console.log(execFileSync('python', ['-'], { input: pyMerge, env: { ...process.env, PYTHONUTF8: '1' }, encoding: 'utf8' }).trim())

  // PART B: Render 4 Looping Monochrome Rotating 3D GIFs (480x480, 24 frames each)
  await page.setViewportSize({ width: 480, height: 480 })
  const gifJobs = [
    { name: 'colani-morph.gif', hash: '#/gif?kind=specimen&specimen=colani-morph&mode=solid', morphSweep: true },
    { name: 'umk-biocar.gif', hash: '#/gif?kind=specimen&specimen=umk-biocar&mode=wireframe', morphSweep: false },
    { name: 'character-turntable.gif', hash: '#/gif?kind=character&mode=solid', morphSweep: false },
    { name: 'futures-cone.gif', hash: '#/gif?kind=specimen&specimen=futures-cone&mode=solid', morphSweep: false },
  ]
  for (const job of gifJobs) {
    const jobDir = path.join(tmpGifDir, job.name.replace('.gif', ''))
    await fs.rm(jobDir, { recursive: true, force: true })
    await fs.mkdir(jobDir, { recursive: true })
    await page.goto(`${base}/?gif=1${job.hash}`, { waitUntil: 'networkidle' })
    await page.waitForFunction(() => Boolean(window.__turntableRef))
    await page.waitForTimeout(150)

    const frames = 24
    for (let i = 0; i < frames; i++) {
      const yaw = (i / frames) * Math.PI * 2 - 0.35
      const morphVal = job.morphSweep ? (Math.sin((i / frames) * Math.PI * 2 - Math.PI / 2) + 1) * 1.15 : 0
      await page.evaluate(({ y, m, sweep }) => {
        if (sweep) window.__turntableRef.setMorph(m)
        window.__turntableRef.setAngle(y, 0.16)
      }, { y: yaw, m: morphVal, sweep: job.morphSweep })
      await page.waitForTimeout(35)
      await page.screenshot({ path: path.join(jobDir, `f-${String(i).padStart(2, '0')}.png`) })
    }

    const pyGif = `
import glob, os, shutil
from PIL import Image
files = sorted(glob.glob(os.path.join(${JSON.stringify(jobDir)}, 'f-*.png')))
assert len(files) == 24
imgs = [Image.open(f).convert('L').convert('P', palette=Image.ADAPTIVE, colors=64) for f in files]
out_deliv = os.path.join(${JSON.stringify(gifOutDeliv)}, ${JSON.stringify(job.name)})
out_pub = os.path.join(${JSON.stringify(gifOutPublic)}, ${JSON.stringify(job.name)})
imgs[0].save(out_deliv, save_all=True, append_images=imgs[1:], duration=80, loop=0, optimize=True)
shutil.copyfile(out_deliv, out_pub)
print('GIF OK:', ${JSON.stringify(job.name)}, os.path.getsize(out_deliv), 'bytes')
`
    console.log(execFileSync('python', ['-'], { input: pyGif, env: { ...process.env, PYTHONUTF8: '1' }, encoding: 'utf8' }).trim())
  }

  assert.equal(errors.length, 0, errors.join('\n'))
} finally {
  await browser.close()
  srv.closeAllConnections?.()
  srv.close()
}
