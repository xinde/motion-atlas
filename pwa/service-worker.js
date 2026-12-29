// Build-time substitution keeps sw.js at a stable, scope-relative URL.
const config = self.__ATLAS_CONFIG__
const scope = new URL(self.registration.scope)
const prefix = 'motion-atlas:' + scope.pathname + ':'
const name = prefix + config.version
const url = file => new URL(file, scope).href
const key = url('__atlas_inventory__')
const paths = Object.keys(config.sizes)
const assets = new Set(paths)
const basics = new Set(config.shell)
const extras = paths.filter(path => !basics.has(path))
const groups = Object.entries(config.groups)
let job = null

// Only handle files explicitly belonging to this Pages project. Other apps
// on this origin, external references and arbitrary queries are untouched.
function localPath(input) {
  const parsed = new URL(input)
  if (parsed.origin !== scope.origin || !parsed.pathname.startsWith(scope.pathname)) return null
  return parsed.pathname.slice(scope.pathname.length)
}
async function saved(cache) {
  return new Set((await cache.keys()).map(request => localPath(request.url)).filter(path => assets.has(path)))
}
async function parallel(files, task, paused = () => false, concurrency = 5) {
  let next = 0,
    error
  const run = async () => {
    while (next < files.length && !paused() && !error) {
      const file = files[next++]
      try {
        await task(file)
      } catch (e) {
        error = e
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, files.length) }, run))
  if (error) throw error
}
async function digest(bytes) {
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('')
}
const previewQuery = file => '?v=' + config.revisions[file]
async function matchesPreview(file, response) {
  const bytes = await response.clone().arrayBuffer()
  return bytes.byteLength === config.sizes[file] && (await digest(bytes)).startsWith(config.revisions[file])
}
async function getFile(file, fresh = false) {
  const preview = file.startsWith('thumb/')
  const path = preview ? file + previewQuery(file) : file === 'index.html' ? '' : file
  const response = await fetch(url(path), {
    cache: fresh ? 'reload' : 'force-cache',
    credentials: 'same-origin',
  })
  const type = response.headers.get('content-type') || ''
  if (
    !response.ok ||
    response.redirected ||
    response.type === 'opaque' ||
    (file.endsWith('.js') && !type.includes('javascript')) ||
    (file.endsWith('.css') && !type.includes('css')) ||
    (file.endsWith('.webp') && !type.startsWith('image/')) ||
    (file !== 'index.html' && type.includes('text/html'))
  ) {
    // Browsers may reuse an old 404 for an otherwise valid hashed module.
    // Revalidate once without the HTTP cache before reporting a load failure.
    if (!fresh && self.navigator.onLine !== false) return getFile(file, true)
    throw Error('Invalid asset ' + file)
  }
  if (preview && !(await matchesPreview(file, response))) {
    if (!fresh) return getFile(file, true)
    throw Error('Mismatched thumbnail ' + file)
  }
  // Reject a partially published deployment rather than pairing a stale
  // HTML entry with a new set of dynamic imports.
  if (file === 'index.html' && !(await response.clone().text()).includes(config.entry))
    throw Error('Mismatched entry')
  return response
}
async function storeFile(cache, file, fresh = false) {
  if (!(await cache.match(url(file)))) await cache.put(url(file), await getFile(file, fresh))
}
// A full download is a few hundred small files. Fetch at most two batches
// at a time over the network. Cache Storage only receives original URLs,
// so the normal lazy loader never has to download or import a bundle.
async function readPack(pack) {
  const response = await fetch(url(pack.file), { cache: 'no-store', credentials: 'same-origin' })
  if (!response.ok || response.redirected) throw Error('Offline batch unavailable')
  const raw = await response.arrayBuffer()
  if ((await digest(raw)) !== pack.sha) throw Error('Incomplete offline batch')
  const decoded = pack.gzip
    ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    : raw
  const files = extras.slice(pack.start, pack.start + pack.count)
  if (decoded.byteLength !== files.reduce((n, f) => n + config.sizes[f], 0)) throw Error('Invalid batch size')
  return new Uint8Array(decoded)
}

async function retry(read, paused) {
  for (let i = 0; ; i++) {
    if (paused()) return null
    try {
      return await read()
    } catch (err) {
      if (i >= 2 || self.navigator.onLine === false) throw err
      await new Promise(resolve => setTimeout(resolve, i === 0 ? 360 : 1100))
    }
  }
}

