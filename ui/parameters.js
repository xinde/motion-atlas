import { t, control, local } from '../lib/i18n.js'
import { $ } from './dom.js'
import { format, normalize } from '../lib/model.js'
import { configFor, unchanged } from '../lib/routes.js'

export function parameterPanel(changed) {
  const area = $('#knobs'),
    reset = $('#resetParams'),
    toggle = $('#adjust')
  const narrow = matchMedia('(max-width: 975px)')
  let spec,
    source,
    values,
    rows = []
  function expand(open) {
    $('#parameters').hidden = !open
    toggle.setAttribute('aria-expanded', open)
    $('main').classList.toggle('editing', open)
    measure()
  }
  function measure() {
    const article = $('article').getBoundingClientRect()
    const top = $('.stage').getBoundingClientRect().top
    const bottom = Math.max(article.bottom, $('#parameters').getBoundingClientRect().bottom) - top
    $('main').style.setProperty('--panel', Math.max(0, bottom - 104) + 'px')
    $('main').style.setProperty('--tool-y', bottom + 8 + 'px')
  }
  toggle.onclick = () => expand($('#parameters').hidden)
  narrow.onchange = () => expand(!narrow.matches)
  const resize = new ResizeObserver(measure)
  resize.observe($('#parameters'))
  resize.observe($('article'))
  reset.onclick = () => {
    if (!spec) return
    values = configFor(spec, source)
    refresh()
    changed(values)
  }

  function edit(i, v) {
    if (!Number.isFinite(v)) {
      refresh()
      return
    }
    const input = values.slice()
    input[i] = v
    const next = normalize(spec, input)
    if (next.some((n, j) => n !== values[j])) {
      values = next
      changed(values)
    }
    refresh()
  }
  function build(c, i) {
    const row = document.createElement('div')
    row.className = 'field'
    const name = document.createElement('label')
    name.textContent = c.name
    const field = document.createElement(c.choices ? 'select' : 'input')
    name.htmlFor = field.id = 'control-' + i
    field.setAttribute('aria-label', c.name)
    row.append(name)
    let num
    if (c.choices) {
      for (const [j, label] of c.choices.entries()) field.add(new Option(label, j))
    } else {
      const readout = document.createElement('div')
      readout.className = 'readout'
      num = document.createElement('input')
      num.type = 'number'
      num.inputMode = 'decimal'
      num.title = t('直接输入数值，按回车确认')
      num.setAttribute('aria-label', c.name + local('数值', ' value'))
      num.onfocus = () => num.select()
      num.onchange = () => edit(i, num.valueAsNumber)
      num.onkeydown = e => {
        if (e.key === 'Enter') {
          e.preventDefault()
          num.blur()
        }
        if (e.key === 'Escape') {
          num.value = values[i]
          num.blur()
        }
      }
      field.type = 'range'
      for (const el of [field, num]) {
        el.min = c.min
        el.max = c.max
        el.step = c.step
      }
      readout.append(num, c.unit)
      row.append(readout)
    }
    row.append(field)
    field.oninput = () => edit(i, +field.value)
    area.append(row)
    return () => {
      const reason = spec.disabled?.[i]?.(values) || ''
      row.title = t(reason)
      row.classList.toggle('inactive', Boolean(reason))
      field.disabled = Boolean(reason)
      if (c.choices) {
        const limit = spec.options?.[i]?.(values) ?? c.choices.length
        for (const opt of field.options) opt.disabled = +opt.value >= limit
      } else {
        num.disabled = Boolean(reason)
        num.value = values[i]
        num.style.width = Math.max(3, String(values[i]).length + 0.8) + 'ch'
        field.style.setProperty('--pct', ((values[i] - c.min) * 100) / (c.max - c.min) + '%')
        field.setAttribute('aria-valuetext', format(c, values[i]))
      }
      field.value = values[i]
    }
  }
  function refresh() {
    rows.forEach(f => f())
    reset.disabled = unchanged(spec, source, values)
  }
  expand(!narrow.matches)
  return {
    mount(entry, num, current) {
      spec = entry
      source = num
      values = current
      area.replaceChildren()
      rows = spec.controls.map(control).map(build)
      $('#parameters').scrollTop = 0
      refresh()
      measure()
    },
  }
}
