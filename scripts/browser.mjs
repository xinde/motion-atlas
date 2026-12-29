import { chromium } from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { selected } from './common.mjs'
const args = process.argv.slice(2)
const url = process.env.URL || 'http://127.0.0.1:5173/'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--enable-unsafe-swiftshader'],
})
const english = args.includes('--en')
const page = await browser.newPage({
  locale: english ? 'en-US' : 'zh-CN',
  viewport: { width: 1440, height: 900 },
  reducedMotion: 'reduce',
})
const errors = [],
  requests = []
page.on('pageerror', e => {
  console.error(e)
  errors.push(e.message)
})
page.on('request', req => requests.push(req.url()))
page.on('console', m => {
  if (m.type() === 'error') {
    console.error(m.text().slice(0, 160))
    errors.push(m.text())
  }
})
page.setDefaultTimeout(18000)
const click = s => page.locator(s).click()
const photo = async key => {
  await page.waitForTimeout(280)
  await page.screenshot({ path: '/tmp/atlas' + key + '.png', fullPage: true })
}
const ready = async () => {
  await page.waitForSelector('#play svg')
  await page.waitForSelector('#notice[hidden]', { state: 'attached' })
}
const location = async key => {
  await page.evaluate(k => {
    window.location.hash = k
  }, key)
  await page.waitForTimeout(145)
  await ready()
}
try {
  if (args.includes('--app-previews')) {
    fs.mkdirSync('public/screens', { recursive: true })
    for (const [width, height, id, name] of [
      [1440, 900, 92, 'desktop'],
      [400, 800, 505, 'phone'],
    ]) {
      await page.setViewportSize({ width, height })
      await page.goto(url + '#b' + id)
      await page.waitForFunction(n => document.getElementById('number')?.textContent.endsWith(String(n)), id)
      await ready()
      await page.waitForTimeout(280)
      await page.waitForFunction(() =>
        [...document.querySelectorAll('#list img[src]')].every(img => img.naturalWidth > 0)
      )
      await page.screenshot({ path: 'public/screens/' + name + (english ? '-en' : '') + '.jpg', quality: 88 })
      if (name === 'desktop')
        await page.screenshot({ path: english ? 'media/overview-en.png' : 'media/overview.png' })
    }
  } else if (args.includes('--sheet')) {
    const list = selected(args)
    await page.setViewportSize({ width: 1120, height: 500 })
    await page.setContent(
      '<style>body{display:grid;grid-template-columns:repeat(6,1fr);margin:0;gap:4px}div{font:13px sans-serif;text-align:center;background:#f7f8fa;padding:5px}img{display:block;width:100%;height:96px;object-fit:contain}</style>' +
        list
          .map(
            m =>
              '<div><img src="data:image/webp;base64,' +
              fs.readFileSync('public/thumb/' + (m.legacy || m.key) + '.webp', 'base64') +
              '">' +
              m.key +
              ' ' +
              m.title +
              '</div>'
          )
          .join('')
    )
    await photo('sheet')
  } else if (args.includes('--thumbs')) {
    await page.goto(url + '?thumb')
    await page.waitForFunction(() => window.drawThumbnail)
    const list = selected(args)
    assert.ok(list.length > 0)
    for (const m of list) {
      const target = 'public/thumb/' + (m.legacy || m.key) + '.webp'
      if (args.includes('--missing') && fs.existsSync(target)) continue
      const data = await page.evaluate(key => window.drawThumbnail(key), m.key)
      const buf = Buffer.from(data.split(',')[1], 'base64')
      assert.ok(buf.length > 856, m.title + ' 缩略图可能为空')
      fs.writeFileSync(target, buf)
      if (args.includes('--verbose')) console.log(m.key, m.title, buf.length)
    }
    // Keep content-versioned URLs in sync with new or replaced previews.
    await import('./catalog.mjs')
    console.log('thumbnails', list.length)
  } else if (args.includes('--mobile') || args.includes('--inspect')) {
    const size = args.find(k => k.startsWith('--size='))?.slice(7)
    const [width, height] = (size || '375x812').split('x').map(Number)
    await page.setViewportSize({ width, height })
    await page.goto(url)
    await ready()
    for (const m of selected(args)) {
      await location(m.key)
      const key = m.key + '-' + width
      await photo(key)
      if (args.includes('--mobile')) {
        await click('#adjust')
        await photo(key + '-edit')
        await click('#adjust')
      }
    }
  } else {
    await page.goto(url)
    await ready()
    await photo('')
    console.log(
      'initial requests',
      requests
        .filter(v => v.includes('/models/') || v.includes('/assets/') || v.includes('.webp'))
        .map(s => s.split('/').pop())
    )
    for (const [width, height] of [
      [1280, 720],
      [820, 840],
      [375, 812],
      [390, 720],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height })
      await photo(width)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      if (width === 375) {
        await click('#adjust')
        await photo('375adj')
        await click('#adjust')
      }
    }
    await click('#all')
    await photo('All')
    await click('#close')
    if (args.includes('--shots')) {
      for (const m of selected(args)) {
        await location(m.key)
        await photo(m.key)
      }
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
