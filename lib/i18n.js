import { englishNames } from '../catalog.js'
import filters from '../locales/en/filters.json' with { type: 'json' }
import categories from '../locales/en/categories.json' with { type: 'json' }
import motions from '../locales/en/motion.json' with { type: 'json' }
import parts from '../locales/en/parts.json' with { type: 'json' }
import readouts from '../locales/en/readouts.json' with { type: 'json' }
import ui from '../locales/en/interface.json' with { type: 'json' }

const names = { ...categories, ...englishNames }
export const choices = ['system', 'zh-CN', 'en']
export const preferenceKey = 'atlas-language'
export function resolveLanguage(setting, system) {
  if (setting === 'en' || setting === 'zh-CN') return setting
  return /^zh(?:[-_]|$)/i.test(system || '') ? 'zh-CN' : 'en'
}
export let locale = 'zh-CN'
export function setLanguage(code) {
  locale = code
}
export const en = () => locale === 'en'
export const local = (chinese, english) => (en() ? english : chinese)
export function englishName(text) {
  return names[text] ?? text
}
export function englishMotion(text) {
  if (filters.motion[text]) return filters.motion[text]
  return text
    .split(/ (→|⇄) /)
    .map(s => motions[s] ?? names[s] ?? s)
    .join(' ')
}
export const title = text => local(text, englishName(text))
export const motion = text => local(text, englishMotion(text))
export function t(text) {
  return en() ? (ui[text] ?? parts[text] ?? names[text] ?? motions[text] ?? text) : text
}
const labels = {
  连杆: 'Connecting rod',
  齿轮: 'Gear',
  活塞: 'Piston',
  滑轮: 'Pulley',
  棘轮: 'Ratchet',
  凸轮: 'Cam',
  摇摆: 'Rocker',
  联轴器: 'Coupling',
  螺旋: 'Helix',
  水轮: 'Water wheel',
  支承: 'Support',
}
export const part = s => (en() ? (labels[s] ?? t(s)) : s)
// Numbers and signs come from the model. Translate only the surrounding
// phrase, keeping the original precision and the order of operands.
export function readout(text) {
  if (!text || !en()) return text
  const values = []
  const key = text.replace(/-?[0-9]+([.,][0-9]+)*/g, number => {
    values.push(number)
    return '#'
  })
  if (!(key in readouts)) return t(text)
  let i = 0
  return readouts[key].replace(/#/g, () => values[i++])
}
export function control(c) {
  if (!en()) return c
  const unit = /[\u4e00-\u9fff]/.test(c.unit) ? '' : c.unit
  // In English the count belongs in the label (e.g. “Driver teeth”).
  // Physical units, angle marks and percentages stay beside the number.
  let name = part(c.name)
  if (c.unit.trim() === '齿' && !/teeth|tooth/i.test(name)) name += ' teeth'
  return { ...c, name, unit, choices: c.choices?.map(part) }
}
