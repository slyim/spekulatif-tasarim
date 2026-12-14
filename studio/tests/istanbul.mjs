import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright')
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
try {
  for (const width of [1366, 390]) {
    const mobile = width === 390
    const page = await browser.newPage({ viewport: { width, height: mobile ? 844 : 768 }, hasTouch: mobile })
    await page.goto(new URL('#/slides?step=4', process.argv[2] || 'http://localhost:5173/').href)
    const buttons = page.locator('.city g[role=button]')
    await buttons.first().waitFor()
    await page.evaluate(() => Promise.all([...document.images].map(image => image.decode())))
    const check = async name => assert.equal(await page.locator('.city img.visible').getAttribute('src'), './images/istanbul/' + name + '.webp')
    await check('tercih')
    assert.equal(await page.locator('nav').count(), 0)
    const labels = page.locator('.city text')
    await labels.first().hover()
    await check('mumkun')
    await page.mouse.move(10,10)
    await check('tercih')
    if (mobile) {
      await labels.nth(1).tap()
      await check('makul')
      await labels.last().tap()
      await check('tercih')
    } else {
      await labels.nth(1).click()
      await labels.nth(2).hover()
      await check('muhtemel')
      await page.locator('.city ellipse').hover()
      await check('tercih')
      await page.mouse.move(5, 5)
      await check('makul')
      await page.keyboard.press('Tab')
      await check('muhtemel')
      await page.keyboard.press('Enter')
      assert.equal(await buttons.nth(2).getAttribute('aria-pressed'), 'true')
    }
    await page.keyboard.press('ArrowRight')
    await page.locator('[data-step="5"]').waitFor()
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth && document.body.scrollHeight <= innerHeight))
  }
} finally {
  await browser.close()
}
