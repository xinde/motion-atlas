import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { catalog } from '../lib/routes.js'
import { vocabulary } from '../lib/facets.js'

const address = process.env.URL || 'http://127.0.0.1:5173/'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
const sizes = [
  [320, 568],
  [360, 640],
  [375, 812],
  [390, 844],
  [411, 823],
  [568, 320],
  [667, 375],
  [844, 390],
  [649, 730],
  [650, 730],
  [720, 768],
  [721, 865],
  [930, 875],
  [931, 875],
  [768, 640],
  [976, 720],
  [1024, 768],
  [1440, 900],
]
const dimensions = ['kind', 'motion', 'purpose', 'scene']
const filters = { kind: ['连杆', '凸轮'], motion: ['旋转 → 直线'], purpose: ['往复驱动'], scene: ['发动机'] }

async function language(page, lang) {
  await page.evaluate(language => {
    Object.defineProperty(navigator, 'language', { get: () => language, configurable: true })
    dispatchEvent(new Event('languagechange'))
  }, lang)
}

async function check(page, key) {
  const problems = await page.evaluate(() => {
    const $ = s => document.querySelector(s),
      errors = []
    const dialog = $('dialog'),
      open = !$('#filterPanel').hidden
    const visible = open ? $('#filterOptions') : $('.gridScroll')
    if (dialog.clientWidth + 1 < dialog.scrollWidth || document.documentElement.scrollWidth > innerWidth)
      errors.push('horizontal overflow')
    if (visible.clientHeight < 42) errors.push('no scrolling area')
    for (const el of document.querySelectorAll(
      '#filters button,#filterOptions button,#chosen button,#clearFilters,.filterFooter button,#result,.dialogHead'
    )) {
      if (!el.offsetWidth) continue
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
        errors.push('clipped ' + el.innerText)
    }
    const overlaps = (a, b) => a.right > b.left && b.right > a.left && a.bottom > b.top && b.bottom > a.top
    if (!open && !$('#activeFilters').hidden) {
      const clear = $('#clearFilters').getBoundingClientRect()
      if (['#close', '#dialog-title', '#search'].some(s => overlaps(clear, $(s).getBoundingClientRect())))
        errors.push('clear overlaps')
    }
    const rect = $(open ? '#showResults' : '#order').getBoundingClientRect()
    if (rect.bottom > dialog.getBoundingClientRect().bottom + 1 || rect.top < 0)
      errors.push('actions unreachable')
    if (document.documentElement.lang === 'en' && /\p{Script=Han}/u.test(dialog.innerText))
      errors.push('untranslated')
    return errors
  })
  assert.deepEqual(problems, [], key + ' ' + problems.join(', '))
}

