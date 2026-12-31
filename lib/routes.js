// Pure URL helpers are shared between the interface and the catalogue tests.
// Older #m links and any original figure number can identify the same entry.
import rows from '../catalog.js'
import { collections } from './collections.js'
import { attributes, vocabulary, axes } from './facets.js'
import { englishName, englishMotion } from './i18n.js'
import { normalize, refId } from './model.js'

export const catalog = rows.map(
  (
    [
      key,
      file,
      title,
      cat,
      refs,
      legacy,
      keywords,
      aliases,
      type,
      keywordsEn,
      tags,
      revision,
      collection,
      ordinal,
      classicTopic,
    ],
    index
  ) => {
    const facets = attributes({ cat, facets: tags })
    const modern = collection === 'modern'
    const project = modern ? ordinal : undefined
    const curiosity = collection === 'curiosities' ? ordinal : undefined
    const classic = collection === 'classics' ? ordinal : undefined
    const series = collections[collection]
    const topic = series?.group({ modern, project, curiosity, classicTopic })
    return {
      facets,
      collection,
      topic,
      project,
      curiosity,
      classic,
      artNumbers: classic
        ? [...new Set((keywords.match(/A\d+/g) || []).map(k => Number(k.slice(1))))]
        : undefined,
      modern,
      index,
      key,
      file,
      title,
      cat,
      refs,
      legacy,
      aliases,
      type,
      image: './thumb/' + (legacy || key) + '.webp' + (revision ? '?v=' + revision : ''),
      titleKey: compact(
        [
          title,
          cat,
          type,
          keywords,
          keywordsEn,
          series?.search || '',
          ...(series?.topics[topic] || []),
          englishName(title),
          englishName(cat),
          englishMotion(type),
          ...Object.values(aliases),
          ...Object.values(aliases).map(englishName),
          ...axes.flatMap(axis => facets[axis].flatMap(tag => [tag, vocabulary[axis][tag]])),
        ].join('|')
      ),
    }
  }
)
const lookup = new Map()
export const sources = new Map()
for (const item of catalog) {
  if (item.legacy) lookup.set('m' + item.legacy, item)
  if (item.classic) lookup.set('c' + item.classic, item)
  else if (item.curiosity) lookup.set('q' + item.curiosity, item)
  else if (item.project) lookup.set('p' + item.project, item)
  else if (!item.refs.length) lookup.set('e' + item.legacy, item)
  for (const n of item.refs) {
    lookup.set('b' + n, item)
    sources.set(n, item)
  }
}

