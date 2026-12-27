// Keep each family behind its own dynamic import boundary. No model code
// or geometry is executed merely to search the index or scroll the gallery.
const loaders=import.meta.glob('../models/*.js')
export async function loadModel(item){
  const imported=await loaders['../models/'+item.file+'.js']()
  const spec=imported.default.find(m=>m.key===item.key)
  if(!spec)throw Error('模型编号不匹配')
  return spec
}