async function run(page) {
  const click = id => page.locator('#' + id).click()
  const option = tag => page.locator('#filterOptions button[value="' + tag + '"]')
  const names = () => page.locator('.gallery button').evaluateAll(buttons => buttons.map(b => b.dataset.model))
  const search = term => page.locator('#search').fill(term)
  const press = key => page.keyboard.press(key)
  const fetches = []
  page.on('request', r => {
    if (r.resourceType() === 'script') fetches.push(r.url())
  })
  await page.goto(address + '?open=library')
  await page.waitForSelector('.stage[aria-busy=false]')
  await page.waitForSelector('.gallery button')
  const initialScripts = fetches.slice()
  const expected = Object.entries(filters)
    .reduce((items, [axis, tags]) => items.filter(m => tags.some(tag => m.facets[axis].includes(tag))), catalog)
    .map(m => m.key)
  assert.deepEqual(
    await names(),
    catalog.map(m => m.key)
  )
  await page.locator('#filter-kind').press('ArrowDown')
  assert.equal(await page.evaluate(() => document.activeElement.value), '连杆')
  await press('Space')
  assert((await names()).includes('b92'))
  await press('Escape')
  await page.waitForSelector('#filterPanel', { state: 'hidden' })
  assert.equal(await page.evaluate(() => document.activeElement.id), 'filter-kind')
  await click('filter-kind')
  await option('凸轮').click()
  for (const axis of dimensions.slice(1)) {
    await click('filter-' + axis)
    await option(filters[axis][0]).click()
  }
  assert.deepEqual(await names(), expected)
  assert.equal(await option('钟表').isDisabled(), true)
  assert((await names()).includes('b146'))
  await language(page, 'en')
  assert.equal(await option('发动机').getAttribute('aria-pressed'), 'true')
  assert.match(
    await page.locator('#showResults').innerText(),
    new RegExp('Show ' + expected.length + ' mechanisms')
  )
  await click('showResults')
  assert.equal(await page.locator('#chosen button').count(), 5)
  assert.deepEqual(await names(), expected)
  await page.locator('#chosen button').filter({ hasText: 'Cams' }).click()
  assert(!(await names()).includes('b85'))
  assert((await names()).includes('b92'))
  await search('苏格兰轭')
  assert.deepEqual(await names(), ['b93'])
  await search('not-in-the-atlas')
  assert(await page.locator('#empty').isVisible())
  await search('')
  await page.selectOption('#order', 'number')
  const numbers = (await names()).map(key => catalog.find(m => m.key === key).refs[0] || Infinity)
  assert.deepEqual(
    numbers,
    numbers.slice().sort((a, b) => a - b)
  )
  await click('filter-purpose')
  await click('clearGroup')
  assert.equal(await option('往复驱动').getAttribute('aria-pressed'), 'false')
  await click('showResults')
  assert.equal(await page.locator('#chosen button').count(), 3)
  await click('clearFilters')
  assert.equal((await names()).length, catalog.length)
  await page.selectOption('#order', 'default')
  assert.deepEqual(fetches, initialScripts, 'Filtering fetched extra JavaScript')
  console.log('OR within groups, AND across groups, counts, keyboard, clear, language and lazy loading passed.')

  for (const axis of dimensions) {
    await click('filter-' + axis)
    await option(filters[axis][0]).click()
  }
  await click('showResults')
  for (const lang of ['zh-CN', 'en']) {
    await language(page, lang)
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      const key = lang + ' ' + width + 'x' + height
      await check(page, key)
      for (const axis of dimensions) {
        await click('filter-' + axis)
        const text = await page.locator('#filterOptions span').allTextContents()
        assert.deepEqual(text, lang === 'en' ? Object.values(vocabulary[axis]) : Object.keys(vocabulary[axis]))
        await check(page, key + ' ' + axis)
      }
      await click('showResults')
    }
  }
  console.log('All filter dimensions fit in both languages at', sizes.length, 'viewport sizes.')
  await page.locator('.gallery [data-model=b92]').click()
  await click('save')
  await click('all')
  assert.equal(await page.locator('#chosen button').count(), 4)
  await page.selectOption('#order', 'saved')
  assert.deepEqual(await names(), ['b92'])
  await click('filter-scene')
  assert.equal(await option('发动机').locator('small').textContent(), '1')
  await click('showResults')
  await search('Fig. 041')
  assert.deepEqual(await names(), ['b24'])
  assert.equal(await page.locator('#chosen button').count(), 0)
  await page.locator('#search').press('Enter')
  await page.waitForSelector('.stage[aria-busy=false] h1:has-text("Helical gears")')
  assert(new URL(page.url()).hash.startsWith('#b41'))
  console.log('Reopening, saved models and direct figure lookup passed.')
}
async function touch(locale) {
  const page = await browser.newPage({
    locale,
    reducedMotion: 'reduce',
    hasTouch: true,
    isMobile: true,
    viewport: { width: 375, height: 812 },
  })
  try {
    page.on('pageerror', e => errors.push(e.message))
    await page.goto(address + '?open=library')
    await page.waitForSelector('dialog[open] .gallery button')
    await page.tap('#filter-kind')
    await page.tap('#filterOptions button[value="齿轮"]')
    await page.tap('#showResults')
    await page.setViewportSize({ width: 667, height: 375 })
    await page.tap('#filter-purpose')
    await page.tap('#filterOptions button[value="减速"]')
    await page.tap('#filter-scene')
    await page.tap('#filterOptions button[value="汽车"]')
    await page.tap('#showResults')
    assert(await page.locator('.gallery button[data-model=b505]').isVisible())
    await page.tap('#clearFilters')
    assert.equal(await page.locator('.gallery button').count(), catalog.length)
  } finally {
    await page.close()
  }
}
try {
  const page = await browser.newPage({ locale: 'zh-CN', reducedMotion: 'reduce' })
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  page.setDefaultTimeout(address.startsWith('https:') ? 60000 : 12000)
  await run(page)
  await page.close()
  for (const locale of ['zh-CN', 'en-US']) await touch(locale)
  console.log('Touch input and rotation between portrait and landscape passed.')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
