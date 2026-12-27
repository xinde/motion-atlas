import {PI,cos,sin,max,min,abs,xy,arm,pin,post,group,pulley,box,guide,rodY,disc,ring,bolt,brass,bore,dark,iron,bright,steel,orange,paint} from './solid.js'

// Front arrangement. The face of the disk ends at z. An offset crankpin
// begins there and passes through moving links in the next assembly layers.
export function crankDisk(g,C,r,floor,z=0,tip=.491,R=r+.299,m=orange){
  post(g,...C,floor,z-.929,z+.126)
  const p=group(g,...C,z)
  pulley(p,0,0,-.205,R,m,.343,0)
  pin(p,r,0,-.041,tip)
  return p
}
export function linkPin(g,x,y,back,front){return pin(g,x,y,back-.123,front+.129)}
export function connecting(g,m,L,z,r=.171,opts={}){
  return arm(g,m,L,z,r,.147,{bush:false,...opts})
}
export function Xguide(g,x,y,floor,z=0,m=iron){
  guide(g,x,y,z,.49,.261,.269,'x',m,.094)
  box(g,paint,x,(floor+y-.191)/2,z,.338,y-floor-.191,.333)
}
export function slider(g,y,floor,span=3,offset=0,z=0,spacing=2){
  const b=group(g,offset,y,z)
  box(b,steel,0,0,0,span,.219,.234)
  for(const i of [-1,1])Xguide(g,offset+spacing*i,y,floor,z)
  return b
}
export function Yguide(g,x,y,floor,z=0,side=1){
  ring(g,dark,x,y,z,.253,.119,.409,.012).rotation.x=PI/2
  const u=x+side*.613
  box(g,iron,(u+x)/2+side*.066,y,z,.519,.232,.337)
  box(g,paint,u,(floor+y+.115)/2,z,.234,y-floor+.115,.349)
  bolt(g,u,y,z+.185,.076)
}
export function rail(g,h,x,w,z=.266){
  const b=group(g,x,h,z)
  box(b,paint,0,.102,0,w,.204,.946)
  for(const i of [-1,1])box(b,steel,0,.23,i*.336,w-.127,.15,.164)
  return b
}

