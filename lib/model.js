// Contract shared by the lazy loader, parameter UI and headless model tests.
export function range(name, min, max, step, value, unit = '') {
  return { name, min, max, step, value, unit }
}
export function pick(name, choices, value = 0) {
  return { ...range(name, 0, choices.length - 1, 1, value), choices }
}
export function normalize(m, values = []) {
  const result = m.controls.map(({ value, min, max, step }, i) => {
    const input = Number(values[i])
    const p = Number.isFinite(input) ? input : value
    return +Math.min(max, Math.max(min, min + step * Math.round((p - min) / step))).toFixed(6)
  })
  for (const [i, limit] of Object.entries(m.options || {})) {
    if (result[i] >= limit(result)) result[i] = m.controls[i].value
  }
  return result
}
// An array of references is an explicit many-to-one mapping. A preset can
// select the configuration shown on each plate without cloning a card.
export function model(definition) {
  const { refs = [], legacy } = definition
  const key = definition.classic
    ? 'c' + refId(definition.classic)
    : definition.curiosity
      ? 'q' + refId(definition.curiosity)
      : definition.project
        ? 'p' + String(definition.project).padStart(3, '0')
        : refs.length
          ? 'b' + refs[0]
          : 'm' + legacy
  const m = { angle: 35, ...definition, refs, key }
  m.defaults = normalize(m)
  return m
}
export const refId = n => String(n).padStart(3, '0')
export const round = (v, n = 2) => Number(v.toFixed(n))
export const format = (c, v) => (c.choices ? c.choices[v] : round(v, 5) + c.unit)
