import { axes, optionCounts, vocabulary } from '../lib/facets.js'
import { t, local } from '../lib/i18n.js'
import { $, icon } from './dom.js'

const labels = { kind: '机构类型', motion: '运动转换', purpose: '功能用途', scene: '应用场景' }
const icons = { kind: 'mechanism', motion: 'motion', purpose: 'target', scene: 'industry' }
const countText = n => local(n + ' 个机构', n + (n === 1 ? ' mechanism' : ' mechanisms'))
export const facetName = (axis, tag) => local(tag, vocabulary[axis][tag])

// The library owns the selection. Rebuilding a translated dialog must not
// change which checkboxes were picked or which dimension is being edited.
export function filterControls(state, changed) {
  const { selected } = state
  const bar = $('#filters'),
    panel = $('#filterPanel'),
    options = $('#filterOptions')
  const chosen = $('#chosen'),
    clear = $('#clearFilters'),
    clearGroup = $('#clearGroup')
  const triggers = new Map()
  let candidates = [],
    total = 0

  for (const axis of axes) {
    const button = document.createElement('button')
    button.id = 'filter-' + axis
    button.setAttribute('aria-controls', panel.id)
    button.innerHTML = icon(icons[axis]) + '<span></span><b aria-hidden="true"></b>' + icon('down')
    const label = button.querySelector('span')
    label.textContent = t(labels[axis])
    if (axis === 'kind' || axis === 'motion') {
      const compact = document.createElement('span')
      compact.className = 'shortLabel'
      compact.textContent = local(labels[axis], axis === 'kind' ? 'Type' : 'Motion')
      label.className = 'longLabel'
      label.after(compact)
    }
    button.onclick = () => (state.axis === axis ? collapse() : expand(axis))
    button.onkeydown = e => {
      if (e.key !== 'ArrowDown') return
      e.preventDefault()
      expand(axis)
      options.querySelector('button:enabled')?.focus()
    }
    triggers.set(axis, button)
    bar.append(button)
  }

  function expand(axis) {
    state.axis = axis
    options.dataset.axis = axis
    options.setAttribute('aria-labelledby', triggers.get(axis).id)
    options.replaceChildren()
    for (const [i, tag] of Object.keys(vocabulary[axis]).entries()) {
      const button = document.createElement('button')
      const name = facetName(axis, tag)
      button.id = 'option-' + axis + '-' + i
      button.value = tag
      button.innerHTML = '<i>' + icon('check') + '</i><span></span><small aria-hidden="true"></small>'
      button.querySelector('span').textContent = name
      button.onclick = () => {
        const set = selected[axis]
        if (set.has(tag)) set.delete(tag)
        else set.add(tag)
        changed()
        if (button.disabled) triggers.get(axis).focus()
      }
      options.append(button)
    }
    options.scrollTop = 0
    render()
  }

  function collapse() {
    if (!state.axis) return
    const trigger = triggers.get(state.axis)
    state.axis = null
    render()
    trigger.focus({ preventScroll: true })
  }

  function renderChips() {
    chosen.replaceChildren()
    for (const axis of axes) {
      for (const tag of selected[axis]) {
        const name = facetName(axis, tag)
        const chip = document.createElement('button')
        chip.append(name)
        chip.insertAdjacentHTML('beforeend', icon('x'))
        chip.setAttribute('aria-label', local('移除', 'Remove ') + t(labels[axis]) + ' · ' + name)
        chip.title = t(labels[axis]) + ' · ' + name
        chip.onclick = () => {
          const next = [...chosen.children].indexOf(chip)
          selected[axis].delete(tag)
          changed()
          const focus = chosen.children[next] || chosen.lastElementChild || triggers.get(axis)
          focus.focus()
        }
        chosen.append(chip)
      }
    }
    $('#activeFilters').hidden = !chosen.childElementCount
  }

  function render() {
    const { axis } = state
    for (const [id, button] of triggers) {
      const count = selected[id].size
      button.setAttribute('aria-expanded', axis === id)
      button.classList.toggle('applied', !!count)
      button.querySelector('b').textContent = count || ''
      button.setAttribute(
        'aria-label',
        t(labels[id]) + (count ? local('，已选 ' + count + ' 项', ', ' + count + ' selected') : '')
      )
    }
    panel.hidden = !axis
    if (!axis) return renderChips()
    $('#activeFilters').hidden = true
    const counts = optionCounts(candidates, selected, axis)
    for (const button of options.children) {
      const checked = selected[axis].has(button.value)
      const n = counts.get(button.value)
      button.setAttribute('aria-pressed', checked)
      button.setAttribute('aria-description', countText(n))
      button.disabled = !checked && !n
      button.lastElementChild.textContent = n
    }
    clearGroup.disabled = !selected[axis].size
    $('#showResults').textContent = local('查看 ' + total + ' 个机构', 'Show ' + countText(total))
  }

  clearGroup.onclick = () => {
    selected[state.axis].clear()
    changed()
    triggers.get(state.axis).focus({ preventScroll: true })
  }
  clear.onclick = () => {
    for (const axis of axes) selected[axis].clear()
    changed()
    triggers.get('kind').focus({ preventScroll: true })
  }
  $('#showResults').onclick = collapse
  if (state.axis) expand(state.axis)
  return {
    collapse,
    update(items, n) {
      candidates = items
      total = n
      render()
    },
  }
}
