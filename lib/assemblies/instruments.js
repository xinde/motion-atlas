import { rig } from './exhibit.js'

// Read from the same pose as the rendered assembly, including after a seek.
// The viewer supplies localized names and avoids redundant DOM updates.
export function measured(animate, label, value, unit, ...labels) {
  return { ...rig(animate, ...labels), gauge: { label, value, unit } }
}