async function fetchMissing(cache, needed, paused = () => false, progress = () => {}) {
  const loose = new Set(needed),
    queue = []
  for (const pack of config.packs) {
    if (pack.gzip && typeof DecompressionStream === 'undefined') continue
    const files = extras.slice(pack.start, pack.start + pack.count)
    const missing = files.filter(f => needed.has(f))
    if (missing.length < Math.min(4, pack.count) || missing.length < pack.count / 3) continue
    for (const file of missing) loose.delete(file)
    queue.push({ pack, files })
  }
  const single = async file => {
    const response = await retry(() => getFile(file, true), paused)
    if (response && !paused()) {
      await cache.put(url(file), response)
      await progress()
    }
  }
  await parallel([...loose], single, paused, 3)
  await parallel(
    queue,
    async ({ pack, files }) => {
      let bytes
      try {
        bytes = await retry(() => readPack(pack), paused)
      } catch (e) {
        if (self.navigator.onLine === false) throw e
        // A proxy may block a .bin file. Keep the normal URLs as a fallback.
        await parallel(
          files.filter(f => needed.has(f)),
          single,
          paused,
          2
        )
        return
      }
      if (!bytes) return
      let offset = 0
      for (const file of files) {
        if (paused()) return
        const end = offset + config.sizes[file]
        if (needed.has(file)) {
          const type = file.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'image/webp'
          const content = new Response(bytes.subarray(offset, end), { headers: { 'Content-Type': type } })
          await cache.put(url(file), content)
          await progress()
        }
        offset = end
      }
    },
    paused,
    2
  )
}
async function previousRelease() {
  const keys = (await caches.keys()).filter(s => s.startsWith(prefix) && s !== name)
  for (const k of keys.reverse()) {
    const cache = await caches.open(k)
    const response = await cache.match(key)
    if (response) {
      const meta = await response.json()
      const files = new Set((await cache.keys()).map(r => localPath(r.url)))
      return { cache, meta, files }
    }
  }
}
async function install() {
  const prior = await previousRelease()
  const cache = await caches.open(name)
  const wanted = new Set(config.shell)
  if (prior) {
    const { files, meta } = prior
    // A user who downloaded the entire collection keeps it across updates.
    // Partial caches before the split used a family name. Recover every
    // mechanism that used to be available, then track it by permanent key.
    if (meta.paths.every(path => files.has(path))) paths.forEach(p => wanted.add(p))
    else {
      for (const [id, deps] of Object.entries(meta.groups)) {
        if (!deps.every(dep => files.has(dep))) continue
        for (const key of config.legacyFamilies[id] ?? [id]) {
          config.groups[key]?.forEach(path => wanted.add(path))
        }
      }
      for (const path of files) if (path?.startsWith('thumb/') && assets.has(path)) wanted.add(path)
    }
  }
  try {
    const missing = new Set()
    await parallel([...wanted], async file => {
      let response
      if (prior && prior.meta.revisions[file] === config.revisions[file])
        response = await prior.cache.match(url(file))
      // Older workers could store a stale HTTP response under the current
      // revision. Trust the bytes rather than the previous inventory alone.
      if (response && file.startsWith('thumb/') && !(await matchesPreview(file, response))) response = null
      if (!response && basics.has(file))
        response = await getFile(file, file === 'index.html' || Boolean(prior && config.revisions[file]))
      if (response) await cache.put(url(file), response)
      else missing.add(file)
    })
    await fetchMissing(cache, missing)
    const { groups, revisions } = config
    await cache.put(key, new Response(JSON.stringify({ groups, revisions, paths })))
  } catch (e) {
    await caches.delete(name)
    throw e
  }
}
self.addEventListener('install', event => event.waitUntil(install()))
self.addEventListener('activate', event =>
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== name).map(k => caches.delete(k)))
      await self.clients.claim()
    })()
  )
)

