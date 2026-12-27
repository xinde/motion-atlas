import {T,PI,TAU,sin,cos,xy,min,max,clamp,smooth,mod,floor,hypot,atan2,path,hole,plate,arm,box,disc,ring,pin,sector,group,bore,teal,bright,dark,orange,iron,brass,steel} from './solid.js'
// A complete phase represents one full oscillation. The wheel advances by
// a half pitch at each unlock, with an optional short recoil while locked.
export function beats(t,n,recoil=0,unlock=.058){
  const v=mod(t+PI/2,PI)-PI/2
  const k=floor((t+PI/2)/PI)
  const a=clamp((v-PI/2+unlock)/(2*unlock),0,1)
  const b=clamp((v+PI/2+unlock)/(2*unlock),0,1)
  return (k+smooth(a)+smooth(b)-1+recoil*(.5-.5*cos(2*v)))*PI/n
}
export function escapeWheel(g,x,y,z,n,R,material=iron,type='point',depth=.233){
  const p=group(g,x,y,z),step=TAU/n
  const r=R-(type==='stud'?.311:.298)
  const pts=[]
  for(let i=0;i<n;i++){
    const a=i*step
    if(type==='stud'){
       disc(p,brass,...xy(0,0,R-.055,a),depth*.5+.183,.061,.372,20)
    }else{
      for(const [u,q] of [[-.5,r],[-.267,r],[-.053,R-.035],[.038,R],[.067,r]])
        pts.push(xy(0,0,q,a+u*step))
    }
  }
  if(pts.length){
    const s=path(pts)
    hole(s,0,0,r-.202)
    plate(p,material,s,0,0,0,depth,0)
  }else ring(p,material,0,0,0,r+.345,r-.202,depth,.01)
  ring(p,dark,0,0,0,.316,bore,depth+.139)
  for(let j=0;j<4;j++){
    const a=PI*j/2
    const q=group(p)
    q.rotation.z=a
    box(q,material,(r+.099)/2,0,0,r-.353,.161,depth*.807,.05)
  }
  disc(p,orange,r-.062,0,.5*depth+.013,.065,.031,22)
  return p
}
export function suspension(g,x,y,z,length,m=steel){
  const p=group(g,x,y,z)
  ring(p,dark,0,0,0,.241,bore,.137,.012)
  box(p,m,0,-length/2-.067,0,.121,length-.212,.083,.024)
  disc(p,brass,0,-length,0,.346,.171)
  disc(p,bright,0,-length,.09,.231,.039)
  return p
}

