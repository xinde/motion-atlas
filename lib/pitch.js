import {T,PI,TAU,sin,cos,atan2,hypot,mod,floor,max,min,xy,group,hole,path,plate,ring,disc,bore,brass,dark,orange,iron} from './solid.js'

// Equal arc-length teeth on a non-circular centrode. Radius and normal are
// evaluated in the gear's local frame. Phase is kept unwrapped across turns.
export function centerline(radius,N=1536){
  function at(a){
    const r=radius(a),d=(radius(a+.0001)-radius(a-.0001))*5000
    return {x:r*cos(a),y:r*sin(a),normal:a-atan2(d,r)}
  }
  let L=0
  const s=[0],step=TAU/N
  for(let i=0;i<N;i++){
    const a=at(step*i),b=at(step*(i+1))
    L+=hypot(a.x-b.x,a.y-b.y);s.push(L)
  }
  function length(a){
    const i=mod(a)/step,j=min(floor(i),N-1)
    return floor(a/TAU)*L+s[j]+(s[j+1]-s[j])*(i-j)
  }
  function turn(l){
    const u=mod(l,L)
    let a=0,b=N
    while(b-a>1){const c=(a+b)>>1;if(s[c]>u)b=c;else a=c}
    return (a+(u-s[a])/(s[b]-s[a]))*step
  }
  return {at,length,turn,L}
}
export function lobed(g,x,y,z,curve,n,m=iron,offset=0,d=.39,h=bore){
  const p=group(g,x,y,z),points=[]
  const pitch=curve.L/n,H=pitch/PI
  for(let i=0;i<n;i++)for(const [f,b] of [[-.5,-1.08],[-.318,-1.08],[-.123,.711],[.123,.711],[.318,-1.08]]){
    const q=curve.at(curve.turn((i+f+offset)*pitch))
    points.push(xy(q.x,q.y,b*H,q.normal))
  }
  const s=path(points)
  hole(s,0,0,h)
  for(let i=0;i<6;i++){
    const a=TAU*i/6,q=curve.at(a),r=hypot(q.x,q.y)
    hole(s,.519*q.x,.519*q.y,.142*r)
  }
  plate(p,m,s,0,0,0,d,0)
  ring(p,dark,0,0,d/2+.041,.316,h,.082)
  disc(p,m===orange?dark:orange,.78,0,d/2+.018,.055,.036,24)
  return p
}

