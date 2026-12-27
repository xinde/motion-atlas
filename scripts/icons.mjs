// Rasterize the atlas' own vector mark at each launcher size. This runs
// only when its design changes; npm run build uses the checked-in PNGs.
import { chromium } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'

const logo = readFileSync('public/nut.svg', 'utf8')
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN })
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } })
  for (const [name, size, padding, corners] of [
    ['atlas-192', 192, 0.146, true],
    ['atlas-512', 512, 0.146, true],
    ['atlas-maskable-512', 512, 0.174, false],
    ['apple-touch-icon', 180, 0.15, false],
  ]) {
    const png = await page.evaluate(
      async ({ size, logo, padding, corners }) => {
        const c = document.createElement('canvas')
        c.width = c.height = size
        const ctx = c.getContext('2d')
        ctx.beginPath()
        ctx.roundRect(0, 0, size, size, corners ? 0.223 * size : 0)
        ctx.clip()
        // Paint each row in a single color to avoid random gradient dithering
        // bloating a small icon in the offline cache.
        for (let y = 0; y < size; y++) {
          const t = y / (size - 1)
          const from = t < 0.6 ? [255, 131, 36] : [255, 97, 21]
          const to = t < 0.6 ? [255, 97, 21] : [232, 75, 8]
          const u = t < 0.6 ? t / 0.6 : (t - 0.6) / 0.4
          ctx.fillStyle = 'rgb(' + from.map((c, i) => Math.round(c + (to[i] - c) * u)).join(',') + ')'
          ctx.fillRect(0, y, size, 1)
        }
        const img = new Image()
        img.src =
          'data:image/svg+xml;charset=utf-8,' +
          encodeURIComponent(
            logo.replace('#ff6115', '#ffffff').replace('<svg ', '<svg width="1024" height="1024" ')
          )
        await img.decode()
        ctx.drawImage(img, padding * size, padding * size, (1 - 2 * padding) * size, (1 - 2 * padding) * size)
        return c.toDataURL('image/png')
      },
      { size, logo, padding, corners }
    )
    writeFileSync('public/icons/' + name + '.png', Buffer.from(png.split(',')[1], 'base64'))
  }
} finally {
  await browser.close()
}
