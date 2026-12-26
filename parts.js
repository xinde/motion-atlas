import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

export const PI=Math.PI, TAU=PI*2, {sin,cos,sqrt,atan2}=Math
const metal=(color,metalness=.78,roughness=.32)=>new T.MeshStandardMaterial({color,metalness,roughness})
export const steel=metal(0xbcc5ce), bright=metal(0xd3dae1,.929,.198), dark=metal(0x404957,.71,.33),
  iron=metal(0x717b86), black=metal(0x1d242c,.55,.38), orange=metal(0xff6305,.3,.289),
  brass=metal(0xe9a253,.65,.28), paint=metal(0x303943,.38,.42)

export function put(g,o,x=0,y=0,z=0){
  g.add(o);o.position.set(x,y,z);return o
}
export const group=(g,...xyz)=>put(g,new T.Group(),...xyz)
function mesh(g,geometry,m,...xyz){
  const obj=new T.Mesh(geometry,m)
  obj.castShadow=obj.receiveShadow=true
  return put(g,obj,...xyz)
}
export const box=(g,m,x,y,z,w,h,d,b=.04)=>mesh(g,b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d),m,x,y,z)
export function disc(g,m,x,y,z,r,d,n=64){
  const geo=new T.CylinderGeometry(r,r,d,n)
  geo.rotateX(PI/2)
  return mesh(g,geo,m,x,y,z)
}
export function shaft(g,m,x,y,z,r,d,axis='x'){
  const obj=disc(g,m,x,y,z,r,d,36)
  if(axis==='x') obj.rotation.y=PI/2
  if(axis==='y') obj.rotation.x=PI/2
  return obj
}
export function hole(shape,x,y,r){
  const path=new T.Path()
  path.absarc(x,y,r,0,TAU,true)
  shape.holes.push(path)
}
export function plate(g,m,shape,x,y,z,d,b=.022){
  const geo=new T.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:28})
  geo.translate(0,0,b-d/2)
  return mesh(g,geo,m,x,y,z)
}
export function ring(g,m,x,y,z,r,inner,d,b=.018){
  const s=new T.Shape()
  s.absarc(0,0,r-b,0,TAU)
  hole(s,0,0,inner+b)
  return plate(g,m,s,x,y,z,d,b)
}
export function bolt(g,x,y,z,r=.12,top=false){
  const p=group(g,x,y,z)
  if(top) p.rotation.x=-PI/2
  disc(p,black,0,0,0,r*1.18,r*.28,32)
  disc(p,bright,0,0,.22*r,r,r*.42,32)
  disc(p,black,0,0,.44*r,r*.49,.012,6)
  return p
}
export function joint(g,x,y,z,r=.3){
  disc(g,black,x,y,z,r,.08)
  ring(g,bright,x,y,z+.05,r*.91,r*.63,.094,.009)
  disc(g,iron,x,y,z+.08,r*.62,.086)
  disc(g,black,x,y,z+.126,r*.31,.014,6)
}
export function slot(s,len,r){
  s.absarc(0,0,r,PI/2,PI*1.5)
  s.absarc(len,0,r,-PI/2,PI/2)
  s.closePath()
  return s
}
export function bar(g,m,len,z,r=.235,d=.23,inset=true){
  const p=group(g,0,0,z)
  plate(p,m,slot(new T.Shape(),len,r),0,0,0,d)
  for(const x of [0,len]){
    disc(p,m,x,0,0,r*1.3,d+.06)
    joint(p,x,0,d/2+.04,r*.98)
  }
  if(inset && len>r*4){
    plate(p,m===steel?dark:iron,slot(new T.Shape(),len-3.9*r,r*.46),1.95*r,0,d/2,.013,.004)
    plate(p,m===steel?iron:m,slot(new T.Shape(),len-4*r,r*.37),2*r,0,d/2+.007,.013,.003)
  }
  return p
}
export function link(p,x,y,X,Y){
  p.position.x=x;p.position.y=y;p.rotation.z=atan2(Y-y,X-x)
}
export function base(g,w,floor=-2.12,x=0,depth=2.8){
  const p=group(g,x,floor,0)
  box(p,black,0,-.33,0,w-.22,.18,depth-.18,.08)
  box(p,iron,0,-.22,0,w-.06,.05,depth-.06,.024)
  box(p,paint,0,-.11,0,w,.22,depth,.06)
  for(const i of [-1,1])for(const j of [-1,1]) bolt(p,i*(w/2-.29),0,j*(depth/2-.28),.106,true)
  return p
}
export function stand(g,x,y,floor=-2.12,z=-.66,r=.42){
  const h=y-floor
  box(g,dark,x,floor+.09,z,3.4*r,.18,.78)
  box(g,iron,x,floor+h/2,z,2*r,h,.5)
  disc(g,dark,x,y,z,r*1.25,.54)
  disc(g,steel,x,y,z,r*.71,1.05)
  bolt(g,x,y,z-.54,.14).rotation.y=PI
}
export function wheel(g,x=0,y=0,z=0,r=1.73){
  const p=group(g,x,y,z)
  const s=new T.Shape()
  s.absarc(0,0,r-.04,0,TAU)
  for(let i=0;i<6;i++){
    let a=TAU*i/6+PI/6
    hole(s,cos(a)*r*.61,sin(a)*r*.61,r*.218)
  }
  plate(p,iron,s,0,0,0,.35,.035)
  ring(p,dark,0,0,0,r+.03,r*.865,.59,.035)
  for(const i of [-1,1]){
    ring(p,bright,0,0,.287*i,r+.025,r*.894,.055,.012)
    ring(p,iron,0,0,.31*i,r*.98,r*.93,.023,.006)
    ring(p,bright,0,0,.142*i,r+.039,r+.019,.042,.006)
    disc(p,dark,0,0,.22*i,r*.298,.18)
    for(let k=0;k<6;k++)bolt(p,cos(k*PI/3)*r*.907,sin(k*PI/3)*r*.907,.319*i,.049)
  }
  disc(p,bright,0,0,0,r*.215,.83)
  return p
}

// Approximate involute flanks sampled on concentric circles.
export function gear(g,x,y,z,n,mod,m){
  const r=n*mod/2, step=TAU/n, root=r-1.22*mod, rb=r*cos(PI/9)
  const s=new T.Shape()
  const involute=t=>Math.tan(t)-t
  const half=rad=>step*.237+involute(PI/9)-involute(Math.acos(Math.min(1,rb/rad)))
  const v=(a,d)=>s.lineTo(d*cos(a),d*sin(a))
  s.moveTo(root*cos(-step/2),root*sin(-step/2))
  for(let i=0;i<n;i++){
    for(const side of [-1,1])for(let j=0;j<=6;j++){
      const rho=root+mod*2.22*(side<0?j:6-j)/6
      v(step*i+side*half(rho),rho)
    }
    v(step*(i+.5),root)
  }
  if(n>=17)for(let i=0;i<6;i++) hole(s,cos(i*PI/3)*r*.595,sin(i*PI/3)*r*.595,r*.183)
  const p=group(g,x,y,z)
  plate(p,m,s,0,0,0,.47,.007)
  disc(p,m,0,0,0,r*.32,.58)
  joint(p,0,0,.304,Math.min(.295,.32*r))
  bolt(p,r*.69*sin(PI/6),r*.69*cos(PI/6),.24,.052)
  return p
}
