import {T,PI,TAU,deg,cos,sin,mod,round,abs,min,max,asin,sqrt,xy,range,pick,model,group,bench,post,pin,place,face,arm,hole,plate,slotted,bore,ring,rodY,box,disc,polygon,bolt,tag,steel,brass,orange,iron,dark,paint,bright} from '../lib/solid.js'
import {polar,cam,support,rockerAngle,lifterStand} from '../lib/cam.js'

// Long rise and short release; the finite ramp avoids an instantaneous jump.
function wipers(n,r,h,rise=.75){
  return polar(a=>{
    const f=mod((PI/2-a)*n)/TAU
    const u=f<rise?f/rise:(1-f)/(1-rise)
    return r+h*(.5-.5*cos(PI*u))
  },n*72)
}
function liftPair(g,n,h,press){
  const X=press?-1.814:.558,Y=-.321,D=2.257,P=[X+D,.731],H=-2.18
  bench(g,H,8.253,3.015)
  post(g,X,Y,H,-.875,.341)
  post(g,...P,H,-.886,.276)
  const pts=wipers(n,.521,h,.869)
  const disk=cam(g,X,Y,0,pts)
  const length=press?5.02:5.401,offset=press?2.861:length
  const lever=group(g,...P,0)
  const s=new T.Shape()
  s.moveTo(-offset,-.162);s.lineTo(length-offset+.14,-.162);s.lineTo(length-offset+.14,.162);s.lineTo(-offset,.162);s.closePath()
  hole(s,0,0,bore);plate(lever,steel,s,0,0,0,.481,0)
  const solve=t=>rockerAngle(pts,t,D,P[1]-Y,.162)
  let strike=Infinity
  for(let i=0;i<100;i++){
    const a=solve(i*TAU/100)
    strike=min(strike,P[1]+(press?length-offset:-offset)*sin(a)-.725*cos(a)-.244*abs(sin(a)))
  }
  const x=press?length-offset:-offset
  box(lever,dark,x,-.19,0,.484,1.046,.668,.045)
  box(lever,iron,x,-.65,0,.493,.152,.683,.026)
  const q=P[0]+x
  box(g,dark,q,(H+strike)*.5-.132,0,.681,strike-H-.262,.772)
  box(g,iron,q,strike-.136,0,.958,.231,.804,.032)
  return {move(t){lever.rotation.z=solve(t);disk.rotation.z=t},
  labels:[tag(press?'上刃':'锤头',lever,x,.141,.341,press?1:-1),tag('凸轮',disk,0,0,.427,press?-1:1,1)],metric:'每圈 '+n+' 次'+(press?'剪切':'落锤')}
}
const hammer=model([72,353],'凸轮','凸轮杠杆锤','连续旋转 → 间歇锤击',
  '凸轮先抬起锤杆，再让锤头落回砧面。增加凸起数，一圈中的锤击次数也增加。',
  '锤杆的固定轴位于右端。图 72 中凸轮在锤杆中段施力，左端行程放大。图 353 中支点移到锤头和凸轮之间，使用相反一侧的铰接。这里按接触轮廓定位，省略冲击和反弹。',
  [range('凸起数',1,4,1,4,' 个'),range('凸起高度',.251,.629,.001,.51),pick('支点布置',['端支点','中支点'])],(g,[n,h,k])=>{
    const result=liftPair(g,n,h,k===1)
    result.labels[0][0]='锤头';result.metric='每圈 '+n+' 次落锤'
    return result
  },{aliases:{72:'端支点杠杆锤',353:'中支点杠杆锤'},presets:{353:[4,.52,1]}})
const shear=model(130,'凸轮','凸轮杠杆剪','连续旋转 → 钳口开合',
  '转盘抬起杠杆长臂，支点另一侧的上刃随之下降。','比较锤杆和剪刃相对支点的位置。这里输入和输出分列两侧，凸轮上升时剪刃反而向下。模型省略材料变形和实际切削。',
  [range('凸轮升程',.252,.612,.01,.452),range('凸起数',1,2,1,1,' 个')],(g,[h,n])=>liftPair(g,n,h,true))

