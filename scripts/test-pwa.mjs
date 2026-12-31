// Test the generated site under the same subpath as GitHub Pages. All writes,
// including the "clear" test, take place in an isolated Playwright profile.
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { extname } from 'node:path'
import { strict as assert } from 'node:assert'
import { catalog, resolve, refName, configFor } from '../lib/routes.js'
import { entries } from './common.mjs'
import { checkGalleryPreviews } from './layout.mjs'
import { englishName } from '../lib/i18n.js'

const worker = readFileSync('docs/sw.js', 'utf8')
const manifest = JSON.parse(readFileSync('docs/manifest.webmanifest', 'utf8'))
const build = JSON.parse(worker.match(/const config = (\{[^\n]+\})/)[1])
const types = {
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.webmanifest': 'application/manifest+json',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
}
const path = '/motion-atlas/'
const remote = Boolean(process.env.URL)
let address = process.env.URL
let server,
  allowNetwork = true,
  artificialUpdate = false,
  failOnce = '',
  cachedMiss = '',
  corruptOnce = '',
  blockPack = '',
  backlog = 0
const network = []
if (!remote) {
  server = createServer(async (req, res) => {
    const pathname = new URL(req.url, 'http://127.0.0.1').pathname
    if (!pathname.startsWith(path)) {
      res.writeHead(404).end()
      return
    }
    const file = pathname.slice(path.length) || 'index.html'
    network.push(file)
    if (!allowNetwork) {
      res.writeHead(503).end('Offline')
      return
    }
    if (file === blockPack) {
      res.writeHead(404).end('Batch blocked')
      return
    }
    if (file === cachedMiss) {
      cachedMiss = ''
      res.writeHead(404, { 'Cache-Control': 'public, max-age=600' }).end('Temporarily missing')
      return
    }
    if (file === failOnce) {
      failOnce = ''
      res.writeHead(503).end('Try again')
      return
    }
    if (backlog) await new Promise(r => setTimeout(r, backlog))
    try {
      let body = readFileSync('docs/' + file)
      if (file === corruptOnce) {
        corruptOnce = ''
        body = body.subarray(0, Math.floor(body.length / 2))
      }
      if (artificialUpdate) {
        if (file === 'sw.js') {
          const next = {
            ...build,
            version: 'updated-release',
            revisions: { ...build.revisions, 'index.html': 'changed' },
          }
          body = worker.replace(JSON.stringify(build), JSON.stringify(next))
        }
        if (file === 'index.html') body = body.toString().replace('<html ', '<html data-updated="true" ')
      }
      res
        .writeHead(200, {
          'Content-Type': types[extname(file)] || 'application/octet-stream',
          'Cache-Control': file === 'sw.js' ? 'no-cache' : 'public,max-age=600',
        })
        .end(body)
    } catch {
      res.writeHead(404).end()
    }
  }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  address = 'http://127.0.0.1:' + server.address().port + path
}
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
const batches = new Set()
const context = await browser.newContext({
  locale: 'zh-CN',
  viewport: { width: 1320, height: 842 },
  reducedMotion: 'reduce',
})
context.on('response', response => {
  if (response.url().includes('/offline/')) batches.add(response.url())
  if (remote && response.status() >= 400) console.log('HTTP error', response.url(), response.status())
})
let page
async function newTab() {
  const tab = await context.newPage()
  tab.on('pageerror', e => {
    errors.push(e.message)
    console.error('Page error', e.message)
  })
  tab.setDefaultTimeout(remote ? 90000 : 30000)
  return tab
}
const click = s => page.locator(s).click()
const text = s => page.locator(s).textContent()
const waitText = (s, t) =>
  page.waitForFunction(([s, t]) => document.querySelector(s)?.textContent.includes(t), [s, t])
const waitWorker = () => page.waitForFunction(() => navigator.serviceWorker.controller)
async function ready(n, english = false) {
  const m = resolve('#b' + n)
  await page.waitForFunction(
    title =>
      document.querySelector('.stage[aria-busy=false] #notice[hidden]') &&
      document.getElementById('number')?.textContent === title,
    refName(m.item, n)
  )
  const heading = await text('h1')
  const name = m.item.aliases[n] || m.item.title
  assert.equal(heading, english ? englishName(name) : name)
  if (english) {
    const visible = await page.locator('article,#labels').allTextContents()
    assert.doesNotMatch(visible.join(' '), /\p{Script=Han}|undefined/u, 'Figure ' + n)
  }
}
async function inventory() {
  return await page.evaluate(async () => {
    const keys = (await caches.keys()).filter(k =>
      k.startsWith('motion-atlas:' + location.pathname.replace(/index\.html$/, '') + ':')
    )
    return Promise.all(
      keys.map(async name => {
        const entries = await (await caches.open(name)).keys()
        return { name, paths: entries.map(e => new URL(e.url).pathname.split('/').slice(2).join('/')) }
      })
    )
  })
}
async function online(on) {
  allowNetwork = on
  await context.setOffline(!on)
  await page.waitForFunction(v => navigator.onLine === v, on)
}
async function reloadOffline(hash) {
  const old = page
  page = await newTab()
  await old.close()
  const response = await page.goto(address + hash, { waitUntil: 'domcontentloaded' })
  assert(response?.fromServiceWorker(), '离线启动没有使用 Service Worker')
  await waitWorker()
}
async function status() {
  await click('#app')
  await waitText('#localCount', '可离线使用')
}
// Verify the real success and error paths independently of the PWA cache.
async function previewStyles() {
  const tab = await browser.newPage({
    locale: 'zh-CN',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
    viewport: { width: 1440, height: 900 },
  })
  try {
    const webp = Buffer.from(
      await tab.evaluate(() => {
        const canvas = document.createElement('canvas')
        canvas.width = 420
        canvas.height = 244
        canvas.getContext('2d').fillRect(0, 0, 420, 244)
        return canvas.toDataURL('image/webp').split(',')[1]
      }),
      'base64'
    )
    let fail = true
    await tab.route(/\/thumb\/(1|2)\.webp(?:\?.*)?$/, route => {
      const first = new URL(route.request().url()).pathname.endsWith('/1.webp')
      if (first) return route.fulfill({ contentType: 'image/webp', body: webp })
      if (fail) return route.abort()
      return route.continue()
    })
    await tab.goto(address)
    await tab.waitForSelector('.stage[aria-busy=false]')
    await tab.click('#all')
    for (const scope of ['#list', '.gallery']) {
      await tab.waitForFunction(s => document.querySelector(s + ' img')?.naturalWidth > 0, scope)
      const info = await tab
        .locator(scope + ' img')
        .first()
        .evaluate(img => [
          img.naturalWidth,
          getComputedStyle(img).opacity,
          img.classList.contains('placeholder'),
          img.clientWidth > img.parentElement.clientWidth * 0.8,
        ])
      assert.deepEqual(
        info,
        [420, '1', false, true],
        scope + ' rejected a valid thumbnail: ' + JSON.stringify(info)
      )
      await tab.waitForFunction(s => document.querySelectorAll(s + ' img')[1].src.endsWith('/nut.svg'), scope)
      assert.equal(
        await tab
          .locator(scope + ' img')
          .nth(1)
          .getAttribute('class'),
        'placeholder'
      )
    }
    fail = false
    await tab.context().setOffline(true)
    await tab.waitForFunction(() => !navigator.onLine)
    await tab.context().setOffline(false)
    await tab.waitForFunction(
      () =>
        navigator.onLine &&
        ['#list', '.gallery'].every(s => {
          const img = document.querySelectorAll(s + ' img')[1]
          return (
            img.complete &&
            img.naturalWidth > 0 &&
            !img.classList.contains('placeholder') &&
            img.getAttribute('src') === img.dataset.src
          )
        })
    )
    console.log('Nonstandard previews, failures and reconnection passed on both surfaces')
  } finally {
    await tab.close()
  }
}
// The fallback must work even before main.js, and a slow import must
// remain usable if its response finally arrives after the timeout.
async function loadRecovery() {
  const tab = await browser.newPage({
    locale: 'en-US',
    reducedMotion: 'reduce',
    viewport: { width: 375, height: 812 },
  })
  let release
  const barrier = new Promise(resolve => {
    release = resolve
  })
  try {
    await tab.route(address + build.entry, route => route.abort(), { times: 1 })
    const target = build.shell.find(path => path.startsWith('assets/' + catalog[0].file + '-'))
    assert(target)
    await tab.route(
      address + target,
      async route => {
        await barrier
        await route.continue()
      },
      { times: 1 }
    )
    await tab.goto(address + '#b92')
    await tab.waitForSelector('#retryBoot')
    assert.equal(await tab.locator('#retryBoot').innerText(), 'Update and retry')
    await tab.click('#retryBoot')
    await tab.waitForSelector('.stage[aria-busy=true] #notice.recovery')
    assert.match(await tab.locator('#notice').textContent(), /taking longer/)
    await tab.selectOption('#language', 'zh-CN')
    await tab.locator('#notice').getByRole('button', { name: '检查更新' }).click()
    await tab.waitForSelector('#updateApp')
    await tab.click('#close')
    release()
    await tab.waitForSelector('.stage[aria-busy=false]')
    assert(await tab.locator('#notice').isHidden())
    assert.equal(await tab.locator('h1').textContent(), catalog[0].title)
    assert.equal(new URL(tab.url()).hash, '#b92')
    console.log('Boot failure, slow model, language switch and late recovery passed')
  } finally {
    release()
    await tab.close()
  }
}
// Slow initial installation on a fresh profile, then switch models before
// the first service worker takes control. All three should survive a restart.
async function earlyVisits() {
  const fresh = await browser.newContext({ reducedMotion: 'reduce' })
  try {
    const tab = await fresh.newPage()
    await tab.addInitScript(() => {
      const worker = navigator.serviceWorker
      const register = worker.register.bind(worker)
      const wait = new Promise(resolve => {
        window.allowRegistration = resolve
      })
      worker.register = async (...args) => {
        await wait
        return register(...args)
      }
    })
    const show = code =>
      tab.waitForFunction(
        id => document.querySelector('.stage[aria-busy=false] #number')?.textContent === id,
        code.toUpperCase()
      )
    const ids = ['c001', 'c006', 'c036']
    await tab.goto(address + '#c001')
    for (const id of ids) {
      await tab.evaluate(id => (location.hash = id), id)
      await show(id)
    }
    await tab.evaluate(() => window.allowRegistration())
    await tab.waitForFunction(() => navigator.serviceWorker.controller)
    await tab.waitForFunction(
      async paths => {
        const stored = await Promise.all(paths.map(p => caches.match(p)))
        return stored.every(Boolean)
      },
      ids.flatMap(id => build.groups[id])
    )
    await fresh.setOffline(true)
    await tab.reload({ waitUntil: 'domcontentloaded' })
    for (const id of ids.toReversed()) {
      await tab.evaluate(id => (location.hash = id), id)
      await show(id)
    }
    console.log('All models visited during first install reopened offline')
  } finally {
    await fresh.close()
  }
}
async function launch() {
  await page.goto(address + '#b507')
  await ready(507)
  await waitWorker()
  const cdp = await context.newCDPSession(page)
  await cdp.send('Page.enable')
  const doc = await cdp.send('Page.getAppManifest')
  assert.equal(doc.url, address + 'manifest.webmanifest')
  assert.deepEqual(doc.errors, [])
  const web = JSON.parse(doc.data)
  assert.deepEqual(web, manifest)
  assert.equal(new URL(web.scope, doc.url).href, address)
  assert.equal(new URL(web.start_url, doc.url).href, address)
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors')
  assert.deepEqual(installabilityErrors, [])
  await page.waitForFunction(
    async ([name, paths]) => {
      const cache = await caches.open(name)
      const files = (await cache.keys()).map(r => r.url)
      return paths.every(path => files.some(url => url.endsWith('/' + path)))
    },
    ['motion-atlas:' + path + ':' + build.version, build.groups.b507]
  )
  const info = await inventory()
  assert.equal(info.length, 1)
  assert(await page.locator('#updatePrompt').isHidden(), 'First installation must not look like an update')
  assert(info[0].name.endsWith(build.version))
  assert(info[0].paths.length < 35, '首屏下载了过多文件')
  const installed = Object.keys(build.groups).filter(key =>
    build.groups[key].every(f => info[0].paths.includes(f))
  )
  assert.deepEqual(installed.sort(), ['b507', 'b92'], 'An unvisited model was precached')
  console.log('Manifest accepted; first launch cache:', info[0].paths.length, 'files')
  await click('#save')
  await status()
  await click('#close')
}
async function installUI() {
  // Headless Chromium exposes manifest/installability checks but not an OS
  // installation dialog. Stub only the browser prompt callbacks, never install
  // an application on the machine that runs these tests.
  await page.evaluate(() => {
    const event = new Event('beforeinstallprompt', { cancelable: true })
    event.prompt = async () => {
      document.body.dataset.prompted = 'yes'
      return { outcome: 'dismissed' }
    }
    window.dispatchEvent(event)
  })
  await status()
  await click('#installApp')
  assert.equal(await page.locator('body').getAttribute('data-prompted'), 'yes')
  assert(await page.locator('#installApp').isHidden())
  await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')))
  await waitText('#runMode', '已安装')
  await click('#close')
  const ios = await browser.newContext({
    locale: 'zh-CN',
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    isMobile: true,
    hasTouch: true,
    viewport: { width: 375, height: 812 },
    reducedMotion: 'reduce',
  })
  try {
    const phone = await ios.newPage()
    await phone.goto(address + '?open=offline')
    await phone.waitForSelector('#installGuide')
    assert((await phone.locator('#installGuide').innerText()).includes('添加到主屏幕'))
    for (const [width, height] of [
      [375, 812],
      [320, 600],
      [844, 390],
    ]) {
      await phone.setViewportSize({ width, height })
      assert(
        await phone.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector('dialog').scrollWidth <= innerWidth
        )
      )
    }
  } finally {
    await ios.close()
  }
  console.log('Simulated install prompt, standalone state and iPhone instructions passed')
}
async function checkPartial() {
  await online(false)
  await reloadOffline('#b507')
  await ready(507)
  await click('#sources')
  assert((await text('.source-info')).includes('独立制作'))
  await click('#close')
  assert.equal(await page.locator('#save').getAttribute('aria-pressed'), 'true')
  await page.selectOption('#knobs select', '1')
  await waitText('#metric', '20,000')
  await click('#resetParams')
  await waitText('#metric', '25,000')
  await click('#views')
  await page.getByRole('button', { name: '俯视', exact: true }).click()
  await click('#principle')
  assert((await text('#content')).includes('25,000'))
  await click('#close')
  await page.evaluate(() => (location.hash = 'b356'))
  await page.waitForSelector('#notice.offline-notice')
  await click('#notice button')
  assert.equal(await page.locator('#order').inputValue(), 'offline')
  assert.deepEqual(
    await page.locator('.gallery button').evaluateAll(nodes => nodes.map(b => b.dataset.model).sort()),
    ['b507', 'b92']
  )
  await click('#filter-kind')
  await page.getByRole('button', { name: '连杆', exact: true }).click()
  await click('#showResults')
  assert.equal(await page.locator('.gallery button').count(), 1)
  assert.equal(await page.locator('.gallery button').getAttribute('data-model'), 'b92')
  await click('#clearFilters')
  await page.fill('#search', '092')
  await click('.gallery button:first-child')
  await ready(92)
  await click('#all')
  await page.selectOption('#order', 'default')
  await page.fill('#search', '356')
  await page.waitForSelector('.gallery img.placeholder')
  await online(true)
  await page.waitForFunction(() => {
    const img = document.querySelector('.gallery img')
    return (
      img?.naturalWidth > 0 &&
      !img.classList.contains('placeholder') &&
      img.getAttribute('src') === img.dataset.src
    )
  })
  const module = build.groups.b356.find(p => p.startsWith('assets/' + resolve('#b356').item.file + '-'))
  if (!remote) {
    assert(module)
    cachedMiss = module
  }
  await click('.gallery button')
  await ready(356)
  if (!remote) assert.equal(network.filter(file => file === module).length, 2, 'Did not retry cached 404')
  console.log('Cold offline launch, controls, favourites, missing model and reconnection passed')
}
async function download() {
  await status()
  if (!remote) {
    backlog = 50
    await click('#downloadAll')
    await waitText('#downloadAll', '暂停下载')
    await click('#downloadAll')
    await waitText('#offlineMessage', '已暂停')
    const prior = (await inventory())[0].paths.length
    assert(prior < Object.keys(build.sizes).length)
    backlog = 0
    allowNetwork = false
    await click('#downloadAll')
    await waitText('#offlineMessage', '已保留进度')
    assert((await inventory())[0].paths.length >= prior)
    allowNetwork = true
    corruptOnce = build.packs.at(-2).file
    failOnce = build.packs.at(-3).file
    blockPack = build.packs.find(pack => !pack.gzip).file
    console.log('Pause and interrupted download recovery passed')
  }
  const start = network.length
  await click('#downloadAll')
  await page.waitForFunction(
    () =>
      document.querySelector('#downloadAll')?.textContent === '已全部下载' ||
      document.querySelector('#offlineMessage')?.textContent.includes('已保留进度')
  )
  if ((await text('#downloadAll')) !== '已全部下载') {
    const cache = (await inventory())[0]
    console.log(
      'Retry left missing',
      Object.keys(build.sizes).filter(k => !cache.paths.includes(k)),
      network.slice(-14)
    )
    throw new Error('Incomplete download')
  }
  const cache = (await inventory())[0]
  if (!remote) {
    const requests = network.slice(start)
    for (const n of [-3, -2]) assert(requests.filter(file => file === build.packs.at(n).file).length >= 2)
    assert(requests.filter(file => file === blockPack).length >= 3)
    assert(requests.some(file => file.startsWith('thumb/')))
    assert(requests.length < 100, 'Too many individual requests')
    blockPack = ''
    console.log('Transient error, truncated packet and fallback to original URLs passed')
  }
  const expected = Object.keys(build.sizes)
  assert.equal(cache.paths.filter(f => expected.includes(f)).length, expected.length)
  assert((await text('#localCount')).includes(catalog.length + ' / ' + catalog.length))
  console.log(
    'Complete offline cache:',
    expected.length,
    'files;',
    await text('#localSize'),
    batches.size,
    'distinct batches'
  )
  await click('#close')
}
async function checkOfflineCollection() {
  await online(false)
  const start = network.length
  await reloadOffline('?open=saved')
  await ready(92)
  await page.waitForSelector('.gallery button')
  assert.equal(await page.locator('#order').inputValue(), 'saved')
  assert.equal(await page.locator('.gallery button').count(), 1)
  await click('.gallery button')
  await ready(507)
  await page.selectOption('#language', 'en')
  await ready(507, true)
  await click('#principle')
  assert.match(await text('#content'), /25,000/)
  assert.doesNotMatch(await text('#content'), /\p{Script=Han}/u)
  await click('#close')
  await reloadOffline('#b507')
  await ready(507, true)
  await click('#all')
  await click('#filter-purpose')
  await page.getByRole('button', { name: 'Speed reduction', exact: true }).click()
  await click('#filter-scene')
  await page.getByRole('button', { name: 'Instruments', exact: true }).click()
  await click('#showResults')
  assert(await page.locator('.gallery button[data-model="b507"]').isVisible())
  await click('#clearFilters')
  await click('#close')
  assert.equal(await page.locator('#language').inputValue(), 'en')
  await click('#app')
  await waitText('#downloadAll', 'Downloaded')
  assert.doesNotMatch(await text('#content'), /\p{Script=Han}/u)
  await click('#close')
  const numbers = process.argv.includes('--all')
    ? Array.from({ length: 507 }, (_, i) => i + 1)
    : [1, 26, 31, 68, 92, 131, 241, 282, 301, 356, 415, 446, 456, 482, 490, 499, 505, 507]
  for (const n of numbers) {
    await page.evaluate(n => (location.hash = 'b' + n), n)
    await ready(n, true)
    const m = entries[resolve('#b' + n).item.index]
    assert.deepEqual(
      await page
        .locator('#knobs :is(input[type=range],select)')
        .evaluateAll(nodes => nodes.map(el => +el.value)),
      configFor(m, n)
    )
    if (n % 100 === 0) console.log('Offline render', n)
  }
  for (const collection of ['modern', 'curiosities', 'classics']) {
    const added = catalog.filter(m => m.collection === collection)
    for (const m of added) {
      await page.evaluate(key => (location.hash = key), m.key)
      await page.waitForFunction(
        id => document.querySelector('.stage[aria-busy=false] #number')?.textContent === id,
        refName(m)
      )
      assert.equal(await text('h1'), englishName(m.title))
    }
    await click('#all')
    await click('#' + collection)
    assert.equal(await page.locator('.gallery button').count(), added.length)
    await checkGalleryPreviews(page)
    await click('#' + collection)
    await click('#close')
    console.log('Offline', collection, 'collection and previews passed for', added.length, 'models')
  }
  await page.selectOption('#language', 'system')
  await page.evaluate(() => (location.hash = 'b241'))
  await ready(241)
  await click('#all')
  await page.fill('#search', '微差行星减速器')
  await page.waitForFunction(() => {
    const img = document.querySelector('.gallery img')
    return (
      img?.naturalWidth > 0 &&
      !img.classList.contains('placeholder') &&
      img.getAttribute('src') === img.dataset.src
    )
  })
  await click('#close')
  if (!remote)
    assert.deepEqual(
      network.slice(start).filter(f => f !== 'sw.js'),
      [],
      '断网运行时请求了服务器'
    )
  console.log('Offline language switching and English rendering passed for', numbers.length, 'original figures')
  await online(true)
}
async function upgrade() {
  await page.evaluate(async () => {
    await caches.open('user-other-app')
    await caches.open('motion-atlas:/different-app/:other')
  })
  // Legacy workers could cache the wrong bytes even when their inventory
  // advertised the right revision. Cover both the startup and lazy paths.
  const original = (await inventory())[0].name
  await page.evaluate(async name => {
    const cache = await caches.open(name)
    const bytes = await (await cache.match('./thumb/1.webp')).arrayBuffer()
    new Uint8Array(bytes)[bytes.byteLength - 1] ^= 1
    await cache.put('./thumb/1.webp', new Response(bytes, { headers: { 'Content-Type': 'image/webp' } }))
    await cache.put('./thumb/2.webp', await cache.match('./thumb/3.webp'))
  }, original)
  artificialUpdate = true
  await page.locator('#knobs input[type=range]').first().press('Home')
  await page.waitForFunction(() => location.hash.includes('~'))
  const prior = new URL(page.url()).hash
  await status()
  // Fail one update while a complete release is offline-ready.
  failOnce = 'index.html'
  await click('#updateApp')
  await waitText('#versionStatus', '已保留当前版本')
  const [previous] = await inventory()
  assert(previous.name.endsWith(build.version))
  assert.equal(previous.paths.length, Object.keys(build.sizes).length + 1)
  assert(await page.locator('#updatePrompt').isHidden())
  await click('#close')
  const start = network.length
  await page.evaluate(() => dispatchEvent(new Event('online')))
  await page.waitForSelector('#updatePrompt:not([hidden])')
  assert(!(await page.locator('html').getAttribute('data-updated')))
  assert.deepEqual(
    network
      .slice(start)
      .filter(f => f.startsWith('thumb/'))
      .sort(),
    ['thumb/1.webp', 'thumb/2.webp']
  )
  for (const locale of ['en', 'zh-CN']) {
    await page.selectOption('#language', locale)
    assert.equal(await text('#updateTitle'), locale === 'en' ? 'Update ready' : '新版已就绪')
    for (const [width, height] of [
      [320, 568],
      [375, 812],
      [844, 390],
      [1320, 842],
    ]) {
      await page.setViewportSize({ width, height })
      assert(
        await page.evaluate(() => {
          const banner = document.querySelector('#updatePrompt')
          return (
            banner.scrollWidth <= innerWidth &&
            banner.scrollHeight <= banner.clientHeight + 1 &&
            banner.getBoundingClientRect().bottom <=
              document.querySelector('main').getBoundingClientRect().top + 1
          )
        }),
        'Update prompt overflow ' + locale + ' ' + width
      )
    }
  }
  await click('#updateLater')
  assert(await page.locator('#updatePrompt').isHidden())
  assert.equal(await page.locator('#app').getAttribute('data-state'), 'update')
  await status()
  await waitText('#updateApp', '更新并重启')
  await click('#close')
  // Start another window. It should also discover an already waiting worker.
  const tab = await newTab()
  await tab.goto(address)
  await tab.waitForSelector('#updateNow')
  await Promise.all([page.waitForEvent('load'), tab.waitForEvent('load'), tab.click('#updateNow')])
  await tab.close()
  await ready(241)
  assert.equal(await page.locator('html').getAttribute('data-updated'), 'true')
  assert(new URL(page.url()).hash.startsWith(prior + '@'))
  const result = await inventory()
  assert.equal(result.length, 1)
  assert(result[0].name.endsWith('updated-release'))
  assert(await page.locator('#updatePrompt').isHidden())
  for (const file of ['thumb/1.webp', 'thumb/2.webp']) {
    const actual = await page.evaluate(
      async ([name, file]) => {
        const response = await (await caches.open(name)).match('./' + file)
        return Array.from(new Uint8Array(await response.arrayBuffer()))
      },
      [result[0].name, file]
    )
    assert(Buffer.from(actual).equals(readFileSync('docs/' + file)), file + ' still has stale bytes')
  }
  console.log('Stale thumbnail repair, bilingual prompt, postponement and explicit restart passed')
  const names = await page.evaluate(() => caches.keys())
  for (const key of ['user-other-app', 'motion-atlas:/different-app/:other']) assert(names.includes(key))
  await status()
  await waitText('#downloadAll', '已全部下载')
  await click('#close')
  console.log('Update kept the full offline collection, user settings and unrelated caches')
}
async function clear() {
  await status()
  await click('#clearLocal')
  await click('#keepLocal')
  assert.equal(await text('#downloadAll'), '已全部下载')
  await click('#clearLocal')
  await click('#doClear')
  await waitText('#offlineMessage', '已清理')
  const info = (await inventory())[0]
  assert(info.paths.length < 32)
  await click('#close')
  await online(false)
  await reloadOffline('#b241')
  await ready(241)
  assert(await page.evaluate(() => JSON.parse(localStorage.getItem('atlas-saved')).includes('b507')))
  await online(true)
  console.log('Cache removal kept current model and saved items')
}
try {
  page = await newTab()
  if (!remote) {
    await earlyVisits()
    await previewStyles()
    await loadRecovery()
  }
  await launch()
  if (!remote) await installUI()
  await checkPartial()
  await download()
  await checkOfflineCollection()
  if (!remote) await upgrade()
  await clear()
  assert.deepEqual(errors, [])
  console.log('PWA checks passed', address)
} catch (e) {
  console.error('Last requests', network.slice(-8))
  console.error(
    page.url(),
    await page
      .locator('body')
      .innerText()
      .then(s => s.slice(0, 600))
      .catch(() => null)
  )
  await page.screenshot({ path: '/tmp/atlas-pwa-error.png' }).catch(() => {})
  throw e
} finally {
  await browser.close()
  server?.close()
}
