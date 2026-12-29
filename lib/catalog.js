// Each import includes exactly one assembly and its bilingual notes.
// Do not import the catalog from a barrel that eagerly re-exports the models.
const loaders = import.meta.glob('../models/*.js')

export async function loadModel(item) {
  const load = loaders['../models/' + item.file + '.js']
  if (!load) throw Error('Missing mechanism: ' + item.file)
  const { default: spec } = await load()
  if (spec.key !== item.key) throw Error('Catalog mismatch: ' + item.key)
  return spec
}