function numbers(raw) {
  if (!raw || raw.length > 384) return null
  const a = raw.split(',')
  if (!a.every(x => /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(x) && Number.isFinite(+x))) return null
  return a.map(Number)
}
export function resolve(hash) {
  const [, prefix, digits, raw, view] = hash.match(/^#([bmepqc])0*(\d+)(?:~([^@]*))?(?:@(.+))?$/i) || []
  const target = lookup.get(prefix?.toLowerCase() + +digits),
    item = target || catalog[0]
  const num = prefix?.toLowerCase() === 'b' && item.refs.includes(+digits) ? +digits : item.refs[0]
  const camera = target && numbers(view)
  return { item, num, params: target ? numbers(raw) : null, camera: camera?.length === 7 ? camera : null }
}
export function defaultAt(spec, num) {
  return spec.presets?.[num] || spec.defaults
}
export function unchanged(spec, num, values) {
  const preset = defaultAt(spec, num)
  return values.every((v, i) => v === preset[i])
}
export function modelLink(spec, num, values, camera) {
  const route = num ? 'b' + num : spec.key
  const params = unchanged(spec, num, values) ? '' : '~' + values.join(',')
  const view = camera ? '@' + camera.join(',') : ''
  return '#' + route + params + view
}
export function referenceFor(spec, num, values) {
  // Prefer the requested plate when several plates show different views
  // or phases of a single assembly with identical dimensions.
  const order = [num, ...spec.refs.filter(n => n !== num)]
  const exact = order.find(n => unchanged(spec, n, values))
  if (exact) return exact
  const choices = spec.controls.map((c, i) => (c.choices ? i : -1)).filter(i => i >= 0)
  if (choices.length) {
    return order.find(n => choices.every(i => defaultAt(spec, n)[i] === values[i])) || num
  }
  return num
}
export function configFor(spec, num, params) {
  return normalize(spec, params || defaultAt(spec, num))
}
export function refName(item, ref = item.refs[0]) {
  if (item.project || item.curiosity || item.classic) return item.key.toUpperCase()
  return ref ? 'FIG. ' + refId(ref) : 'EXT. ' + String(item.legacy).padStart(2, '0')
}
export function compact(s) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f\s'’‐‑–—,-]/g, '')
}
export function queryId(term) {
  const text = compact(term)
  const m = text.match(/^#?(?:图|b|fig\.?)?0*(\d+)$/) || text.match(/^(?:https?:\/\/[^/]+\/)?mm_0*(\d+)\.html$/)
  return m && +m[1] <= sources.size ? +m[1] : null
}
// Parse before compact(), which strips hyphens in free-text searches.
export function classicRange(term) {
  const found = term.trim().match(/^#?([ca])(\d{1,4})\s*[-–—至]\s*\1?(\d{1,4})$/i)
  if (!found) return null
  const [lo, hi] = [+found[2], +found[3]].sort((a, b) => a - b)
  return { art: found[1].toLowerCase() === 'a', lo, hi }
}
export function match(item, term) {
  const span = classicRange(term)
  if (span) {
    const inside = n => n >= span.lo && n <= span.hi
    return !!item.classic && (span.art ? item.artNumbers.some(inside) : inside(item.classic))
  }
  const q = compact(term)
  if (!q) return true
  const art = q.match(/^#?a0*(\d+)$/)
  if (art) return !!item.classic && item.artNumbers.includes(+art[1])
  const extraId = q.match(/^#?([pqc])0*(\d+)$/)
  if (extraId) return item === lookup.get(extraId[1] + Number(extraId[2]))
  const extra = q.match(/^#?(m|e|ext\.?)0*(\d+)$/)
  if (extra) return !!item.legacy && item.legacy === Number(extra[2]) && (extra[1] === 'm' || !item.refs.length)
  const n = queryId(q)
  if (n !== null) return item.refs.includes(n)
  if (item.titleKey.includes(q)) return true
  // Accept common descriptions in either language, regardless of the current UI.
  const conversion = term.toLowerCase().split(/\s*(?:→|->|转化为|变成|变为|变|到|\s+(?:to|into)\s+)\s*/)
  if (conversion.length === 2 && conversion.every(Boolean)) {
    const simplify = s =>
      compact(s)
        .replace(/运动|motion/g, '')
        .replace(/转动|回转|rotary|rotation|rotating/g, '旋转')
        .replace(/横向|水平|左右|linear|straightline|horizontal/g, '直线')
        .replace(/reciprocating|reciprocation/g, '往复')
    const terms = conversion.map(simplify)
    const motions = [
      item.type,
      englishMotion(item.type),
      ...item.facets.motion,
      ...item.facets.motion.map(key => vocabulary.motion[key]),
    ]
    if (
      terms.every(Boolean) &&
      motions.some(text => {
        const sides = text.split('→')
        return sides.length === 2 && terms.every((phrase, i) => simplify(sides[i]).includes(phrase))
      })
    )
      return true
  }
  const parts = term.trim().split(/\s+/).map(compact)
  return parts.length > 1 && parts.every(v => v && item.titleKey.includes(v))
}
export function matchingRef(item, term) {
  const q = compact(term)
  if (!q) return 0
  const source = queryId(q)
  if (source) return source
  const variants = n => [item.aliases[n] || '', englishName(item.aliases[n] || '')].map(compact)
  const aliases = item.refs.filter(n => variants(n).some(name => name.includes(q)))
  return aliases.find(n => variants(n).includes(q)) || (aliases.length === 1 ? aliases[0] : 0)
}
