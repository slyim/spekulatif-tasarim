import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright')
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
try {
  for (const width of [1366, 390]) {
    const mobile = width === 390
    const page = await browser.newPage({ viewport: { width, height: mobile ? 844 : 768 }, hasTouch: mobile })
    await page.goto(new URL('#/slides?step=4', process.argv[2] || 'http://localhost:5173/').href)
    const buttons = page.locator('.futures button')
    await buttons.first().waitFor()
    await page.evaluate(() => Promise.all([...document.images].map(image => image.decode())))
    const check = async name => assert.equal(await page.locator('.city img.visible').getAttribute('src'), './images/istanbul/' + name + '.webp')
    await check('mumkun')
    if (mobile) {
      await buttons.last().tap()
      await check('tercih')
    } else {
      await buttons.nth(1).click()
      await buttons.nth(2).hover()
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
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth && document.body.scrollHeight <= innerHeight))
  }
} finally {
  await browser.close()
}
