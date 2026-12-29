import { readFileSync, writeFileSync } from 'node:fs'
import { entries } from './common.mjs'
import template from '../templates/mechanism.js'

const [name, ...extra] = process.argv.slice(2)
if (!name || extra.length || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name)) {
  console.error('Usage: npm run new:model -- my-mechanism')
  process.exit(1)
}
const id = Math.max(...entries.map(m => m.legacy || 0)) + 1
const source = readFileSync(new URL('../templates/mechanism.js', import.meta.url), 'utf8')
const marker = 'legacy: ' + template.legacy + ','
if (!source.includes(marker)) throw Error('Missing template number')
try {
  writeFileSync(
    new URL('../models/' + name + '.js', import.meta.url),
    source.replace(marker, 'legacy: ' + id + ','),
    { flag: 'wx' }
  )
} catch (e) {
  if (e.code !== 'EEXIST') throw e
  console.error('Already exists: models/' + name + '.js')
  process.exit(1)
}
console.log('Created models/' + name + '.js (#m' + id + '). Customize it, then run npm run catalog.')
console.log('With npm run dev running, render the preview with npm run thumbnails -- ' + name)
