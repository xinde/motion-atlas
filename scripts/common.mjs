import {readdirSync} from 'node:fs'
import {normalize} from '../lib/model.js'
export const families=readdirSync(new URL('../models/',import.meta.url)).filter(f=>f.endsWith('.js')).sort()
export const entries=[]
for(const file of families)for(const m of (await import('../models/'+file)).default){
  entries.push({...m,file:file.slice(0,-3)})
}
entries.sort((a,b)=>(a.legacy||1000)-(b.legacy||1000)||a.refs[0]-b.refs[0])
export function selected(args){
  const targets=args.filter(x=>!x.startsWith('-'))
  if(!targets.length)return entries
  return entries.filter(m=>targets.some(a=>m.file===a||m.key===a||m.refs.includes(+a)||a==='m'+m.legacy||a.includes('-')&&m.refs.some(n=>n>=+a.split('-')[0]&&n<=+a.split('-')[1])))
}
export function settings(m,level=0){
  const all=[m.defaults]
  const add=values=>{
    const p=normalize(m,values)
    if(!all.some(v=>v.every((x,i)=>x===p[i])))all.push(p)
  }
  for(const p of Object.values(m.presets||{}))add(p)
  if(level>=1){
    m.controls.forEach(({choices,min,max},i)=>{
      for(const v of choices?choices.map((_,n)=>n):[min,max]){
        const p=m.defaults.slice();p[i]=v;add(p)
      }
    })
  }
  if(level>=2){
    let combos=[[]]
    m.controls.forEach(c=>{
      const vals=c.choices?c.choices.map((v,i)=>i):[c.min,c.max]
      combos=combos.flatMap(row=>vals.map(v=>[...row,v]))
    })
    combos.forEach(add)
  }
  return all
}

