// Run after build:deploy. Route all requests locally, including the mock classroom API.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright')
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const origin = 'https://quiz-test.vercel.app'
const errors = []
let room, state, players, answers
let dropAnswer = true
let dropReveal = true
let updates = 0

async function intercept(route) {
  const req = route.request()
  const { pathname } = new URL(req.url())
  if (pathname !== '/api/quiz') {
    if (pathname !== '/' && !/^\/(assets|fonts|images)\//.test(pathname)) return route.abort()
    return route.fulfill({ path: fileURLToPath(new URL('../..' + (pathname === '/' ? '/index.html' : pathname), import.meta.url)) })
  }
  const { action, payload, room: code } = req.postDataJSON()
  const send = json => route.fulfill({ json })
  if (action === 'open') {
    room = code
    state = { phase: 'lobby', questionIdx: 0 }
    players = {}
    answers = {}
    return send({ ok: true })
  }
  if (room !== code) return route.fulfill({ status: 409, json: { ok: false } })
  if (action === 'join') {
    players[payload.clientId] = payload
    return send({ ok: true, state })
  }
  if (action === 'answer') {
    if (dropAnswer) { dropAnswer = false; return route.abort() }
    answers[payload.questionIdx + ':' + payload.clientId] ??= payload
    return send({ ok: true })
  }
  if (action === 'host_read') return send({ state, players, answers })
  if (action === 'host_update') {
    assert.equal(++updates, 1, 'overlapping host writes')
    try {
      if (dropReveal && payload.phase === 'reveal') { dropReveal = false; return route.abort() }
      await new Promise(resolve => setTimeout(resolve, 100))
      state = payload
      return await send({ ok: true })
    } finally { updates-- }
  }
  assert.equal(action, 'state')
  return send({ state, totalPlayers: Object.keys(players).length })
}

try {
  const host = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const phone = () => browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const phones = [await phone(), await phone()]
  for (const page of [host, ...phones]) {
    page.setDefaultTimeout(16000)
    page.on('pageerror', e => errors.push(e.message))
    await page.route('**/*', intercept)
  }
  await phones[0].addInitScript(() => Object.defineProperty(window, 'sessionStorage', {
    get() { throw new DOMException('Storage disabled', 'SecurityError') },
  }))
  await host.goto(origin + '/#/quiz')
  const code = await host.locator('[data-host-room-code]').innerText()
  for (const [i, p] of phones.entries()) {
    await p.goto(origin + '/#/quiz?role=player&room=' + code)
    assert.equal(await p.locator('[data-locked-room]').innerText(), code)
    await p.fill('#player-nick', 'Test ' + i)
    await p.locator('form button[type=submit]').tap()
  }
  await host.fill('#quiz-pin', 'test-only')
  await host.locator('.quiz-pin-bar button').click()
  await host.locator('.player-tile').nth(1).waitFor()
  await host.locator('.pill-strip .quiz-cta').click()
  for (let q = 1; q <= 12; q++) {
    const label = 'SORU ' + q + ' / 12'
    for (const p of phones) await p.locator('.quiz-question-meta').filter({ hasText: label }).waitFor()
    await phones[0].locator('.quiz-opt-btn').first().tap()
    await host.locator('.quiz-actions button').filter({ hasText: '1 / 2' }).waitFor()
    assert.equal(state.phase, 'question')
    await phones[1].locator('.quiz-opt-btn').nth(1).tap()
    const pause = host.locator('.quiz-actions .obs-btn-ghost')
    await pause.waitFor()
    if (q === 2) await pause.click()
    for (const p of phones) await p.locator('.quiz-shell h2').filter({ hasText: 'Doğru' }).waitFor()
    if (q === 1) {
      assert.equal(dropAnswer || dropReveal, false)
      for (const p of [host, ...phones]) assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth))
      await host.screenshot({path: '.impeccable/review/quiz-auto.png'})
      await phones[0].screenshot({path: '.impeccable/review/quiz-auto-mobile.png'})
    }
    if (q === 2) {
      await host.waitForTimeout(5200)
      assert.equal(state.phase, 'reveal')
      await host.locator('.quiz-actions .obs-btn-primary').click()
    }
    console.log('Verified round', q)
  }
  for (const p of [host, ...phones]) await p.locator('tbody tr').nth(1).waitFor()
  assert.equal(Object.keys(answers).length, 24)
  assert.equal(state.phase, 'results')
  assert.deepEqual(errors, [])
  console.log('QUIZ ROOM PASS')
} finally {
  await browser.close()
}
