import { languageMenu } from './ui/language.js'
import { local, t, title, motion, part, readout } from './lib/i18n.js'
import { $, icon } from './ui/dom.js'
import { library } from './ui/library.js'
import { parameterPanel } from './ui/parameters.js'
import { application } from './pwa/client.js'
import { player, fullscreen } from './ui/player.js'
import { loadModel } from './lib/catalog.js'
import { catalog, resolve, referenceFor, configFor, modelLink } from './lib/routes.js'

const thumb = import.meta.env.DEV && new URLSearchParams(location.search).has('thumb')
const notice = $('#notice'),
  cover = $('#cover'),
  stage = $('.stage')
const cachedRoutes = new Map()
const drive = thumb ? null : player($('dialog'))
let panel,
  browser,
  offline,
  blocked,
  loadError,
  viewerTask,
  view,
  spec,
  values,
  source,
  scheduled = 0,
  generation = 0
let copyTimeout, pendingLink, slowTimer
function renderer() {
  // The library UI is usable while WebGL and the selected model download
  // in parallel. The renderer and its lighting are constructed just once.
  return (viewerTask ??= import('./viewer.js')
    .then(({ viewer }) =>
      viewer($('canvas'), $('#labels'), {
        part,
        readout,
        invalidate: drive?.invalidate,
        onGauge(text) {
          const field = $('#metric')
          if (field.textContent !== text) field.textContent = text
        },
      })
    )
    .catch(err => {
      viewerTask = null
      throw err
    }))
}
function busy(on) {
  stage.classList.toggle('loading', on)
  stage.setAttribute('aria-busy', on)
  for (const el of [$('article'), $('.tools'), $('.player')]) el.inert = on
  $('#copy').disabled = on
}
function redraw() {
  scheduled = 0
  if (!spec) return
  $('#metric').textContent = view.open(spec, values, false, true)
  const hash = modelLink(spec, source, values)
  cachedRoutes.set(spec.key, hash)
  // A long slider drag can generate dozens of geometry updates per second.
  // Keep rendering, but coalesce address-bar writes during a pointer gesture.
  clearTimeout(pendingLink)
  const write = () => {
    if (location.hash !== hash) history.replaceState(null, '', hash)
  }
  if ($('#knobs input[type=range]:active')) pendingLink = setTimeout(write, 180)
  else write()
  browser.describe(spec, referenceFor(spec, source, values))
  drive.update()
}

