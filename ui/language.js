import { choices, en, locale, preferenceKey, resolveLanguage, setLanguage, t } from '../lib/i18n.js'
import { $ } from './dom.js'

// Record only the original static strings, including inert templates. Model
// and player state is translated separately by the component that owns it.
function bindMarkup(root, bindings) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const raw = node.nodeValue,
      key = raw.trim()
    if (!/[\u4e00-\u9fff]/.test(key) || key === '简体中文' || node.parentElement?.closest('script,noscript'))
      continue
    bindings.push(() => {
      node.nodeValue = raw.replace(key, t(key))
    })
  }
  for (const el of root.querySelectorAll('[title],[placeholder],[aria-label],meta[content]')) {
    for (const attr of ['title', 'placeholder', 'aria-label', 'content']) {
      const key = el.getAttribute(attr)
      if (key && /[\u4e00-\u9fff]/.test(key)) bindings.push(() => el.setAttribute(attr, t(key)))
    }
  }
  for (const template of root.querySelectorAll('template')) bindMarkup(template.content, bindings)
}

export function languageMenu(onChange) {
  const selector = $('#language'),
    bindings = []
  bindMarkup(document, bindings)
  let setting = 'system'
  try {
    const saved = localStorage.getItem(preferenceKey)
    if (choices.includes(saved)) setting = saved
  } catch {}
  function apply(initial = false) {
    const prev = locale
    setLanguage(resolveLanguage(setting, navigator.language))
    selector.value = setting
    if (initial || locale !== prev) {
      document.documentElement.lang = locale
      for (const render of bindings) render()
      const manifest = $('link[rel="manifest"]')
      const href = en() ? './manifest.en.webmanifest' : './manifest.webmanifest'
      if (manifest.getAttribute('href') !== href) manifest.setAttribute('href', href)
      if (!initial) onChange()
    }
    $('#languageName').textContent = selector.selectedOptions[0].textContent
    selector.parentElement.title = t('语言') + ' · ' + selector.selectedOptions[0].textContent
  }
  selector.onchange = () => {
    setting = selector.value
    try {
      localStorage.setItem(preferenceKey, setting)
    } catch {}
    apply()
  }
  window.addEventListener('languagechange', () => {
    if (setting === 'system') apply()
  })
  window.addEventListener('storage', event => {
    if (event.key !== preferenceKey && event.key !== null) return
    setting = choices.includes(event.newValue) ? event.newValue : 'system'
    apply()
  })
  apply(true)
}
