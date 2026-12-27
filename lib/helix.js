import {T,PI,TAU,cos,sin,ceil,max,min,mesh,group,disc,ring,bright,iron,bore} from './solid.js'
// Sweep a closed trapezoid around the axis. Four vertices per station, with
// separate cap faces at both ends. Also used for planar scrolls.
export function sweep(g,m,fn,resolution){
  const positions=[],indices=[]
  for(let i=0;i<=resolution;i++){
    const pts=fn(i/resolution),L=pts.length
    for(const p of pts)positions.push(...p)
    if(i)for(let j=0;j<L;j++){
      const n=(j+1)%L,x=i*L+j,y=i*L+n
      indices.push(x-L,y-L,x,x,y-L,y)
    }
    if(!i||i===resolution)for(let j=1;j<L-1;j++){
      const k=i*L
      if(!i)indices.push(k,k+j+1,k+j)
      else indices.push(k,k+j,k+j+1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  return mesh(g,geo,m)
}
export function screw(g,m,x,y,z,r,R,pitch,length,{starts=1,h=0,root=iron,phase=0,hand=1,width=.277,top=.104}={}){
  const a=group(g,x,y,z)
  if(h)ring(a,root,0,0,0,r,h,length,.008)
  else disc(a,root,0,0,0,r,length,56)
  const run=length-pitch*width*2
  for(let i=0;i<starts;i++)sweep(a,m,t=>{
    const f=(t-.5)*run
    const u=phase+i*TAU/starts+hand*TAU*f/(pitch*starts)
    return [[r-.004,-width],[R,-top],[R,top],[r-.004,width]].reverse().map(([r,v])=>[r*cos(u),r*sin(u),f+v*pitch])
  },ceil(run/(pitch*starts)*47))
  return a
}
export function scroll(g,m,z,r1,r2,pitch,h,width=.11){
  return sweep(g,m,t=>{
    const r=r1+(r2-r1)*t,u=TAU*(r-r1)/pitch
    return [[-width,0],[-width,h],[width,h],[width,0]].map(([a,b])=>[(r+a)*cos(u),(r+a)*sin(u),z+b])
  },ceil((r2-r1)/pitch*92))
}