function showUnavailable(item) {
  blocked = true
  notice.classList.remove('recovery')
  notice.classList.add('offline-notice')
  notice.hidden = false
  notice.innerHTML = local(
    '<strong>此机构尚未缓存</strong>联网后可继续打开，或先查看本机已保存的机构。<br>',
    '<strong>This model is not cached</strong>Reconnect to open it or browse models saved on this device.<br>'
  )
  const link = document.createElement('button')
  link.textContent = t('查看已缓存')
  link.onclick = () => browser.open('offline')
  notice.append(link)
  $('#description').textContent =
    title(item.title) + local('需要联网加载。', ' requires an internet connection.')
  cover.hidden = true
}
function showError(message) {
  loadError = message
  notice.hidden = false
  notice.classList.add('recovery')
  notice.textContent = t(message)
  const actions = document.createElement('div')
  if (offline.canUpdate) {
    const updates = document.createElement('button')
    updates.textContent = t('检查更新')
    updates.onclick = () => {
      offline.open()
      offline.recover()
    }
    actions.append(updates)
  }
  const retry = document.createElement('button')
  retry.textContent = t('重新载入')
  retry.onclick = () => location.reload()
  actions.append(retry)
  notice.append(actions)
}
async function choose(target) {
  clearTimeout(slowTimer)
  const id = ++generation
  const { item, num, params, camera } = target
  cancelAnimationFrame(scheduled)
  clearTimeout(pendingLink)
  scheduled = 0
  if (!thumb) {
    blocked = false
    loadError = null
    busy(true)
    notice.classList.remove('offline-notice', 'recovery')
    notice.hidden = false
    notice.textContent = t('正在组装模型…')
    if (!view) {
      cover.src = item.image
      cover.alt = title(item.title) + local(' 预览', ' preview')
      cover.hidden = false
    }
    browser.select(item)
    browser.describe(null, num)
    $('#type').textContent = motion(item.type)
    $('#description').textContent = ''
    $('#parameters').classList.add('pending')
    // Leave the pending import alive. A late success can still finish normally.
    slowTimer = setTimeout(() => {
      if (id !== generation) return
      showError('加载时间较长，可以继续等待或重试。')
      offline.recover()
    }, 10000)
  }
  try {
    if (!thumb && !(await offline.canOpen(item))) {
      if (id === generation) showUnavailable(item)
      return
    }
    if (id !== generation) return
    const [entry, app] = await Promise.all([loadModel(item), renderer()])
    if (id !== generation) return
    const config = configFor(entry, num, params)
    const metric = app.open(entry, config, thumb, false, num)
    view = app
    spec = entry
    source = num
    values = config
    const angle = spec.angles?.[source] ?? spec.angle
    if (thumb) {
      app.render((spec.angle * Math.PI) / 180, true)
      return
    }
    $('#description').textContent = local(spec.desc, spec.english.summary)
    $('#metric').textContent = metric
    $('#parameters').classList.remove('pending')
    panel.mount(spec, source, values)
    browser.describe(spec, referenceFor(spec, source, values))
    cachedRoutes.set(spec.key, modelLink(spec, source, values))
    drive.load(app, angle, camera)
    loadError = null
    notice.classList.remove('recovery')
    notice.hidden = true
    notice.textContent = ''
    cover.hidden = true
    cover.alt = ''
    busy(false)
    offline.visit(item)
  } catch (err) {
    if (id !== generation) return
    if (thumb) throw err
    if (!navigator.onLine) return showUnavailable(item)
    console.error(err)
    const webgl = err.message.includes('WebGL')
    showError(webgl ? '浏览器无法启动 WebGL 2，请开启硬件加速后重试。' : '模型加载失败，请检查更新或重新载入。')
    if (!webgl) offline.recover()
  } finally {
    if (id === generation) clearTimeout(slowTimer)
  }
}
function navigate(m, n) {
  const hash = n ? '#b' + n : cachedRoutes.get(m.key) || '#' + m.key
  if (location.hash === hash) {
    if (n) choose(resolve(hash))
  } else location.hash = hash
}
async function copyLink() {
  if (!view || !spec) return
  const link = new URL(location.href)
  link.hash = modelLink(spec, source, values, drive.snapshot())
  const b = $('#copy')
  try {
    await navigator.clipboard.writeText(link.href)
    b.querySelector('span').textContent = t('已复制')
    b.querySelector('i').innerHTML = icon('check')
    $('#feedback').textContent = t('已复制模型、参数和视角链接')
    clearTimeout(copyTimeout)
    copyTimeout = setTimeout(() => {
      b.querySelector('span').textContent = t('复制视角')
      b.querySelector('i').innerHTML = icon('copy')
      $('#feedback').textContent = ''
    }, 1800)
  } catch {
    window.prompt(t('复制下方链接，分享当前参数、相位和视角'), link.href)
  }
}
if (thumb) {
  window.drawThumbnail = async key => {
    const item = catalog.find(m => m.key === key)
    await choose({ item, num: item.refs[0] })
    return $('canvas').toDataURL('image/webp', 0.906)
  }
} else {
  cover.onerror = () => {
    cover.hidden = true
  }
  languageMenu(() => {
    clearTimeout(copyTimeout)
    $('#copy span').textContent = t('复制视角')
    $('#copy i').innerHTML = icon('copy')
    $('#feedback').textContent = ''
    drive.translate()
    offline.translate()
    browser.translate()
    if (stage.classList.contains('loading')) {
      const { item } = resolve(location.hash)
      $('#type').textContent = motion(item.type)
      if (!cover.hidden) cover.alt = title(item.title) + local(' 预览', ' preview')
      if (blocked) showUnavailable(item)
      else if (loadError) showError(loadError)
      else notice.textContent = t('正在组装模型…')
      return
    }
    if (!spec) return
    $('#description').textContent = local(spec.desc, spec.english.summary)
    $('#type').textContent = motion(spec.type)
    $('#metric').textContent = view.translate()
    panel.mount(spec, source, values)
    browser.describe(spec, referenceFor(spec, source, values))
    drive.update()
  })
  drive.translate()
  browser = library($('dialog'), navigate)
  offline = application(browser, () => {
    if (view && spec && !blocked && !scheduled && !stage.classList.contains('loading'))
      history.replaceState(null, '', modelLink(spec, source, values, drive.snapshot()))
  })
  window.addEventListener('online', () => {
    if (blocked) location.reload()
  })
  panel = parameterPanel(next => {
    values = next
    if (!scheduled) scheduled = requestAnimationFrame(redraw)
  })
  fullscreen()
  $('#copy').onclick = copyLink
  window.onhashchange = () => choose(resolve(location.hash))
  window.onhashchange()
  const shortcut = new URL(location.href)
  const open = shortcut.searchParams.get('open')
  if (['library', 'classics', 'modern', 'curiosities', 'saved', 'offline', 'sources'].includes(open)) {
    const topic =
      open === 'classics' || open === 'modern' || open === 'curiosities'
        ? shortcut.searchParams.get('topic')
        : null
    if (topic !== null) shortcut.searchParams.delete('topic')
    const seriesQuery = open === 'classics' ? shortcut.searchParams.get('q') : null
    if (seriesQuery !== null) shortcut.searchParams.delete('q')
    shortcut.searchParams.delete('open')
    history.replaceState(null, '', shortcut)
    if (open === 'offline') offline.open()
    else if (open === 'sources') browser.sources()
    else browser.open(open === 'library' ? 'default' : open, topic, seriesQuery)
  }
}
