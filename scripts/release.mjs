// Check the built GitHub Pages tree, not the dev server. It must have one
// preview per catalogue card, and independently loadable mechanism families.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { entries, families } from './common.mjs'

const previews = entries.map(m => (m.legacy || m.key) + '.webp').sort()
assert.equal(new Set(previews).size, previews.length)
for (const dir of ['public/thumb', 'docs/thumb']) {
  const files = fs
    .readdirSync(dir)
    .filter(name => name.endsWith('.webp'))
    .sort()
  assert.deepEqual(files, previews, dir + ' 的缩略图与目录不匹配')
}
let bytes = 0
for (const name of previews) {
  const image = fs.readFileSync('public/thumb/' + name)
  assert.equal(image.subarray(8, 12).toString(), 'WEBP')
  assert(image.equals(fs.readFileSync('docs/thumb/' + name)), name + ' 构建前后不一致')
  bytes += image.length
}

assert(fs.existsSync('docs/.nojekyll'))
const html = fs.readFileSync('docs/index.html', 'utf8')
assert.match(html, /src="\.\/assets\/index-[^"]+\.js"/)
const dist = fs.readdirSync('docs/assets').filter(f => f.endsWith('.js'))
const code = new Map(dist.map(f => [f, fs.readFileSync('docs/assets/' + f, 'utf8')]))
for (const [file, s] of code) {
  assert(
    !/file:\/\/\/Users\/|127\.0\.0\.1|drawThumbnail|three-mesh-bvh/.test(s),
    '发布文件包含开发环境内容 ' + file
  )
}
for (const file of families) {
  const base = file.slice(0, -3)
  const names = entries.filter(m => m.file === base).map(m => m.title)
  const chunks = dist.filter(f => f.startsWith(base + '-') && names.every(title => code.get(f).includes(title)))
  assert.equal(chunks.length, 1, '找不到独立的机构模块 ' + file)
}
console.log({ families: families.length, previewCount: previews.length, previewBytes: bytes })
