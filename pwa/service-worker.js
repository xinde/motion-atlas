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
async function parallel(files, task, paused = () => false) {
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
  await Promise.all(Array.from({ length: Math.min(5, files.length) }, run))
  if (error) throw error
}
async function getFile(file, fresh = false) {
  const response = await fetch(url(file === 'index.html' ? '' : file), {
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
  )
    throw Error('Invalid asset ' + file)
  // Reject a partially published deployment rather than pairing a stale
  // HTML entry with a new set of dynamic imports.
  if (file === 'index.html' && !(await response.clone().text()).includes(config.entry))
    throw Error('Mismatched entry')
  return response
}
async function storeFile(cache, file, fresh = false) {
  if (!(await cache.match(url(file)))) await cache.put(url(file), await getFile(file, fresh))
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
    // Otherwise restore just the families and previews they had locally.
    if (meta.paths.every(path => files.has(path))) paths.forEach(p => wanted.add(p))
    else {
      for (const [family, deps] of Object.entries(meta.groups)) {
        if (deps.every(dep => files.has(dep))) config.groups[family]?.forEach(p => wanted.add(p))
      }
      for (const path of files) if (path?.startsWith('thumb/') && assets.has(path)) wanted.add(path)
    }
  }
  try {
    await parallel([...wanted], async file => {
      let response
      if (prior && prior.meta.revisions[file] === config.revisions[file])
        response = await prior.cache.match(url(file))
      if (!response)
        response = await getFile(file, file === 'index.html' || Boolean(prior && config.revisions[file]))
      await cache.put(url(file), response)
    })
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
    if (file.startsWith('thumb/')) {
      const fallback = await caches.match(url('nut.svg'), { cacheName: name }).catch(() => null)
      if (fallback)
        return new Response(fallback.body, {
          headers: { 'content-type': 'image/svg+xml', 'cache-control': 'no-store' },
        })
    }
    if (file === 'index.html') {
      return new Response(
        '<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><title>机械图鉴</title><h1>机械图鉴</h1><p>离线文件暂不可用。请联网后重新打开图鉴。</p><a href="./">重新载入</a></html>',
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
  } else if (assets.has(file) && !new URL(req.url).search) {
    event.respondWith(serve(file))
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
  const group = config.groups[data.family]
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
      await parallel(
        paths.filter(p => !existing.has(p)),
        async path => {
          // Retry incomplete resources from the server, bypassing cached HTTP errors.
          await storeFile(cache, path, true)
          if (Date.now() - last > 350) {
            last = Date.now()
            await notify(cache)
          }
        },
        () => current.paused
      )
      if (current.paused) reason = 'paused'
    } else {
      const keep = new Set([...(config.groups[data.family] || []), ...(data.previews || [])])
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
