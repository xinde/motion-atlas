import {T,PI,TAU,cos,sin,sqrt,abs,xy,mat,group,box,ring,bolt,disc,rodX,rodY,sector,mesh,iron,dark,bright,steel,brass,paint,orange,glass,water} from './solid.js'

export const steam=mat(0xd58446,.08,.5,{transparent:true,opacity:.27,depthWrite:false})
export function sleeve(g,x,y,z,r,R,h,m=iron,cut=2.22){
   const p=sector(g,m,x,y,z,R-.009,r+.009,-PI/2+cut/2,1.5*PI-cut/2,h,.009)
   p.rotation.x=-PI/2
   return p
}
// Hollow barrel, open on the viewing side. Piston centres stay in the
// interval [-stroke/2, stroke/2] measured relative to the bore centre.
export function cylinder(g,x,y,z,R,stroke,opts={}){
  const {hole=.127,bottom=false,caseMat=iron}=opts
  const p=group(g,x,y,z),h=stroke+.483
  sleeve(p,0,0,0,R,R+.098,h,caseMat)
  for(const side of [-1,1]){
    if(side===1||bottom)ring(p,dark,0,side*(h/2+.063),0,R+.172,hole,.142,.017).rotation.x=-PI/2
    else rodY(p,dark,0,-h/2-.065,0,R+.172,.137)
    ring(p,bright,0,side*(h/2-.061),0,R+.127,R,.071,.009).rotation.x=PI/2
    if(side===1||bottom)ring(p,brass,0,side*(h/2+.183),0,hole+.121,hole,.123,.01).rotation.x=PI/2
    for(let i=0;i<6;i++){
      const u=TAU*i/6
      const b=bolt(p,(R+.072)*cos(u),side*(h/2+.132),(R+.072)*sin(u),.051,true)
      if(side<0)b.rotation.x=PI/2
    }
  }
  return p
}
export function piston(g,x,y,z,r,length,m=orange){
  const p=group(g,x,y,z)
  rodY(p,m,0,0,0,r-.028,.307)
  for(const i of [-1,1])rodY(p,steel,0,i*.092,0,r-.012,.044)
  rodY(p,bright,0,length/2,0,.103,abs(length))
  return p
}
export function mountCylinder(g,x,y,z,floor,h){
  const L=y-h*.5-.363-floor
  if(L>.01)box(g,paint,x,floor+L/2,z,1.036,L,.934)
}

