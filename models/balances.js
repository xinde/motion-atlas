import {PI,TAU,cos,sin,atan2,sqrt,xy,place,face,tag,model,range,pick,bench,post,group,bore,arm,pin,rodX,rodY,disc,box,ring,bolt,guide,iron,steel,orange,brass,dark,bright,paint} from '../lib/solid.js'
import {gear,meshAngle} from '../lib/gears.js'
import {connecting} from '../lib/linkage.js'

// Solve the two circle constraints and the slider guide simultaneously.
// Coordinates in this solver are (guide position, lateral displacement).
function balance(g,center,r,L1,L2,z,extension=.436){
  const links=[connecting(g,steel,L1,z),connecting(g,steel,L2,z)]
  const bar=connecting(g,brass,2*r,z+.218,.171,{holes:[[0,0,bore],[r,0,bore],[2*r,0,bore]],flat:true})
  for(const x of [0,2*r])pin(bar,x,0,-.315,.106)
  pin(bar,r,0,-.103,extension,.104,0)
  return {bar,links,solve(A,B){
    function endpoints(a){
      const h=r*cos(a),u=r*sin(a),Y=center+h,y=center-h
      return [[A[0]+sqrt(L1**2-(Y-A[1])**2),Y],[B[0]+sqrt(L2**2-(y-B[1])**2),y],u]
    }
    let lo=-.96,hi=.96
    for(let i=0;i<32;i++){
      const [p,q,s]=endpoints((lo+hi)/2)
      if(p[0]-q[0]+2*s>0)hi=(lo+hi)/2;else lo=(lo+hi)/2
    }
    const [p,q]=endpoints((lo+hi)/2)
    face(links[0],A,p);face(links[1],B,q);face(bar,p,q)
    return [(p[0]+q[0])/2,center]
  }}
}
function wrist(g,c,n,m,r,z,col){
  const wheel=gear(g,...c,0,n,m,col,{window:0})
  pin(wheel,r,0,.173,z+.106,.104)
  return {wheel,step(t){wheel.rotation.z=t;return xy(...c,r,t)}}
}
const two=model(122,'连杆','双曲柄合成滑杆','双轮旋转 → 变速往复',
  '两只反向旋转的齿轮分别拉动平衡杆上下两端。中间铰点受到导轨约束，输出合成的横向位移。',
  '改变一根曲柄销的位置，比较两端的摆动。中点位移受两根连杆的长度约束，未必是两个横坐标的简单平均值。转到侧面可看清三层铰接。',
  [range('上轮偏心',.339,.873,.001,.614),range('下轮偏心',.324,.627,.001,.475)],
  (g,[r,R])=>{
    const h=-2.386,m=.108,x=-1.774,N=24,n=18,a=N*m/2,b=n*m/2
    bench(g,h,7.786,3.811)
    const U=[x,a],D=[x,-b]
    post(g,...U,h,-1.223,.278);post(g,...D,h,-.637,.278)
    const up=wrist(g,U,N,m,r,.461,orange),down=wrist(g,D,n,m,R,.461,iron)
    const bars=balance(g,0,1.142,3.265,3.265,.461)
    const output=group(g)
    box(output,steel,1.203,0,1.281,2.657,.226,.237)
    disc(output,orange,0,0,1.274,.236,.316)
    guide(g,2.764,0,1.281,.523,.258,.265)
    box(g,dark,2.764,h/2-.092,1.281,.479,-h-.194,.379)
    return {move(t){
      const q=bars.solve(up.step(t),down.step(meshAngle(t,N,n,-PI/2)))
      place(output,q)
    },labels:[tag('上曲柄销',up.wheel,r,0,.651,-1),tag('平衡杆',bars.bar,1.803,0,.096)]}
  },{angle:151})

const three=model(125,'连杆','三级曲柄平衡杆','多轴旋转 → 位移合成',
  '三只齿轮的偏心销分别输入，先由一根横杆合成两路运动，再把结果送给上面的横杆。',
  '按原图的一个可行解释，两根平衡杆的中点分别沿竖直方向运动。两套连杆分置不同深度，避免越过中点的接头相撞。调节末级偏心量，观察上方输出的变化。',
  [range('外侧偏心',.269,.551,.001,.454),range('中央偏心',.326,.682,.001,.533)],
  (g,[r,R])=>{
    const h=-3.025,y=-1.729,D=1.839,m=D/18
    bench(g,h,7.375,4.144)
    for(const x of [-D,0,D])post(g,x,y,h,-.848,.255)
    const frame=group(g,0,y,0)
    frame.rotation.z=PI/2
    const a=wrist(frame,[0,0],20,m,R,.484,orange)
    const b=wrist(frame,[0,-D],16,m,r,.484,iron)
    const c=wrist(frame,[0,D],16,m,r,1.16,steel)
    const lower=balance(frame,-D/2,D/2,2.204,2.204,.484,.576)
    const upper=balance(frame,D/4,D*.75,4.176,1.972,1.16,.38)
    const output=group(frame)
    box(output,steel,.646,0,1.894,1.455,.241,.203)
    disc(output,orange,0,0,1.889,.194,.243)
    return {move(t){
      const P=lower.solve(a.step(t),b.step(meshAngle(t,20,16,-PI/2)))
      const Q=upper.solve(c.step(meshAngle(t,20,16,PI/2)),P)
      place(output,Q)
    },labels:[tag('一级平衡杆',lower.bar,.487,0,.094,1),tag('二级平衡杆',upper.bar,.694,0,.084,-1)]}
  },{angle:73})
export default [two,three]

