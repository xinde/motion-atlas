import { t } from '../lib/i18n.js'
import { $, icon } from '../ui/dom.js'
import { catalog } from '../lib/routes.js'

function guide() {
  const ua = navigator.userAgent
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1))
    return '在 Safari 中点“共享” → “添加到主屏幕”。如有“作为网页 App 打开”，请将它开启，再点“添加”。'
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Edg/.test(ua))
    return '在 Safari 的“文件”菜单中选择“添加到程序坞”，即可像应用一样打开图鉴。'
  if (/Android/.test(ua))
    return '打开浏览器菜单，选择“安装应用”或“添加到主屏幕”。如果没有该选项，请用 Chrome 打开此页。'
  return '在 Chrome 或 Edge 中，点击地址栏的安装图标，或在浏览器菜单中选择安装此网站。'
}
const size = bytes =>
  bytes < 1000000 ? Math.round(bytes / 1000) + ' KB' : (bytes / 1000000).toFixed(1) + ' MB'
// The worker inventories filenames. Only network URLs carry a revision.
const previewPath = image => image?.split('?')[0].slice(2)
const feedback = {
  interrupted: '部分资源未能下载，已保留进度。联网后可以继续。',
  paused: '已暂停，已下载的资源会保留。',
  quota: '设备存储空间不足，请腾出空间后继续。',
  cleared: '已清理下载，收藏和当前机构已保留。',
}
export function application(browser, beforeUpdate) {
  const button = $('#app')
  const standalone = matchMedia('(display-mode: standalone)')
  const workerURL = new URL('./sw.js', document.baseURI).href
  let sw
  try {
    sw = navigator.serviceWorker
  } catch {}
  const thisController = () => (sw?.controller?.scriptURL === workerURL ? sw.controller : null)
  let installed = standalone.matches || Boolean(navigator.standalone)
  let prompt = null,
    registration = null,
    controller = thisController()
  let status = null,
    current = null,
    failure = '',
    message = '',
    updateNote = '',
    checking = false,
    restarting = false,
    dismissed = null,
    restartError = '',
    restartTimer
  let resolveStatus
  const firstStatus = new Promise(resolve => {
    resolveStatus = resolve
  })
  const hasWorker = import.meta.env.PROD && window.isSecureContext && !!sw
  const post = (type, payload = {}) => (controller || registration?.active)?.postMessage({ type, ...payload })
  // Navigation can outrun the first install. Keep only models that actually
  // rendered, and remember their visible previews until the worker is ready.
  const pendingVisits = new Map()
  function visit(item) {
    current = item
    if (!hasWorker || !item || !navigator.onLine || status?.complete) return
    const previews = [item.image]
    // Only the visible rail can have loaded before first activation. Do
    // not revisit hundreds of offscreen images as the user scrolls.
    const rail = $('#list')
    for (const img of rail.querySelectorAll('img[src]')) {
      const card = img.parentElement
      const x = card.offsetLeft - rail.scrollLeft
      if (x + card.offsetWidth > 0 && x < rail.clientWidth) previews.push(img.dataset.src)
    }
    pendingVisits.set(item.key, [...new Set(previews.map(previewPath).filter(Boolean))])
    if (!controller && !registration?.active) return
    for (const [key, images] of pendingVisits) post('VISIT', { key, previews: images })
    pendingVisits.clear()
  }
  function render() {
    const online = navigator.onLine,
      waiting = Boolean(registration?.waiting && controller)
    const label = waiting ? t('更新应用') : !online ? t('离线模式') : installed ? t('离线管理') : t('安装应用')
    const state = waiting ? 'update' : !online ? 'offline' : installed ? 'device' : 'download'
    if (button.dataset.state !== state || button.querySelector('span').textContent !== label) {
      button.dataset.state = state
      button.querySelector('span').textContent = label
      button.querySelector('i').innerHTML = icon(state)
    }
    button.title = waiting ? t('更新应用') : installed ? t('管理离线图鉴') : t('安装与离线')
    button.setAttribute('aria-label', button.title)
    const busy = Boolean(status?.running || registration?.installing || checking || restarting)
    $('#updatePrompt').hidden = !waiting || dismissed === registration.waiting || !!status?.running
    const title = t(restartError || '新版已就绪')
    if ($('#updateTitle').textContent !== title) $('#updateTitle').textContent = title
    $('#updateLater').disabled = restarting
    $('#updateNow').disabled = busy
    $('#updateNow').textContent = t(restarting ? '正在重启…' : '更新并重启')
    if (!$('#offlineBox')) return
    $('#installApp').hidden = installed || !prompt
    $('#installGuide').hidden = installed
    $('#installGuide').textContent = prompt ? t('安装到桌面后，可以在独立窗口中打开图鉴。') : t(guide())
    $('#runMode').textContent = installed ? t('已安装 · 机械图鉴') : t('三维机械互动图鉴')
    $('#connectivity').textContent = online ? t('已联网') : t('离线')
    $('#connectivity').classList.toggle('disconnected', !online)
    const count = status?.ready ? status.available.length : 0
    const running = status?.running
    const download = $('#downloadAll')
    const complete = status?.complete
    $('#localCount').textContent = failure
      ? t('暂不可用')
      : status
        ? count + ' / ' + catalog.length + t(' 项可离线使用')
        : t('正在准备离线资源…')
    $('#localSize').textContent = status ? size(status.cachedBytes) + ' / ' + size(status.totalBytes) : ''
    const progress = $('#localProgress')
    progress.value = status ? (100 * status.cachedBytes) / status.totalBytes : 0
    progress.hidden = Boolean(failure)
    const help = $('#offlineMessage')
    help.textContent =
      t(failure) ||
      (running === 'DOWNLOAD'
        ? t('正在下载 ') + status.files + ' / ' + status.total + t(' 个文件，可关闭面板继续浏览。')
        : running === 'CLEAR'
          ? t('正在清理…')
          : t(message) ||
            (complete
              ? t('已保存全部模型和缩略图，原著扫描本仍需联网。')
              : !online
                ? t('联网后可以补充离线资源。')
                : ''))
    download.textContent =
      running === 'DOWNLOAD'
        ? t('暂停下载')
        : complete
          ? t('已全部下载')
          : message && status?.removable && message !== feedback.cleared
            ? t('继续下载')
            : t('下载全部')
    download.hidden = Boolean(failure)
    download.disabled = !status || complete || running === 'CLEAR' || (!online && !running)
    $('#localItems').disabled = count === 0
    $('#clearLocal').hidden = !status?.removable || Boolean(running) || !$('#confirmClear').hidden
    $('#updateApp').textContent = restarting ? t('正在重启…') : waiting ? t('更新并重启') : t('检查更新')
    $('#updateApp').disabled = !registration || busy || (!waiting && !online)
    $('#versionStatus').textContent = waiting
      ? t(restartError || '发现新版，更新会保留当前视角。')
      : t(updateNote) || (status ? t('版本 ') + status.version.slice(0, 8) : t('应用更新'))
  }
  async function install() {
    const pending = prompt
    if (!pending) return
    prompt = null
    try {
      const result = await pending.prompt()
      const choice = (await pending.userChoice) || result
      if (choice?.outcome === 'accepted') installed = true
    } catch {
      installed = standalone.matches
    }
    render()
  }
  function watchUpdate() {
    const worker = registration?.installing
    if (!worker) return
    updateNote = '正在准备新版本…'
    worker.addEventListener('statechange', () => {
      if (worker.state === 'activated') updateNote = ''
      if (worker.state === 'redundant') updateNote = '更新中断，已保留当前版本。'
      if (worker.state === 'installed') updateNote = ''
      render()
    })
    render()
  }
  // A background check must never activate a worker or reload an open model.
  const interval = 15 * 60 * 1000
  let lastCheck = Date.now()
  async function checkUpdate() {
    if (
      !registration ||
      checking ||
      restarting ||
      !navigator.onLine ||
      registration.installing ||
      registration.waiting ||
      status?.running
    )
      return
    lastCheck = Date.now()
    checking = true
    updateNote = '正在检查更新…'
    render()
    try {
      await registration.update()
      if (!registration.installing && !registration.waiting) updateNote = '当前已是最新版本'
    } catch {
      updateNote = '无法连接更新服务，稍后再试。'
    } finally {
      checking = false
      render()
    }
  }
  function applyUpdate() {
    const next = registration?.waiting
    if (!next || !controller || restarting || status?.running) return
    restarting = true
    restartError = ''
    render()
    function failed(message) {
      restarting = false
      restartError = message
      render()
    }
    try {
      next.postMessage({ type: 'APPLY_VERSION' })
      restartTimer = setTimeout(() => failed('重启超时，请重试。'), 12000)
    } catch {
      failed('更新未能启动，请重试。')
    }
  }
  $('#updateLater').onclick = () => {
    dismissed = registration?.waiting
    render()
    button.focus({ preventScroll: true })
  }
  $('#updateNow').onclick = applyUpdate
  function open() {
    browser.show('安装与离线', $('#appCenter').innerHTML, open)
    $('#installApp').onclick = install
    $('#downloadAll').onclick = () => {
      message = ''
      $('#offlineMessage').textContent = ''
      $('#downloadAll').disabled = true
      post(status?.running === 'DOWNLOAD' ? 'PAUSE' : 'DOWNLOAD')
    }
    $('#localItems').onclick = () => browser.open('offline')
    $('#clearLocal').onclick = () => {
      $('#confirmClear').hidden = false
      render()
    }
    $('#keepLocal').onclick = () => {
      $('#confirmClear').hidden = true
      render()
    }
    $('#doClear').onclick = () => {
      $('#confirmClear').hidden = true
      post('CLEAR', { key: current?.key, previews: current ? [previewPath(current.image)] : [] })
    }
    $('#updateApp').onclick = () => (registration?.waiting && controller ? applyUpdate() : checkUpdate())
    post('STATUS')
    render()
  }
  button.onclick = open
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    prompt = event
    render()
  })
  window.addEventListener('appinstalled', () => {
    installed = true
    prompt = null
    render()
  })
  standalone.addEventListener('change', () => {
    if (standalone.matches) installed = true
    render()
  })
  function sync() {
    browser.availability(status?.ready ? status.available : [])
    render()
  }
  function checkWhileVisible() {
    if (document.hidden || !registration) return
    if (Date.now() - lastCheck >= interval) checkUpdate()
  }
  if (hasWorker) setInterval(checkWhileVisible, interval)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return
    post('STATUS')
    checkWhileVisible()
    render()
  })
  window.addEventListener('offline', sync)
  window.addEventListener('online', () => {
    sync()
    visit(current)
    checkUpdate()
  })
  async function register() {
    if (!hasWorker) {
      failure = import.meta.env.DEV
        ? '开发预览不启用缓存，请打开已发布的 HTTPS 站点。'
        : '此浏览器或连接不支持离线存储。'
      resolveStatus()
      render()
      return
    }
    sw.addEventListener('message', event => {
      if (event.data?.type !== 'ATLAS_STATUS' || event.source !== thisController()) return
      status = event.data
      failure = ''
      if (status.reason) message = feedback[status.reason] || ''
      else if (status.complete || status.running) message = ''
      resolveStatus()
      sync()
    })
    sw.addEventListener('controllerchange', () => {
      const old = controller
      controller = thisController()
      if (!controller) return
      if (old && old !== controller) {
        clearTimeout(restartTimer)
        beforeUpdate()
        location.reload()
      } else {
        post('STATUS')
        visit(current)
        render()
      }
    })
    post('STATUS')
    try {
      registration = await sw.register(workerURL, { scope: './', updateViaCache: 'none' })
      registration.addEventListener('updatefound', watchUpdate)
      watchUpdate()
      const initial = registration.installing
      if (initial && !registration.active)
        initial.addEventListener('statechange', () => {
          if (initial.state === 'redundant' && !sw.controller) {
            failure = '离线资源准备失败，请联网后刷新重试。'
            render()
            resolveStatus()
          }
        })
      await sw.ready
      controller = thisController()
      post('STATUS')
      visit(current)
    } catch {
      if (!sw.controller) failure = '浏览器无法建立离线缓存，请检查网站权限后刷新。'
      resolveStatus()
    }
    render()
  }
  // Defer the first installation until the initial 3D view is built. An
  // existing controller can return the offline index immediately on relaunch.
  let started
  const start = () => (started ??= register())
  if (controller || !hasWorker) start()
  render()
  return {
    open,
    translate: render,
    canUpdate: hasWorker,
    async recover() {
      // Even the initial model can fail before visit() registers the worker.
      dismissed = null
      render()
      await start()
      render()
      if (controller) await checkUpdate()
    },
    visit(item) {
      start()
      visit(item)
    },
    async canOpen(item) {
      if (navigator.onLine || !controller) return true
      if (!status) await Promise.race([firstStatus, new Promise(r => setTimeout(r, 1500))])
      return !status || status.available.includes(item.key)
    },
  }
}