const lift=model([85,138,286],'凸轮','凸轮直动顶杆','轮廓转动 → 顶杆升降',
 '顶杆的接触面从轮廓的最高点获得位移。切换轮廓，比较缓升快回、起伏运动和短摆升程。',
 '图 85 的拨片抬起冲杆，图 138 利用曲面改变速度，图 286 用摇轴上的凸趾开启提升阀。这个剖开示例用同一导向件展示三种接触规律。回落按轮廓跟随处理。',
 [pick('驱动轮廓',['双拨片','渐升曲面','摆动凸趾']),range('凸起高度',.23,.743,.001,.554)],
 (g,[k,h])=>{
    const b=-2.812,y=-.883
    bench(g,b,5.389,2.739)
    post(g,0,y,b,-.713,.324)
    const pts=k===0?wipers(2,.586,h,.894):k===1?wipers(1,.623,h,.674):polar(u=>.6+h*Math.max(0,cos(u))**3)
    const disk=cam(g,0,y,0,pts)
    const slide=group(g)
    box(slide,steel,0,.081,0,3.161,.162,.353)
    rodY(slide,bright,0,1.297,0,.104,2.36)
    rodY(slide,dark,0,2.49,0,.245,.116)
    lifterStand(g,0,1.706,b)
    if(!k){
      box(slide,dark,1.548,-1.124,0,.163,2.166,.244)
      box(slide,iron,1.588,-2.079,0,.515,.228,.48)
    }
    return {move(t){
      const a=k===2?PI/2*(1+sin(t)):t
      disk.rotation.z=a;slide.position.y=y+support(pts,PI/2-a)+.008
    },labels:[tag('推杆',slide,0,.79,.11,1),tag('凸轮',disk,0,0,.429,-1,1)],metric:'轮廓高度 '+round(h,3)}
 },{presets:{138:[1,.621],286:[2,.55]},aliases:{85:'双拨片落杆',138:'变速顶杆凸轮',286:'凸趾提升阀'}})

const release=model(86,'凸轮','脱钩回落卷筒','旋转运动 → 往复提水',
 '驱动销带着卷筒收绳。到达止挡，挂钩松开，泵杆把卷筒拉回原位。',
 '让驱动销转到上方，注意挂钩在止挡处如何抬起。卷筒随即反转放绳。此处用规定的回程表示泵杆和水的重力作用。',
 [range('卷筒半径',.78,1.22,.01,.98),range('牵引角',88,168,1,128,'°')],
 (g,[r,a])=>{
   const x=-.586,y=.493,A=a*deg,travel=(r+.052)*A,hi=y-.947,h=hi-2*travel-1.064
   bench(g,h,6.974,3.49)
   post(g,x,y,h,-.961,1.152)
   const drum=group(g,x,y,0)
   ring(drum,steel,0,0,0,r,bore,.474)
   ring(drum,dark,0,0,.261,r+.071,bore,.05)
   const claw=arm(drum,brass,r*.239+.268,.453,.136,.172,{holes:[[0,0,.088]],bush:false,flat:true})
   pin(drum,r*.761,0,.272,.577,.076)
   const drive=arm(g,orange,r+.268,.844,.188,.172,{bush:false})
   drive.position.set(x,y,.844)
   pin(drive,r+.268,0,-.484,.157,.089)
   const fixed=xy(x,y,r*1.202,A-.491)
   box(g,dark,fixed[0],(h+fixed[1])/2,1.312,.212,fixed[1]-h,.231)
   disc(g,steel,...fixed,1.196,.129,.223)
   const mass=group(g,x+r+.052,0,0)
   box(mass,dark,.406,0,0,1.116,.23,.386)
   rodY(mass,bright,.882,-(travel+.83)/2,0,.101,travel+.83)
   const string=rodY(g,brass,x+r+.052,0,0,.041,1)
   const s=group(g,x+r+.936,h+.364+travel*.5,0)
   ring(s,iron,0,0,0,.338,.125,travel+.721,.016).rotation.x=PI/2
   return {move(t){
     const u=mod(t),phi=u<A?u:A*(1+cos(PI*min(1,(u-A)/(TAU-A)*1.28)))/2
     drive.rotation.z=u-.491;drum.rotation.z=phi-.491
     place(claw,[r*.761,0],u<=A?asin(.231/(r*.239+.268)):1.481)
     mass.position.y=hi+(r+.052)*(phi-A)
     const top=y;string.scale.z=top-mass.position.y-.12;string.position.y=top-string.scale.z*.5
   },labels:[tag('挂钩',claw,.244,0,.131,-1),tag('泵杆',mass,.882,-.277,.107)],metric:'每圈提放 1 次'}
 },{angle:48})
export default [hammer,shear,lift,release]

