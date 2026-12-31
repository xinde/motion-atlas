import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { catalog, refName, resolve } from '../lib/routes.js'
import { englishName } from '../lib/i18n.js'
import { checkLayout, checkGalleryPreviews } from './layout.mjs'
import { collections } from '../lib/collections.js'

const url = process.env.URL || 'http://127.0.0.1:5173/'
const curious = process.argv.includes('--curiosities')
const classic = process.argv.includes('--classics')
const collection = classic ? 'classics' : curious ? 'curiosities' : 'modern'
const models = catalog.filter(m => m.collection === collection)
const target = classic ? 1 : curious ? 2 : 9
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
try {
  const page = await browser.newPage({
    locale: 'zh-CN',
    reducedMotion: 'reduce',
    viewport: { width: 1320, height: 841 },
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const click = id => page.click('#' + id)
  const keys = () => page.locator('.gallery button').evaluateAll(items => items.map(b => b.dataset.model))
  const ready = m =>
    page.waitForFunction(
      id => document.querySelector('.stage[aria-busy=false] #number')?.textContent === id,
      refName(m)
    )
  const scripts = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => {
    if (r.status() >= 400) errors.push(r.url())
  })
  page.on('request', r => {
    if (r.resourceType() === 'script') scripts.push(r.url())
  })
  if (classic) {
    await page.goto(url + '?open=classics&q=C037-C108')
    await ready(catalog[0])
    assert.deepEqual(
      await keys(),
      models.filter(m => m.classic >= 37 && m.classic <= 108).map(m => m.key)
    )
    await page.fill('#search', 'A2201–A2299')
    assert.deepEqual(
      await keys(),
      models.filter(m => m.artNumbers.some(n => n >= 2201 && n <= 2299)).map(m => m.key)
    )
  }
  await page.goto(url + '?open=' + collection + '&topic=' + target)
  await ready(catalog[0])
  assert.equal(await page.inputValue('#topic'), String(target))
  assert.deepEqual(
    await keys(),
    models.filter(m => m.topic === target).map(m => m.key)
  )
  assert.equal(new URL(page.url()).searchParams.has('topic'), false)
  await page.goto(url + '?open=' + collection)
  await ready(catalog[0])
  await page.waitForSelector('#' + collection + '[aria-pressed=true]')
  assert.deepEqual(
    await keys(),
    models.map(m => m.key)
  )
  assert((await page.locator('.gallery img:not([src])').count()) > 0, 'Only nearby previews should load')
  await checkGalleryPreviews(page)
  for (const i of Object.keys(collections[collection].topics)) {
    const members = models.filter(m => m.topic === Number(i))
    if (!members.length) continue
    await page.selectOption('#topic', String(i))
    assert.deepEqual(
      await keys(),
      members.map(m => m.key)
    )
  }
  await page.fill('#search', classic ? 'C001' : curious ? 'Q001' : 'P001')
  assert.deepEqual(await keys(), [classic ? 'c001' : curious ? 'q001' : 'p001'])
  assert.equal(await page.inputValue('#topic'), '')
  for (const m of models)
    assert(
      !scripts.some(s => s.includes('/' + m.file + '.js') || s.includes('/' + m.file + '-')),
      'Unexpected eager load ' + m.file
    )
  if (classic) {
    await page.fill('#search', 'A708')
    assert.deepEqual(await keys(), ['c006'])
    await page.fill('#search', 'C1')
    assert.deepEqual(await keys(), ['c001'])
    await page.fill('#search', '')
    await click('modern')
    assert.equal(await page.getAttribute('#classics', 'aria-pressed'), 'false')
  } else if (curious) {
    await page.fill('#search', 'M4 robot')
    assert.deepEqual(await keys(), ['q026'])
    await page.fill('#search', 'Q30')
    assert.deepEqual(await keys(), ['q030'])
    await page.fill('#search', '')
    await click('modern')
    assert.equal(await page.getAttribute('#curiosities', 'aria-pressed'), 'false')
  }
  await page.fill('#search', 'robot')
  assert((await keys()).includes('m21'))
  await page.fill('#search', 'E13')
  assert.deepEqual(await keys(), ['m13'])
  await page.fill('#search', '013')
  assert.deepEqual(await keys(), [resolve('#b13').item.key])
  await click('close')
  await click(classic ? 'openClassics' : curious ? 'openCuriosities' : 'openModern')
  await page.locator('.gallery button').first().click()
  const shard = process.argv.find(arg => arg.startsWith('--shard='))
  const [part, parts] = shard ? shard.slice(8).split('/').map(Number) : [1, 1]
  const sample = models.filter((_, i) => i % parts === part - 1)
  assert(sample.length)
  for (const m of sample) {
    await page.evaluate(key => (location.hash = key), m.key)
    await ready(m)
    await page.selectOption('#language', 'zh-CN')
    assert.equal(await page.locator('h1').textContent(), m.title)
    await click('principle')
    assert.equal(await page.locator('.citation').count(), 0)
    if (curious || classic) {
      assert.match(await page.locator('#content').innerText(), /动手试试/)
      assert.match(await page.textContent('#metric'), /\d/)
      const links = await page.locator('#readingLinks a').evaluateAll(items => items.map(a => [a.href, a.rel]))
      assert(
        links.length && links.every(([href, rel]) => href.startsWith('https://') && rel.includes('noopener'))
      )
    } else assert.match(await page.locator('#content').innerText(), /现代生活实例/)
    await click('close')
    await page.locator('#phase').fill('179')
    const fields = page.locator('#knobs input[type=range],#knobs select')
    for (const field of await fields.all()) {
      await field.evaluate(input => {
        input.value = input.options
          ? (+input.value + 1) % input.options.length
          : input.value === input.min
            ? input.max
            : input.min
        input.dispatchEvent(new Event('input', { bubbles: true }))
      })
      await page.waitForFunction(() => location.hash.includes('~'))
      assert.equal(await page.locator('#reading').textContent(), '179°')
      await click('resetParams')
      await page.waitForFunction(key => location.hash === '#' + key, m.key)
    }
    await page.selectOption('#language', 'en')
    assert.equal(await page.locator('h1').textContent(), englishName(m.title))
    await click('principle')
    if (curious || classic) assert.match(await page.textContent('.experiment'), /Try this/)
    const words = await page.locator('article,#labels,#content').allTextContents()
    assert.doesNotMatch(words.join(' '), /\p{Script=Han}|undefined/u, m.file)
    await click('close')
    await click('copy')
    await page.waitForFunction(() => document.querySelector('#feedback').textContent)
    const link = await page.evaluate(() => navigator.clipboard.readText())
    assert.equal(resolve(new URL(link).hash).item.key, m.key)
    assert.equal(resolve(new URL(link).hash).camera[0], 179)
    await checkLayout(page, 1320, 841)
    for (const [width, height] of [
      [375, 812],
      [320, 568],
      [844, 390],
    ]) {
      if ((await page.locator('#parameters').isVisible()) && (await page.evaluate(() => innerWidth <= 975)))
        await click('adjust')
      await checkLayout(page, width, height)
      await click('adjust')
      await checkLayout(page, width, height)
      await click('adjust')
    }
    await checkLayout(page, 1320, 841)
    if ((sample.indexOf(m) + 1) % 25 === 0) console.log('Checked through', m.key)
  }
  await click('save')
  await click('all')
  await page.selectOption('#order', 'saved')
  assert.deepEqual(await keys(), [sample.at(-1).key])
  await click('close')
  assert.deepEqual(errors, [])
  console.log(
    collection,
    'collection, lazy loading, bilingual notes, controls, mobile layouts, saved items and shared links passed:',
    sample.length
  )
} finally {
  await browser.close()
}
