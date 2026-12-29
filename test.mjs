import { chromium } from 'playwright'
import { checkLayout } from './scripts/layout.mjs'
import assert from 'node:assert/strict'
import { resolve, refName, configFor, sources } from './lib/routes.js'
import { original } from './lib/book.js'
import { entries } from './scripts/common.mjs'

const url = process.env.URL || 'http://127.0.0.1:5173/'
const all = process.argv.includes('--all')
const errors = [],
  requests = [],
  httpErrors = []
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--enable-unsafe-swiftshader'],
})
const context = await browser.newContext({
  locale: 'zh-CN',
  viewport: { width: 1440, height: 900 },
  reducedMotion: 'reduce',
  permissions: ['clipboard-read', 'clipboard-write'],
})
// Chromium reports skipped ResizeObserver notifications as window errors,
// which are not always surfaced as Playwright page errors.
await context.addInitScript(() => {
  window.addEventListener('error', event => {
    if (event.message?.includes('ResizeObserver')) console.error(event.message)
  })
})
const page = await context.newPage()
page.setDefaultTimeout(30000)
page.on('request', r => requests.push(r.url()))
page.on('response', r => {
  if (r.status() >= 400) httpErrors.push([r.status(), r.url()])
})
page.on('pageerror', e => {
  errors.push(e.message)
  console.error(e.message)
})
page.on('console', m => {
  if (m.type() === 'error' || /WebGL.*(INVALID|CONTEXT_LOST)/.test(m.text())) {
    errors.push(m.text())
    console.error(m.text().slice(0, 300))
  }
})
const click = q => page.locator(q).click()
const content = q => page.locator(q).textContent()
const attr = (q, k) => page.locator(q).getAttribute(k)
const playing = async () => (await attr('#play', 'aria-label')) === '暂停'
const ready = async () => {
  await page.waitForSelector('.stage[aria-busy=false] #notice[hidden]', { state: 'attached' })
  await page.waitForFunction(() => document.getElementById('canvas').width > 16)
}
const noErrors = () => {
  assert.deepEqual(errors, [])
  assert.deepEqual(httpErrors, [])
}
async function waitLayout() {
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))))
}
async function go(key, verify = true) {
  const target = resolve('#' + key)
  const changed = await page.evaluate(k => {
    if (location.hash === '#' + k) return false
    location.hash = k
    return true
  }, key)
  if (changed)
    await page.waitForFunction(
      n => document.getElementById('number').textContent === n,
      refName(target.item, target.num)
    )
  await ready()
  if (verify) await checkCurrent(target)
}
async function checkCurrent(target) {
  const { item, num, params } = target
  const m = entries[item.index],
    config = configFor(m, num, params)
  const state = await page.evaluate(() => ({
    selected: document.querySelector('#list button[aria-current]')?.title,
    number: document.querySelector('#number').textContent,
    title: document.querySelector('h1').textContent,
    controls: [...document.querySelectorAll('#knobs input[type=range], #knobs select')].map(e => +e.value),
    labels: document.querySelectorAll('#labels .tag').length,
    description: document.querySelector('#description').textContent,
  }))
  assert.equal(m.key, item.key)
  assert.equal(state.number, refName(item, num))
  assert.equal(state.title, m.aliases?.[num] || m.title)
  assert.ok(state.selected?.startsWith(m.title + ' · '), m.key + ' 当前卡片错误')
  assert.deepEqual(state.controls, config, m.key + ' 参数错误')
  assert.ok(state.labels > 0 && state.description.length > 5)
  noErrors()
}
const dimensions = (width, height) => checkLayout(page, width, height)
function modelPath(m) {
  // Dev server, or a production filename with Vite's content hash.
  return new RegExp('/(?:models/' + m.file + '|assets/' + m.file + '-[\\w-]{8})\\.js(?:[?#]|$)')
}
async function initial() {
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  await ready()
  await checkCurrent(resolve(''))
  await page.waitForFunction(() => document.querySelector('#list img')?.naturalWidth > 0)
  const net = await page.evaluate(() => {
    const resources = performance.getEntriesByType('resource')
    return {
      scripts: resources.filter(x => /\.js(\?|$)/.test(x.name)).map(r => r.name.split('/').pop().split('?')[0]),
      webp: resources.filter(x => x.name.includes('.webp')).length,
      encodedBytes: resources.reduce((sum, r) => sum + r.encodedBodySize, 0),
      dom: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),
    }
  })
  console.log('First load', net)
  assert.equal(+(await content('#total')), entries.length)
  const images = new Set(requests.filter(u => u.includes('.webp')))
  assert(images.size > 0 && images.size < 12, '首屏加载了太多缩略图 ' + images.size)
  const loadedModels = () => entries.filter(m => requests.some(url => modelPath(m).test(url))).map(m => m.key)
  assert.deepEqual(loadedModels(), ['b92'], 'Only the selected mechanism should be requested at startup')
  const before = new Set(requests.filter(s => /\.js(\?|$)/.test(s)))
  await click('#all')
  await waitLayout()
  assert.equal(await page.locator('.gallery button').count(), entries.length)
  assert((await content('#result')).includes('507'))
  assert.deepEqual(
    new Set(requests.filter(s => /\.js(\?|$)/.test(s))),
    before,
    '打开目录不应加载其他机构的代码'
  )
  await click('#close')
  // These three entries shared a single family before the split. Selecting
  // a second figure of the same entry must reuse its existing module.
  await go('b93')
  assert.deepEqual(loadedModels(), ['b92', 'b93'])
  const scripts = () => requests.filter(url => /\.js(\?|$)/.test(url))
  const fetched = scripts()
  await go('b279')
  await go('b92')
  assert.deepEqual(scripts(), fetched)
  console.log('Lazy loading verified for startup, browsing, siblings and variants.')
}
async function playback() {
  assert(!(await playing()))
  await click('#restart')
  assert.equal(await content('output'), '0°')
  await page.keyboard.press('ArrowRight')
  assert.equal(await content('output'), '1°')
  await page.keyboard.press('Shift+ArrowLeft')
  assert.equal(await content('output'), '351°')
  await click('#speed')
  await click('#speeds button:last-child')
  await click('#reverse')
  await click('#play')
  await page.waitForFunction(() => parseFloat(document.querySelector('output').textContent) < 345)
  await click('#play')
  await click('#reverse')
  const rect = await page.locator('#phase').boundingBox()
  await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2)
  assert(Math.abs(parseFloat(await content('output')) - 180) < 2)
  await click('#tags')
  assert(await page.locator('#labels').isHidden())
  const shot = async () => {
    await waitLayout()
    return page.locator('canvas').screenshot()
  }
  const original = await shot()
  await click('#plus')
  assert(!original.equals(await shot()), '缩放未生效')
  await click('#minus')
  for (const name of ['正面', '右侧', '背面', '俯视', '仰视', '左侧', '立体']) {
    await click('#views')
    await page.getByRole('button', { name, exact: true }).click()
    if (name !== '立体') assert(!original.equals(await shot()), name + '视角没有改变')
  }
  await page.mouse.move(740, 380)
  await page.mouse.down()
  await page.mouse.move(981, 460, { steps: 6 })
  await page.mouse.up()
  assert(!original.equals(await shot()), '拖动未生效')
  await click('#tags')
  await click('#full')
  await page.waitForSelector('body.fullscreen')
  assert(await page.locator('.library').isHidden())
  await click('#full')
  await page.waitForSelector('body:not(.fullscreen)')
  await click('#help')
  await page.keyboard.press('Escape')
}
async function controls() {
  const range = '#knobs input[type=range]',
    number = '#knobs input[type=number]'
  const control = page.locator(range).first()
  const old = await control.inputValue()
  await control.focus()
  await page.keyboard.press('Home')
  await page.waitForFunction(() => location.hash.includes('~'))
  assert.notEqual(await control.inputValue(), old)
  const entry = page.locator(number).first()
  await entry.fill(old)
  await entry.press('Enter')
  await waitLayout()
  assert.equal(await control.inputValue(), old)
  await entry.fill('9999')
  await entry.press('Enter')
  await waitLayout()
  assert.equal(await control.inputValue(), await control.getAttribute('max'))
  const copy = async () => {
    await click('#copy')
    await page.waitForFunction(() => document.querySelector('#feedback').textContent.length > 0)
    return page.evaluate(() => navigator.clipboard.readText())
  }
  const shared = await copy()
  assert(shared.includes('~') && shared.includes('@'))
  const current = resolve(new URL(shared).hash)
  assert(current.camera?.length === 7)
  await click('#resetParams')
  await waitLayout()
  assert(!page.url().includes('~'))
  assert.equal(await control.inputValue(), old)
  await page.goto(shared)
  await ready()
  await checkCurrent(current)
  assert(!(await playing()))
  assert(Math.abs(parseFloat(await content('output')) - 180) < 2)
  const repeated = resolve(new URL(await copy()).hash)
  assert(
    current.camera.every((v, i) => Math.abs(v - repeated.camera[i]) < 0.0002),
    '复制角度未还原'
  )
  await click('#home')
  const flywheel = page.locator('.tag').first()
  await page.waitForTimeout(75)
  const xy = await flywheel.evaluate(t => {
    const { x, y } = t.getBoundingClientRect()
    return { x, y }
  })
  await page.mouse.dblclick(xy.x, xy.y)
  await waitLayout()
  assert(resolve(new URL(await copy()).hash).camera[3] > 1, '双击零件未放大')
}
async function catalogTest() {
  await click('#sources')
  const credits = await content('.source-info')
  assert(credits.includes('Henry T. Brown') && credits.includes('1903 年第 20 版'))
  assert(credits.includes('独立制作') && credits.includes('其他参考'))
  assert.equal(credits.split('507movements.com').length, 2)
  assert.equal(await page.locator('.source-info a[href*="507movements.com"]').count(), 0)
  await click('#close')
  await click('#save')
  await page.reload()
  await ready()
  assert.equal(await attr('#save', 'aria-pressed'), 'true')
  await click('#all')
  await page.selectOption('#order', 'saved')
  assert.equal(await page.locator('.gallery button').count(), 1)
  await page.selectOption('#order', 'number')
  await click('#filter-kind')
  await page.getByRole('button', { name: '齿轮', exact: true }).click()
  await click('#showResults')
  assert((await page.locator('.gallery button').count()) >= 4)
  await page.fill('#search', '9999')
  assert(await page.locator('#empty').isVisible())
  await page.fill('#search', '图 301')
  assert.equal(await page.locator('.gallery button').count(), 1)
  await page.press('#search', 'Enter')
  await page.waitForSelector('h1:has-text("双轮擒纵侧面")')
  await ready()
  await click('#variants')
  assert((await attr('.citation [data-ref="301"] + a', 'href')) === original(301))
  assert((await content('.source-credit')).includes('独立制作'))
  assert.doesNotMatch(await content('#content'), /507movements\.com/)
  assert((await content('.citation [data-ref="301"] + a')).includes('第 80 页'))
  await click('button[data-ref="300"]')
  await page.waitForSelector('h1:has-text("双轮擒纵正面")')
  await click('#principle')
  assert((await content('#content')).includes('工作原理'))
  await click('#close')
  await page.keyboard.press('/')
  await page.fill('#search', '旋转变直线')
  assert((await content('.gallery')).includes('曲柄滑块'))
  await page.fill('#search', '交叉带传动')
  await click('.gallery button:first-child')
  await page.waitForSelector('h1:has-text("交叉带传动")')
  await ready()
  assert.equal(await attr('#number', 'hidden'), null)
  await go('b445')
  assert.equal(await content('#reading'), '14°')
  await go('b446')
  assert.equal(await content('#reading'), '180°')
  await go('b262')
  await page.locator('#knobs select').first().selectOption('1')
  await waitLayout()
  assert(await page.locator('#knobs input[type=range]').first().isDisabled())
  await go('b242')
  await page.locator('#knobs input[type=range]').first().press('End')
  await waitLayout()
  assert.equal(await content('#metric'), '制动保持')
  await go('b507')
  assert((await content('#metric')).includes('25,000'))
  await page.locator('#knobs select').first().selectOption('1')
  await waitLayout()
  assert((await content('#metric')).includes('20,000'))
  await page.evaluate(() => {
    for (const n of [81, 137, 391, 466, 241, 211]) location.hash = 'b' + n
  })
  await page.waitForFunction(() => document.getElementById('number').textContent === 'FIG. 211')
  await ready()
  await checkCurrent(resolve('#b211'))
  await click('#prev')
  await waitLayout()
  await click('#next')
  for (let i = 1; i <= 12; i++) await go('m' + i)
}
async function delayedResponse() {
  if (!url.includes('127.0.0.1')) return
  // Delay an unvisited mechanism, switch before the import resolves, then
  // check that the late response cannot overwrite the newer assembly.
  const pattern = modelPath(sources.get(159))
  let release
  const barrier = new Promise(r => {
    release = r
  })
  await page.route(pattern, async route => {
    await barrier
    await route.continue()
  })
  const waiting = page.waitForRequest(pattern)
  await page.evaluate(() => {
    location.hash = 'b159'
  })
  await waiting
  const done = page.waitForResponse(pattern)
  await go('b92')
  release()
  await done
  await page.unroute(pattern)
  await waitLayout()
  await checkCurrent(resolve('#b92'))
}
async function responsive() {
  for (const [w, h] of [
    [1366, 768],
    [1024, 720],
    [820, 840],
    [375, 812],
    [320, 658],
    [844, 390],
    [667, 375],
    [568, 320],
    [390, 720],
    [430, 932],
  ]) {
    await dimensions(w, h)
    if (w <= 975) {
      await click('#adjust')
      await dimensions(w, h)
      await click('#adjust')
    }
  }
  await dimensions(375, 812)
  for (const id of [92, 19, 41, 102, 507, 487, 469, 506, 503, 486, 304, 52]) {
    await go('b' + id)
    await dimensions(375, 812)
    await click('#adjust')
    await dimensions(375, 812)
    await click('#adjust')
  }
  await click('#all')
  await page.fill('#search', '092')
  await click('.gallery button:first-child')
  await page.waitForSelector('h1:has-text("曲柄滑块机构")')
  await ready()
}
async function sweep() {
  await dimensions(1366, 865)
  for (const n of [...sources.keys()].sort((a, b) => a - b)) {
    await go('b' + n)
    if (process.argv.includes('--adjust') && n === sources.get(n).refs[0]) {
      const edited = await page.evaluate(async () => {
        const input = document.querySelector('#knobs :is(input[type=range],select):enabled')
        const initial = location.hash
        const value = input.value
        if (input.options) input.value = [...input.options].find(o => !o.disabled && o.value !== value).value
        else input.value = value === input.min ? input.max : input.min
        input.dispatchEvent(new Event('input', { bubbles: true }))
        await new Promise(r => requestAnimationFrame(r))
        const edited = location.hash
        const button = document.getElementById('resetParams')
        button.click()
        await new Promise(r => requestAnimationFrame(r))
        return initial !== edited && location.hash === initial && input.value === value
      })
      assert.ok(edited, '参数调节或重置失败 ' + n)
    }
    if (n % 50 === 0) console.log('Rendered', n)
  }
  console.log('All 507 source links opened in WebGL.')
}
try {
  await initial()
  await playback()
  await controls()
  await delayedResponse()
  await catalogTest()
  await responsive()
  if (all) await sweep()
  noErrors()
  console.log('Browser checks passed', url)
} catch (e) {
  console.error('Failed at', page.url())
  await page.screenshot({ path: '/tmp/atlas-failure.png', fullPage: true })
  throw e
} finally {
  await browser.close()
}
