import categories from '../locales/en/categories.json' with { type: 'json' }
import filters from '../locales/en/filters.json' with { type: 'json' }

// Use the same keys as the source models in both locales. "also" is for
// mixed mechanisms. Their primary category still drives the figure index.
export const vocabulary = { kind: categories, ...filters }
export const axes = Object.keys(vocabulary)
export const attributes = ({ cat, facets: { also = [], motion, purpose, scene } }) => ({
  kind: [cat, ...also],
  motion,
  purpose,
  scene,
})

export function selection() {
  return Object.fromEntries(axes.map(axis => [axis, new Set()]))
}

export function fits(item, selected, except) {
  return axes.every(
    axis => axis === except || !selected[axis].size || item.facets[axis].some(v => selected[axis].has(v))
  )
}

// Counts include the text query and the saved/offline scope. Ignore the open
// axis so another option can broaden the matches within that dimension.
export function optionCounts(items, selected, axis) {
  const counts = new Map(Object.keys(vocabulary[axis]).map(value => [value, 0]))
  for (const item of items) {
    if (!fits(item, selected, axis)) continue
    for (const value of item.facets[axis]) counts.set(value, counts.get(value) + 1)
  }
  return counts
}
