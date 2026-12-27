import {T,PI,TAU,cos,sin,tan,acos,min,max,hole,plate,group,disc,ring,eye,orange,brass,bright,dark,bore,iron,path,mesh} from './solid.js'

const inv=x=>tan(x)-x, pressure=PI/9
// The central tooth is on +X. Reduce the addendum and leave backlash so the
// sampled flanks and root fillets clear their mates at the smallest tooth count.
export function profile(n,m,{inside=false,cut=null,offset=0,add=.89,root=1.22,width=.228}={}){
  const r=n*m*.5,rb=r*cos(pressure),pitch=TAU/n
  const rc=inside?r+root*m:r-root*m,rt=inside?r-add*m:r+add*m
  const half=rho=>pitch*width+(inside?-1:1)*(inv(pressure)-inv(acos(min(1,rb/rho))))
  const pts=[]
  const next=(a,d)=>pts.push([cos(a)*d,sin(a)*d])
  for(let i=0;i<n;i++){
    const a=(i+offset)*pitch
    next(a-.5*pitch,rc)
    if(cut&&!cut(i))continue
    for(const side of [-1,1])for(let j=0;j<=5;j++){
      const rad=rc+(rt-rc)*(side===1?5-j:j)/5
      next(a+side*max(.008,half(rad)),rad)
    }
  }
  return pts
}
export function gear(g,x,y,z,n,m,mtrl=iron,opts={}){
  const {d=.39,h=bore,window=n>=18?6:0,detail=true,helix=0}=opts
  const r=n*m*.5
  const p=group(g,x,y,z)
  const s=path(profile(n,m,opts))
  if(h)hole(s,0,0,h)
  if(window){
    const rr=min(r*.17,r*.546-h-.07,r*.568*sin(PI/window)*.69)
    if(rr>.05)for(let i=0;i<window;i++){
      const a=(i+.5)*TAU/window
      hole(s,r*.549*cos(a),r*.549*sin(a),rr)
    }
  }
  let part
  if(helix){
    const geo=new T.ExtrudeGeometry(s,{bevelEnabled:false,depth:d,steps:12,curveSegments:14})
    geo.translate(0,0,-d/2)
    const pos=geo.attributes.position
    for(let i=0;i<pos.count;i++){
      const f=pos.getZ(i)/d,phi=helix*(opts.chevron?Math.abs(f):f)
      const a=pos.getX(i),b=pos.getY(i)
      pos.setXY(i,a*cos(phi)-b*sin(phi),b*cos(phi)+a*sin(phi))
    }
    geo.computeVertexNormals()
    part=mesh(p,geo,mtrl)
  }else part=plate(p,mtrl,s,0,0,0,d,0)
  if(detail){
    if(r*.304>h+.047&&h)ring(p,dark,0,0,d/2+.026,r*.304,h,.052,.008)
    if(r>.47)disc(p,mtrl===orange?dark:orange,.53*r,0,d/2+.009,.051,.018,20)
  }
  p.userData.radius=r
  return p
}
export function annulus(g,x,y,z,n,m,mtrl=dark,opts={}){
  const p=group(g,x,y,z),s=new T.Shape(),r=n*m*.5
  const {d=.395,rim=.259,detail=true}=opts
  s.absarc(0,0,r+rim,0,TAU)
  s.holes.push(path(profile(n,m,{...opts,inside:true}),true))
  plate(p,mtrl,s,0,0,0,d,0)
  if(detail)for(let i=0;i<12;i++){
    const a=i*PI/6,R=r+(rim+1.22*m)*.5
    disc(p,i===0?orange:bright,R*cos(a),R*sin(a),d/2+.008,.04,.017,16)
  }
  return p
}
export function rack(g,x,y,z,count,m,mtrl=iron,d=.37,thick=.24){
  const p=group(g,x,y,z),t=PI*m,L=t*count
  const points=[[-L/2,-thick-1.22*m]]
  for(let i=0;i<count;i++)for(const [s,h] of [[.09,-1.22],[.378,.88],[.622,.88],[.91,-1.22]])
    points.push([(i+s)*t-L/2,h*m])
  points.push([L/2,-thick-1.22*m])
  plate(p,mtrl,path(points),0,0,0,d,0)
  return p
}
export function meshAngle(driver,n1,n2,direction=0){
  return direction+PI+PI/n2+(direction-driver)*n1/n2
}

