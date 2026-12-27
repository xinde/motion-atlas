import {T,TAU,mod,mat,V,ball,mesh,tube,strut,group,box,disc,ring,iron,dark,brass,glass,water} from './solid.js'

// Flow is a teaching overlay. The dots follow the indicated centreline
// independently of the material and thickness of the actual pipe wall.
export const bubbles=mat(0x42cde5,.1,.18,{transparent:true,opacity:.89,depthWrite:false})
export const vapor=mat(0xffab45,.04,.4,{transparent:true,opacity:.74,depthWrite:false})
export function visual(o){
  o.castShadow=o.receiveShadow=false
  o.userData.visual=true
  return o
}
export function pathOf(points){
  const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
  const v=V()
  return u=>curve.getPointAt(u,v).toArray()
}
export function flow(g,points,{count=6,r=.058,m=bubbles,fill=0,fluid=water}={}){
  const f=typeof points==='function'?points:pathOf(points)
  const a=group(g)
  if(fill)visual(tube(a,fluid,Array.from({length:48},(_,i)=>f(i/47)),fill))
  const b=Array.from({length:count},()=>visual(ball(a,m,0,0,0,r)))
  return (t,on=true)=>{
    a.visible=on
    for(let i=0;i<count;i++)b[i].position.set(...f(mod(i/count+t/TAU,1)))
  }
}
export function pipe(g,points,r=.135,m=glass){
  return tube(g,m,points,r,true)
}
export function socket(g,x,y,z,r=.14,axis='y',m=brass){
  const o=ring(g,m,x,y,z,r+.056,r-.018,.113,.009)
  if(axis==='x')o.rotation.y=Math.PI/2
  if(axis==='y')o.rotation.x=Math.PI/2
  return o
}
export function pool(g,x,y,z,width,depth,height=.32){
  const tank=group(g,x,y,z)
  box(tank,dark,0,-height-.047,0,width+.224,.094,depth+.224,.021)
  for(const i of [-1,1]){
    box(tank,i>0?glass:iron,0,-height/2,i*(depth+.092)/2,width,height+.102,.092)
    box(tank,iron,i*(width+.092)/2,-height/2,0,.092,height+.102,depth+.184)
  }
  visual(box(tank,water,0,-height/2,0,width,height,depth))
  return tank
}

