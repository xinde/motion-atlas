// Check the built GitHub Pages tree, not the dev server. It must have one
// preview per catalogue card, and one lazy module per mechanism.
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { entries, thumbnail } from './common.mjs'
import { catalog } from '../lib/routes.js'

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
const manifest = JSON.parse(fs.readFileSync('docs/.vite/manifest.json', 'utf8'))
// Walk static imports from each lazy entry. None may pull in another
// mechanism or the app bootstrap (that would tie all their cache lifetimes).
function checkImports(id, visited = new Set()) {
  if (visited.has(id)) return
  visited.add(id)
  for (const dep of manifest[id].imports || []) {
    assert(!dep.startsWith('models/') && dep !== 'index.html', id + ' imports ' + dep)
    checkImports(dep, visited)
  }
}
checkImports('index.html')
checkImports('viewer.js')
const models = new Map()
for (const m of entries) {
  const src = 'models/' + m.file + '.js'
  const chunk = manifest[src]
  assert(chunk?.isDynamicEntry, src + ' must be a dynamic import')
  assert(!models.has(chunk.file), 'Shared mechanism entry: ' + src)
  checkImports(src)
  models.set(chunk.file, m.key)
}
console.log({ models: models.size, previewCount: previews.length, previewBytes: bytes })

// The web manifest and worker are part of the same release as the bundles.
// Paths must also work if this project is mounted at /motion-atlas/.
const app = JSON.parse(fs.readFileSync('docs/manifest.webmanifest', 'utf8'))
for (const k of ['id', 'start_url', 'scope']) assert.equal(app[k], './')
assert.equal(app.display, 'standalone')
for (const size of [192, 512]) {
  assert(app.icons.some(icon => icon.sizes === size + 'x' + size && icon.purpose === 'any'))
}
assert(app.icons.some(icon => icon.purpose === 'maskable' && icon.sizes === '512x512'))
for (const icon of [...app.icons, { src: 'icons/apple-touch-icon.png', sizes: '180x180' }]) {
  const png = fs.readFileSync('docs/' + icon.src)
  assert.equal(png.subarray(1, 4).toString(), 'PNG')
  assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20), icon.sizes)
}
const english = JSON.parse(fs.readFileSync('docs/manifest.en.webmanifest', 'utf8'))
assert.equal(english.lang, 'en')
assert.equal(english.name, 'Mechanism Atlas')
for (const k of ['id', 'start_url', 'scope', 'display', 'icons']) assert.deepEqual(english[k], app[k])
assert.deepEqual(
  english.shortcuts.map(s => s.url),
  app.shortcuts.map(s => s.url)
)
for (const screen of [...app.screenshots, ...english.screenshots])
  assert(fs.statSync('docs/' + screen.src).size > 1000)
for (const file of ['README.md', 'README.zh-CN.md']) {
  const markdown = fs.readFileSync(file, 'utf8')
  assert(markdown.split('\n')[0].includes(file === 'README.md' ? '(README.zh-CN.md)' : '(README.md)'))
  const sections = markdown.split(/^## /m)
  const mentions = sections.filter(section => section.includes('507movements.com'))
  assert.equal(mentions.length, 1, file)
  assert.match(mentions[0], /^(Sources|资料来源)\n/)
  assert.equal(mentions[0].split('507movements.com').length, 2, file)
  for (const [, path] of markdown.matchAll(/\]\((?!https?:\/\/)([^)#]+)\)/g))
    assert(fs.existsSync(path), file + ' missing ' + path)
}
assert.doesNotMatch(fs.readFileSync('CATALOG.md', 'utf8'), /507movements\.com/)
assert(html.includes('rel="manifest"') && html.includes('rel="apple-touch-icon"'))
const sw = fs.readFileSync('docs/sw.js', 'utf8')
const data = JSON.parse(sw.match(/const config = (\{[^\n]+\})/)[1])
assert.deepEqual(Object.keys(data.groups).sort(), entries.map(m => m.key).sort())
const modelsIn = paths => paths.filter(file => models.has(file)).map(file => models.get(file))
assert.deepEqual(modelsIn(data.shell), [entries[0].key], 'Only the initial model belongs in the offline shell')
for (const [key, files] of Object.entries(data.groups)) {
  assert.deepEqual(modelsIn(files), key === entries[0].key ? [] : [key], 'Cross-model dependency for ' + key)
}
assert.equal(
  new Set(Object.values(data.legacyFamilies).flat()).size,
  Object.values(data.legacyFamilies).flat().length,
  'Duplicate legacy mapping'
)
assert(data.shell.includes(data.entry))
for (const name of ['manifest.webmanifest', 'manifest.en.webmanifest']) assert(data.shell.includes(name))
assert(data.shell.length < 22, 'PWA 启动资源过多')
assert(data.shell.filter(f => f.startsWith('thumb/')).length === 1)
assert(data.shell.every(path => path in data.sizes))
assert(dist.every(f => 'assets/' + f in data.sizes))
for (const [path, bytes] of Object.entries(data.sizes)) {
  assert(!path.startsWith('/') && !path.includes('..'))
  assert.equal(fs.statSync('docs/' + path).size, bytes)
}
for (const item of catalog) {
  const file = thumbnail(item)
  assert(file in data.sizes)
  assert.equal(item.image, './' + file + '?v=' + data.revisions[file], 'Stale thumbnail URL for ' + item.key)
}
console.log('PWA', data.version, Object.keys(data.sizes).length, 'offline resources')

const extras = Object.keys(data.sizes).filter(p => !data.shell.includes(p))
let packed = 0
for (const pack of data.packs) {
  const content = fs.readFileSync('docs/' + pack.file)
  assert.equal(createHash('sha256').update(content).digest('hex'), pack.sha)
  const bytes = pack.gzip ? gunzipSync(content) : content
  let offset = 0
  assert.equal(packed, pack.start)
  for (const path of extras.slice(pack.start, pack.start + pack.count)) {
    const next = offset + data.sizes[path]
    assert(bytes.subarray(offset, next).equals(fs.readFileSync('docs/' + path)), path + ' 分包内容不一致')
    offset = next
    packed++
  }
  assert.equal(offset, bytes.length)
}
assert.equal(extras.length, packed)
console.log('Verified', packed, 'resources in', data.packs.length, 'offline batches')
