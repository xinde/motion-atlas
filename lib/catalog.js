// Each family and its English notes share the same cache lifetime.
// Load both in parallel so a language switch never needs a connection.
const loaders = import.meta.glob('../models/*.js')
const notes = import.meta.glob('../locales/en/notes/*.json')
export async function loadModel(item) {
  const [imported,translations] = await Promise.all([
    loaders['../models/'+item.file+'.js'](),
    notes['../locales/en/notes/'+item.file+'.json']()
  ])
  const spec = imported.default.find(m=>m.key===item.key)
  const english = translations.default[item.key]
  if(!spec||!english)throw Error('Model metadata mismatch')
  return {...spec,english}
}
