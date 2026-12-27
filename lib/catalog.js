import rows from '../catalog.js'
import {refId} from './model.js'
const loaders=import.meta.glob('../models/*.js')
export const catalog=rows.map(([key,file,title,cat,refs,legacy,keywords,aliases],i)=>({
  index:i,key,file,title,cat,refs,legacy,aliases,
  image:'./thumb/'+(legacy||key)+'.webp',
  titleKey:[title,cat,keywords,...Object.values(aliases)].join(' ').toLowerCase().replace(/\s/g,'')
}))

const lookup=new Map()
export const sources=new Map()
for(const item of catalog){
  if(item.legacy)lookup.set('m'+item.legacy,item)
  for(const ref of item.refs){
    lookup.set('b'+ref,item)
    sources.set(ref,item)
  }
}
export function resolve(hash){
  const [,prefix,value,settings]=hash.match(/^#([bm])0*(\d+)(?:~(-?[\d.,-]+))?$/)||[]
  const item=lookup.get(prefix+(+value))||catalog[0]
  const num=prefix==='b'&&item.refs.includes(+value)?+value:item.refs[0]
  const params=settings?settings.split(',').map(Number):null
  return {item,num,params}
}
export function refName(item,ref=item.refs[0]){
  return ref?'FIG. '+refId(ref):'EXT. '+String(item.legacy).padStart(2,'0')
}
export function match(item,term){
  const q=term.trim().toLowerCase().replace(/\s/g,'')
  if(!q)return true
  const id=q.match(/^(?:图|#|b|fig\.?)?0*(\d+)$/)
  if(id)return item.refs.includes(+id[1])
  return item.titleKey.includes(q)||q==='m'+item.legacy&&item.legacy
}
export async function loadModel(item){
  const imported=await loaders['../models/'+item.file+'.js']()
  const spec=imported.default.find(m=>m.key===item.key)
  if(!spec)throw Error('模型编号不匹配')
  return spec
}

