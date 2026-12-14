import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright')
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
try {
  for (const width of [1366, 390]) {
    const mobile = width === 390
    const page = await browser.newPage({ viewport: { width, height: mobile ? 844 : 768 }, hasTouch: mobile })
    await page.goto(new URL('#/slides?step=12', process.argv[2] || 'http://localhost:5173/').href)
    const buttons = page.locator('.city g[role=button]')
    await buttons.first().waitFor()
    await page.evaluate(() => Promise.all([...document.images].map(image => image.decode())))
    const check = async name => assert.equal(await page.locator('.city img.visible').getAttribute('src'), './images/istanbul/' + name + '.webp')
    await check('bugun')
    assert.equal(await page.locator('nav').count(), 0)
    const labels = page.locator('.city text')
    await page.emulateMedia({ reducedMotion: mobile ? 'reduce' : 'no-preference' })
    await labels.first().hover()
    await check('mumkun')
    if (mobile) {
      assert.equal(await page.locator('.city img.visible').evaluate(el => getComputedStyle(el).opacity), '1')
    } else {
      const opacity = await page.locator('.city img').evaluateAll(images => {
        for (const image of images) {
          for (const motion of image.getAnimations()) {
            if (motion.transitionProperty === 'opacity') motion.currentTime = 800
          }
        }
        return images.map(image => Number(getComputedStyle(image).opacity))
      })
      assert.ok(opacity[0] > .4 && opacity[0] < .6 && opacity[4] > .4 && opacity[4] < .6)
    }
    await page.mouse.move(10,10)
    await check('bugun')
    if (mobile) {
      await labels.nth(1).tap()
      await check('makul')
      await labels.nth(3).tap()
      await check('tercih')
      await labels.last().tap()
      await check('bugun')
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
      await page.getByRole('heading', { name: 'Ya kıyılar otoyola dönüşseydi?' }).waitFor({ timeout: 3000 })
      await labels.last().click()
      await page.mouse.move(5, 5)
      await check('bugun')
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.city img.visible')).opacity === '1', null, { timeout: 3000 })
    }
    await page.keyboard.press('ArrowRight')
    await page.locator('[data-step="13"]').waitFor()
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth && document.body.scrollHeight <= innerHeight))
  }
} finally {
  await browser.close()
}
