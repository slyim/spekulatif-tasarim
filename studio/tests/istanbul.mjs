import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright')
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
try {
  for (const width of [1366, 390]) {
    const mobile = width === 390
    const page = await browser.newPage({ viewport: { width, height: mobile ? 844 : 768 }, hasTouch: mobile })
    await page.goto(new URL('#/slides?step=13', process.argv[2] || 'http://localhost:5173/').href)
    const buttons = page.locator('.city g[role=button]')
    await buttons.first().waitFor()
    assert.equal(await buttons.count(), 8)
    await page.evaluate(() => Promise.all([...document.images].map(image => image.decode())))
    const check = async name => assert.equal(await page.locator('.city img.visible').getAttribute('src'), './images/istanbul/' + name + '.webp')
    await check('bugun')
    assert.equal(await page.locator('nav').count(), 0)
    await page.emulateMedia({ reducedMotion: mobile ? 'reduce' : 'no-preference' })

    const futureMumkun = page.locator('.city g[aria-label="Mümkün"] text').first()
    const futureMakul = page.locator('.city g[aria-label="Makul"] text').first()
    const futureMuhtemel = page.locator('.city g[aria-label="Muhtemel"] text').first()
    const futureMuhtemelGroup = page.locator('.city g[aria-label="Muhtemel"]')
    const pastMumkun = page.locator('.city g[aria-label="Geçmiş · Mümkün"] text').first()
    const pastMakul = page.locator('.city g[aria-label="Geçmiş · Makul"] text').first()
    const pastMuhtemel = page.locator('.city g[aria-label="Geçmiş · Muhtemel"] text').first()
    const pref = page.locator('.city g[aria-label="Tercih edilen"] text').first()
    const bugun = page.locator('.city g[aria-label="Bugün"] text').first()

    await futureMumkun.hover()
    await check('mumkun')
    await page.mouse.move(10, 10)
    await check('bugun')

    if (mobile) {
      await pastMumkun.tap()
      await check('gecmis-mumkun')
      await pastMakul.tap()
      await check('gecmis-makul')
      await pastMuhtemel.tap()
      await check('gecmis-muhtemel')
      await futureMakul.tap()
      await check('makul')
      await pref.tap()
      await check('tercih')
      await bugun.tap()
      await check('bugun')
    } else {
      await pastMumkun.click()
      await check('gecmis-mumkun')
      await pastMakul.click()
      await check('gecmis-makul')
      await pastMuhtemel.click()
      await check('gecmis-muhtemel')

      await futureMakul.click()
      await futureMuhtemel.hover()
      await check('muhtemel')
      await pref.hover()
      await check('tercih')
      await page.mouse.move(5, 5)
      await check('makul')

      await futureMuhtemel.click()
      assert.equal(await futureMuhtemelGroup.getAttribute('aria-pressed'), 'true')
      await page.getByRole('heading', { name: 'İstanbul 2050' }).waitFor({ timeout: 3000 })
      await page.getByText('2050 · İki kıyıyı kaplayan otoyollar ve yoğun trafik').waitFor({ timeout: 3000 })

      await bugun.click()
      await page.mouse.move(5, 5)
      await check('bugun')
      await page.getByText('Bugün · Üsküdar kıyısı ve Kız Kulesi’nden mevcut durum').waitFor({ timeout: 3000 })
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.city img.visible')).opacity === '1', null, { timeout: 3000 })
    }
    await page.keyboard.press('ArrowRight')
    await page.locator('[data-step="14"]').waitFor()
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth && document.body.scrollHeight <= innerHeight))
  }
  console.log('ISTANBUL DUAL CONE PASS')
} finally {
  await browser.close()
}
