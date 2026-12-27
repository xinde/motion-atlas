// A clean browser profile is essential here. Neither shared links nor a previous
// install should replace a visitor’s language preference.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { checkLayout } from './layout.mjs'
import { sources, refName } from '../lib/routes.js'
import { englishName, preferenceKey } from '../lib/i18n.js'

const url = process.env.URL || 'http://127.0.0.1:5173/'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
async function start(locale, figure = 92) {
  const context = await browser.newContext({
    locale,
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
    viewport: { width: 1440, height: 900 },
  })
  const page = await context.newPage()
  page.setDefaultTimeout(30000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', r => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  await page.goto(url + '#b' + figure)
  await ready(page, figure)
  return page
}
async function ready(page, n) {
  const ref = refName(sources.get(n), n)
  await page.waitForFunction(
    id => document.querySelector('.stage[aria-busy=false] #number')?.textContent === id,
    ref
  )
}
async function system(page, locale) {
  await page.evaluate(code => {
    Object.defineProperty(navigator, 'language', { get: () => code, configurable: true })
    window.dispatchEvent(new Event('languagechange'))
  }, locale)
}
async function checkLanguage(page, n, lang, choice = 'system') {
  const m = sources.get(n)
  const name = m.aliases[n] || m.title
  const en = lang === 'en'
  const expected = en ? englishName(name) : name
  assert.equal(await page.locator('#language').inputValue(), choice)
  assert.equal(await page.locator('html').getAttribute('lang'), lang)
  assert.equal(await page.locator('h1').textContent(), expected)
  assert.equal(await page.title(), expected + (en ? ' · Mechanism Atlas' : ' · 机械图鉴'))
  assert.equal(await page.locator('#play').getAttribute('aria-label'), en ? 'Play' : '播放')
  assert.equal(await page.locator('#tags').getAttribute('title'), en ? 'Part labels' : '零件标注')
  assert.equal(
    await page.locator('meta[name=application-name]').getAttribute('content'),
    en ? 'Mechanism Atlas' : '机械图鉴'
  )
  assert.equal(
    await page.locator('link[rel=manifest]').getAttribute('href'),
    en ? './manifest.en.webmanifest' : './manifest.webmanifest'
  )
  if (en) await englishOnly(page)
}
async function englishOnly(page) {
  const leftovers = await page.evaluate(() => {
    const strings = [
      document.body.innerText.replaceAll('简体中文', ''),
      document.title,
      document.querySelector('#labels').textContent,
    ]
    for (const el of document.querySelectorAll('button,[aria-label],[placeholder],meta[content],input')) {
      for (const attr of ['title', 'aria-label', 'aria-valuetext', 'placeholder', 'content']) {
        const s = el.getAttribute(attr)
        if (s) strings.push(s)
      }
    }
    return strings
      .filter(s => /\p{Script=Han}|undefined/gu.test(s))
      .map(s => s.match(/.{0,16}(?:\p{Script=Han}|undefined).{0,25}/gu))
  })
  assert.deepEqual(leftovers, [])
}
async function manifest(page) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Page.enable')
  const app = await cdp.send('Page.getAppManifest')
  assert.deepEqual(app.errors, [])
  const data = JSON.parse(app.data)
  assert.equal(data.lang, 'en')
  assert.equal(data.name, 'Mechanism Atlas')
  assert.equal(new URL(data.start_url, app.url).href, url)
  assert(data.screenshots.every(s => s.src.endsWith('-en.jpg')))
  assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors, [])
  await cdp.detach()
}
async function state(page) {
  await page.click('#copy')
  await page.waitForFunction(() => document.querySelector('#feedback').textContent.length > 0)
  const link = await page.evaluate(() => navigator.clipboard.readText())
  assert.match(link, /#b92~[^@]+@/)
  return {
    link,
    hash: new URL(page.url()).hash,
    reading: await page.locator('#reading').textContent(),
    speed: await page.locator('#speed span').textContent(),
    reversed: await page.locator('#reverse').getAttribute('aria-pressed'),
    saved: await page.locator('#save').getAttribute('aria-pressed'),
  }
}
async function keepState(page) {
  await page.click('#views')
  await page.getByRole('button', { name: 'Front', exact: true }).click()
  await page.click('#plus')
  await page.click('#save')
  await page.click('#reverse')
  await page.click('#speed')
  await page.click('#speeds button:last-child')
  await page.locator('#phase').fill('163')
  await page.locator('#control-0').press('Home')
  await page.waitForFunction(() => location.hash.includes('~'))
  const expected = await state(page)
  assert.equal(expected.reading, '163°')
  assert.equal(expected.reversed, 'true')
  assert.equal(expected.saved, 'true')
  await page.selectOption('#language', 'zh-CN')
  await checkLanguage(page, 92, 'zh-CN', 'zh-CN')
  assert.deepEqual(await state(page), expected)
  await system(page, 'de-DE')
  await checkLanguage(page, 92, 'zh-CN', 'zh-CN')
  await page.reload()
  await ready(page, 92)
  await checkLanguage(page, 92, 'zh-CN', 'zh-CN')
  await page.selectOption('#language', 'en')
  await page.goto(expected.link)
  await page.waitForFunction(() => document.querySelector('#reading').textContent === '163°')
  await checkLanguage(page, 92, 'en', 'en')
  assert.equal(await page.locator('#save').getAttribute('aria-pressed'), 'true')
  await page.selectOption('#language', 'system')
  await checkLanguage(page, 92, 'en')
  console.log('Camera, custom parameters, phase, direction, speed, saved state and preferences passed')
}
async function dialogs(page) {
  for (const [id, heading] of [
    ['help', 'Help'],
    ['sources', 'Sources'],
    ['principle', 'Slider-crank mechanism'],
    ['app', 'Install & offline'],
    ['all', 'All mechanisms'],
  ]) {
    await page.click('#' + id)
    assert.equal(await page.locator('#dialog-title').textContent(), heading)
    await englishOnly(page)
    const checkSources = async () => {
      const body = await page.locator('body').innerText()
      assert.equal(body.split('507movements.com').length - 1, id === 'sources' ? 1 : 0, id)
      if (id === 'sources') {
        const credits = await page.locator('.source-info').textContent()
        assert.match(credits, /Henry T\. Brown[\s\S]*1903[\s\S]*507movements\.com/)
        assert.match(credits, /independently|独立制作/)
      }
    }
    await checkSources()
    await system(page, 'zh-TW')
    await checkSources()
    assert.match(await page.locator('#dialog-title').textContent(), /\p{Script=Han}/u)
    await system(page, 'en-GB')
    assert.equal(await page.locator('#dialog-title').textContent(), heading)
    await page.click('#close')
  }
  await page.click('#all')
  for (const [query, result] of [
    ['rotary to linear', 'Slider-crank'],
    ['曲柄滑块', 'Slider-crank'],
    ['fig. 041', 'Helical gears'],
    ['helical gears', 'Helical gears'],
  ]) {
    await page.locator('#search').fill(query)
    assert((await page.locator('.gallery button').first().textContent()).includes(result), query)
  }
  await system(page, 'zh-HK')
  assert.equal(await page.locator('#search').inputValue(), 'helical gears')
  await page.locator('#search').press('Enter')
  await ready(page, 41)
  await checkLanguage(page, 41, 'zh-CN')
  await page.selectOption('#language', 'en')
  await checkLanguage(page, 41, 'en', 'en')
  await page.click('#variants')
  await englishOnly(page)
  assert.equal(await page.locator('[data-ref="41"]').getAttribute('aria-current'), 'true')
  await page.click('#close')
  console.log('System changes, help, sources, install panel, catalog, bilingual search and variants passed')
}

async function responsive(page) {
  const sizes = [
    [320, 568],
    [360, 640],
    [375, 812],
    [678, 882],
    [721, 865],
    [820, 820],
    [980, 631],
    [1024, 768],
    [1280, 720],
    [1440, 900],
    [568, 320],
    [844, 390],
  ]
  for (const n of [92, 185, 220, 507]) {
    await page.evaluate(value => (location.hash = 'b' + value), n)
    await ready(page, n)
    for (const [width, height] of sizes) {
      await checkLayout(page, width, height)
      if (width <= 975) {
        if (await page.locator('#parameters').isHidden()) await page.click('#adjust')
        await checkLayout(page, width, height)
        await page.click('#adjust')
      }
    }
  }
  for (const [width, height] of [
    [320, 568],
    [375, 812],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    for (const id of ['app', 'help', 'all', 'principle']) {
      await page.click('#' + id)
      await englishOnly(page)
      assert(
        await page.evaluate(() => {
          const dialog = document.querySelector('dialog')
          return dialog.scrollWidth <= dialog.clientWidth + 1
        }),
        width + ' ' + id + ' overflow'
      )
      await page.click('#close')
    }
  }
  console.log('English controls, labels, long headings and dialogs passed on ' + sizes.length + ' screen sizes')
}
async function syncPreferences(page) {
  const tab = await page.context().newPage()
  await tab.goto(url + '#b507')
  await ready(tab, 507)
  await page.selectOption('#language', 'zh-CN')
  await tab.waitForFunction(() => document.documentElement.lang === 'zh-CN')
  await checkLanguage(tab, 507, 'zh-CN', 'zh-CN')
  await tab.evaluate(key => localStorage.removeItem(key), preferenceKey)
  await page.waitForFunction(() => document.querySelector('#language').value === 'system')
  await tab.close()
  console.log('Language preference updates across open tabs passed')
}
try {
  for (const [locale, expected] of [
    ['zh-HK', 'zh-CN'],
    ['fr-FR', 'en'],
  ]) {
    const tab = await start(locale, 507)
    await checkLanguage(tab, 507, expected)
    await tab.context().close()
  }
  const page = await start('en-US')
  await checkLanguage(page, 92, 'en')
  await manifest(page)
  await keepState(page)
  await dialogs(page)
  await syncPreferences(page)
  await page.selectOption('#language', 'en')
  await responsive(page)
  assert.deepEqual(errors, [])
  console.log('Bilingual browser checks passed')
} finally {
  await browser.close()
}
