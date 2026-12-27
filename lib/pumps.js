import {T,PI,TAU,cos,sin,abs,max,mesh,group,box,rodY,ring,turned,iron,dark,bright,steel,brass,orange,glass} from './solid.js'
import {sleeve} from './cylinder.js'
import {socket} from './flow.js'

export function bandY(g,m,x,y,z,R,r,d,b=.012){
  const o=ring(g,m,x,y,z,R,r,d,b);o.rotation.x=-PI/2
  return o
}
// Stroke measured from the top face of the seat, along the positive y-axis.
export function checkValve(g,x,y,z,r=.134,R=.26,travel=.159){
  const q=group(g,x,y,z)
  bandY(q,dark,0,-.042,0,R,r,.084)
  const b=group(q)
  rodY(b,brass,0,.031,0,r+.029,.054)
  rodY(b,orange,0,.067,0,r*.635,.039)
  rodY(b,bright,0,-.157,0,r*.147,.379)
  b.lift=u=>b.position.y=travel*u
  return b
}

export function barrel(g,x,y,z,r,length){
  const p=group(g,x,y,z)
  sleeve(p,0,0,0,r,r+.085,length,iron,2.431)
  bandY(p,glass,0,0,0,r+.011,r,length,.002)
  for(const i of [-1,1])bandY(p,steel,0,i*(length/2-.063),0,r+.118,r,.117)
  return p
}
export function bellows(g,x,y,z,R,n=6,m=iron){
  const rows=[]
  for(let i=0;i<=n*2;i++)rows.push([i/(2*n),i%2?R:R*.79])
  const p=turned(g,m,x,y,z,rows,R*.708,48)
  p.rotation.x=-PI/2
  return p
}
// A radial membrane pinned at the outer rim. The centre is carried by a
// flat rigid boss. Update vertex heights and normals in-place.
export function diaphragm(g,x,y,z,r,m=orange,boss=.138){
  const geom=new T.RingGeometry(boss,r,56,14)
  geom.rotateX(-PI/2)
  const a=geom.attributes.position,o=mesh(g,geom,m,x,y,z)
  const weights=[]
  for(let i=0;i<a.count;i++){
    const u=(Math.hypot(a.getX(i),a.getZ(i))-boss)/(r-boss)
    weights.push((1+cos(u*PI))/2)
  }
  o.lift=v=>{
    for(let i=0;i<a.count;i++)a.setY(i,weights[i]*v)
    a.needsUpdate=true;geom.computeVertexNormals()
    geom.computeBoundingBox();geom.computeBoundingSphere()
  }
  o.lift(0)
  return o
}