async function serve(file) {
  try {
    // A browser may evict storage or deny Cache Storage while online.
    // Treat that situation as a cache miss and keep serving the app.
    let cache, hit
    try {
      cache = await caches.open(name)
      hit = await cache.match(url(file))
    } catch {}

    if (hit) return hit
    const response = await getFile(file, file === 'index.html')
    // Lack of storage must not break an online visit.
    try {
      if (cache) await cache.put(url(file), response.clone())
    } catch {}
    return response
  } catch {
    // A successful SVG response would look like a real thumbnail to <img>.
    // An empty, non-cacheable response lets the UI handle errors and retries.
    if (file.startsWith('thumb/'))
      return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
    if (file === 'index.html') {
      return new Response(
        '<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><title>Mechanism Atlas · 机械图鉴</title><h1>Mechanism Atlas · 机械图鉴</h1><p lang="en">Offline files unavailable. Reconnect and reload the atlas.</p><p>离线文件暂不可用。请联网后重新打开图鉴。</p><a href="./">Reload · 重新载入</a></html>',
        { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      )
    }
    return Response.error()
  }
}
self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET' || req.headers.has('range')) return
  const file = localPath(req.url)
  if (file === null) return
  if (req.mode === 'navigate' && (file === '' || file === 'index.html')) {
    event.respondWith(serve('index.html'))
  } else if (assets.has(file)) {
    const query = new URL(req.url).search
    if (!query || (file.startsWith('thumb/') && query === previewQuery(file))) event.respondWith(serve(file))
  }
})

const totalBytes = paths.reduce((n, p) => n + config.sizes[p], 0)
function snapshot(files, reason = '') {
  return {
    type: 'ATLAS_STATUS',
    version: config.version,
    reason,
    running: job?.type || '',
    totalBytes,
    cachedBytes: [...files].reduce((n, p) => n + config.sizes[p], 0),
    files: files.size,
    total: paths.length,
    ready: config.shell.every(p => files.has(p)),
    available: groups.filter(([, deps]) => deps.every(path => files.has(path))).map(([key]) => key),
    complete: files.size === paths.length,
    removable: extras.some(path => files.has(path)),
  }
}
async function notify(cache, reason = '') {
  const status = snapshot(await saved(cache), reason)
  const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
  for (const client of clients) if (localPath(client.url) !== null) client.postMessage(status)
}
async function warm(cache, data) {
  const group = config.groups[data.key]
  if (!Array.isArray(group)) return
  const previews = (Array.isArray(data.previews) ? data.previews : []).filter(
    file => assets.has(file) && file.startsWith('thumb/')
  )
  // First-page requests can finish before the worker takes control.
  await parallel([...new Set([...group, ...previews])], file => storeFile(cache, file))
}
async function manage(cache, data) {
  if (job) return notify(cache)
  const current = (job = { type: data.type, paused: false })
  let last = 0,
    reason = ''
  try {
    await notify(cache)
    const existing = await saved(cache)
    if (data.type === 'DOWNLOAD') {
      await fetchMissing(
        cache,
        new Set(paths.filter(p => !existing.has(p))),
        () => current.paused,
        async () => {
          if (Date.now() - last > 350) {
            last = Date.now()
            await notify(cache)
          }
        }
      )
      if (current.paused) reason = 'paused'
    } else {
      const keep = new Set([...(config.groups[data.key] || []), ...(data.previews || [])])
      await parallel(
        extras.filter(p => existing.has(p) && !keep.has(p)),
        path => cache.delete(url(path))
      )
      reason = 'cleared'
    }
  } catch (err) {
    reason = err.name === 'QuotaExceededError' ? 'quota' : 'interrupted'
  } finally {
    job = null
    await notify(cache, reason)
  }
}
self.addEventListener('message', event => {
  const data = event.data
  if (!data || !event.source?.url || localPath(event.source.url) === null) return
  if (data.type === 'APPLY_VERSION') {
    event.waitUntil(self.skipWaiting())
    return
  }
  if (data.type === 'PAUSE') {
    if (job?.type === 'DOWNLOAD') job.paused = true
    return
  }
  if (!['DOWNLOAD', 'CLEAR', 'VISIT', 'STATUS'].includes(data.type)) return
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name)
      if (['DOWNLOAD', 'CLEAR'].includes(data.type)) return manage(cache, data)
      if (data.type === 'VISIT') {
        try {
          await warm(cache, data)
        } catch (err) {
          return notify(cache, err.name === 'QuotaExceededError' ? 'quota' : 'interrupted')
        }
      }
      event.source.postMessage(snapshot(await saved(cache)))
    })()
  )
})
