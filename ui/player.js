import { t } from '../lib/i18n.js'
import { $, icon } from './dom.js'
import { round } from '../lib/model.js'

function menu(trigger, panel, options, action) {
  const button = $(trigger),
    el = $(panel)
  function open(on) {
    el.hidden = !on
    button.setAttribute('aria-expanded', on)
  }
  button.onclick = () => open(el.hidden)
  for (const value of options) {
    const row = document.createElement('button')
    row.dataset.label = value
    row.textContent = t(value)
    row.onclick = () => {
      action(value)
      open(false)
      button.focus({ preventScroll: true })
    }
    el.append(row)
  }
  document.addEventListener('click', e => {
    if (!button.contains(e.target)) open(false)
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') open(false)
  })
}

export function player(dialog) {
  const phase = $('#phase'),
    play = $('#play'),
    reading = $('#reading')
  let view,
    angle = 0,
    turns = 0,
    rate = 1,
    direction = 1,
    last = 0,
    ticket = 0
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches
  const degrees = () => turns * 360 + angle
  function update() {
    if (!view) return
    view.render((degrees() * Math.PI) / 180, true)
    phase.value = angle
    phase.style.setProperty('--pct', angle / 3.6 + '%')
    reading.textContent = Math.round(angle) + '°'
    phase.setAttribute('aria-valuetext', reading.textContent)
  }
  function advance(delta) {
    const total = angle + delta
    turns += Math.floor(total / 360)
    angle = total - Math.floor(total / 360) * 360
  }
  function invalidate() {
    if (!ticket && view && !document.hidden) ticket = requestAnimationFrame(frame)
  }
  function frame(now) {
    ticket = 0
    if (playing && !dialog.open && !document.hidden) {
      if (last) advance(direction * rate * Math.min(80, now - last) * 0.054)
      update()
      last = now
      invalidate()
    } else {
      last = 0
      view?.render((degrees() * Math.PI) / 180)
    }
  }
  function setPlaying(on) {
    playing = on
    play.innerHTML = icon(on ? 'pause' : 'play')
    play.title = t(on ? '暂停' : '播放')
    play.setAttribute('aria-label', play.title)
    last = 0
    invalidate()
  }
  function reverse() {
    direction *= -1
    $('#reverse').setAttribute('aria-pressed', direction < 0)
  }
  document.addEventListener('visibilitychange', () => {
    last = 0
    invalidate()
  })
  dialog.addEventListener('close', () => {
    last = 0
    invalidate()
  })
  play.onclick = () => setPlaying(!playing)
  $('#restart').onclick = () => {
    turns = 0
    angle = 0
    update()
  }
  $('#reverse').onclick = reverse
  phase.onpointerdown = () => setPlaying(false)
  phase.oninput = () => {
    setPlaying(false)
    angle = +phase.value
    update()
  }
  $('#home').onclick = () => view?.preset()
  $('#plus').onclick = () => view?.zoom(1.2)
  $('#minus').onclick = () => view?.zoom(1 / 1.2)
  $('#tags').onclick = e => {
    const b = e.currentTarget,
      on = b.getAttribute('aria-pressed') !== 'true'
    view?.annotate(on)
    b.setAttribute('aria-pressed', on)
  }
  menu('#views', '#viewMenu', ['立体', '正面', '右侧', '背面', '左侧', '俯视', '仰视'], v => view?.preset(v))
  menu('#speed', '#speeds', ['0.25×', '0.5×', '1.0×', '1.5×', '2.0×'], v => {
    rate = parseFloat(v)
    $('#speed span').textContent = v
  })
  document.addEventListener('keydown', e => {
    if (dialog.open || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('#parameters,select')) return
    if (e.code === 'Space' && !e.target.closest('button')) {
      e.preventDefault()
      setPlaying(!playing)
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      setPlaying(false)
      advance(Math.round(angle) - angle + (e.shiftKey ? 10 : 1) * (e.key === 'ArrowRight' ? 1 : -1))
      update()
    }
  })
  setPlaying(playing)
  return {
    invalidate,
    update,
    translate() {
      setPlaying(playing)
      for (const row of document.querySelectorAll('#viewMenu button')) row.textContent = t(row.dataset.label)
      const full = $('#full')
      full.title = t(document.body.classList.contains('fullscreen') ? '退出全屏' : '全屏')
      full.setAttribute('aria-label', full.title)
    },
    snapshot: () => [round(degrees(), 3), ...view.cameraState()],
    load(renderer, initial, pose) {
      view = renderer
      last = 0
      turns = 0
      angle = 0
      if (pose) {
        advance(Math.max(-1e7, Math.min(1e7, pose[0])))
        view.restore(pose.slice(1))
        setPlaying(false)
      } else advance(initial)
      update()
      invalidate()
    },
  }
}

export function fullscreen() {
  function reflect(on) {
    const b = $('#full')
    b.innerHTML = icon(on ? 'small' : 'full')
    b.title = t(on ? '退出全屏' : '全屏')
    b.setAttribute('aria-label', b.title)
    document.body.classList.toggle('fullscreen', on)
  }
  $('#full').onclick = async () => {
    if (document.fullscreenElement) return document.exitFullscreen()
    if (document.body.classList.contains('fullscreen')) return reflect(false)
    try {
      await document.documentElement.requestFullscreen()
    } catch {
      reflect(true)
    }
  }
  document.onfullscreenchange = () => reflect(!!document.fullscreenElement)
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !document.fullscreenElement && !$('dialog').open) reflect(false)
  })
}
