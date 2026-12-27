import {T,PI,cos,sin,xy,mat,group,mesh,box,disc,bolt,pin,ring,bench,rodY,tag,steel,dark,bright,orange,teal,brass,paint,iron,bore} from './solid.js'
const paper=mat(0xe1e4e3,.136,.655),lead=mat(0x153145,.28,.5)
const gridColor=new T.LineBasicMaterial({color:0x899399,opacity:.39,transparent:true})
export const ink=mat(0x0d7887,.21,.49)
export function board(g,w=6.62,h=4.92){
  bench(g,-h/2-.116,w+.261,2.423)
  const a=group(g)
  box(a,dark,0,0,-.263,w+.162,h+.235,.275,.087)
  box(a,paper,0,0,-.069,w,h,.137,.066)
  for(const x of [-1,1])for(const y of [-1,1])bolt(a,x*(w/2-.214),y*(h/2-.216),.016,.075)
  const pts=[]
  for(let x=.5-Math.round(w)*.5;x<w*.5-.17;x+=.5)pts.push(x,-h/2+.141,.002,x,h/2-.141,.002)
  for(let y=.5-Math.round(h)*.5;y<h*.5-.17;y+=.5)pts.push(-w/2+.141,y,.002,w/2-.141,y,.002)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  a.add(new T.LineSegments(geo,gridColor))
  return a
}
export function trace(g,fn,z=.021,m=ink,t=.018,n=128,loop=false){
  const curve=new T.CatmullRomCurve3(Array.from({length:n+(loop?0:1)},(_,i)=>new T.Vector3(...fn(i/n),z)),loop)
  const path=mesh(g,new T.TubeGeometry(curve,2*n,t,8,loop),m)
  path.userData.visual=true;path.castShadow=false
  return path
}
export function pencil(g,z=.689,tip=.039){
  const p=group(g)
  pin(p,0,0,tip+.083,z+.171,.073,0,brass)
  disc(p,orange,0,0,z+.234,.125,.201,18)
  disc(p,dark,0,0,z+.351,.076,.051,18)
  const point=new T.ConeGeometry(.074,.139,20)
  point.rotateX(-PI/2)
  mesh(p,point,lead,0,0,tip+.069)
  return p
}
export function tickMarks(g,x,y,z,count,pitch){
  for(let i=0;i<=count;i++){
    const L=i%5?.062:.114
    box(g,dark,x+pitch*i,y-L/2,z,.011,L,.011,0)
  }
}

