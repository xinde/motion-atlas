import {T,PI,TAU,cos,sin,sqrt,atan2,deg,asin,acos,hypot,xy,dist,angle,crossing,face,place,
  model,range,pick,round,bench,post,arm,slotted,pin,bore,pulley,group,box,ring,bolt,disc,plate,hole,polygon,rodX,rodY,tag,
  steel,orange,paint,dark,black,bright,iron,brass} from '../lib/solid.js'

function balancedWheel(g,x,y,r,z=-.295,R=1.715){
  const w=pulley(g,x,y,z,R,iron,.465,6)
  for(const side of [-1,1]){
    if(side===1)ring(w,dark,0,0,0,R+.051,R,.599,.013)
    ring(w,bright,0,0,side*.299,R+.052,R*.9,.044,.012)
    ring(w,iron,0,0,side*.32,R*.971,R*.918,.02,.005)
    for(let j=0;j<6;j++)bolt(w,R*.939*cos(j*PI/3),R*.939*sin(j*PI/3),side*.331,.049).rotation.y=side<0?PI:0
  }
  ring(w,bright,0,0,0,R+.06,R+.049,.081,.003)
  ring(w,dark,0,0,.316,.37,bore,.091,.009)
  ring(w,bright,0,0,.383,.258,bore,.043,.006)
  return w
}
// The guide cartridge is bored in X. Its independent clevis has a bore in Z.
// The rod travels in a third plane in front of both linear bearings.
function carriage(g,x,r,L){
  const c=x+L,Z=-.4,dy=-.679,edge=r+.96,span=edge*2+.42
  const f=group(g,c,0,Z)
  box(f,dark,0,-1.928,0,span,.218,2.056)
  for(const i of [-1,1]){
    const a=edge*i
    box(f,paint,a,-1.34,0,.348,1.056,1.89,.058)
    const s=new T.Shape()
    s.moveTo(-.944,-.309);s.lineTo(.944,-.309);s.lineTo(.944,.221);s.lineTo(-.944,.221);s.closePath()
    for(const j of [-1,1]){
      hole(s,j*.535,0,.156)
      bolt(f,a,dy+.25,j*.693,.088,true)
      bolt(f,a,-1.547,j*.954,.103).rotation.y=j===1?0:PI
    }
    plate(f,iron,s,a,dy,0,.379,.022).rotation.y=PI/2
    rodX(f,bright,0,dy,i*.535,.123,span+.152)
    for(const j of [-1,1]){
      ring(f,dark,a*j,dy,i*.535,.177,.134,.421,.009).rotation.y=PI/2
      rodX(f,iron,j*(span/2+.081),dy,i*.535,.091,.011)
    }
    box(f,iron,0,-1.391,i*.793,span-.456,.285,.108,.02)
  }
  const slide=group(g,0,0,Z)
  const body=new T.Shape()
  body.moveTo(-.777,-.289);body.lineTo(.777,-.289);body.lineTo(.777,.289);body.lineTo(-.777,.289);body.closePath()
  for(const side of [-1,1]){
    hole(body,.535*side,0,.232)
    ring(slide,dark,0,dy,side*.535,.191,.134,1.169,.008).rotation.y=PI/2
  }
  plate(slide,orange,body,0,dy,0,1.118,.038).rotation.y=PI/2
  polygon(slide,orange,[[-.505,-.342],[.505,-.342],[.505,.238],[-.505,.238]],0,1.043,[[0,0,bore]],.034)
  for(const i of [-1,1])for(const j of [-1,1])bolt(slide,i*.356,.279,j*.35,.069,true)
  ring(slide,dark,0,0,.731,.284,bore,.418,.02)
  ring(slide,bright,0,0,.966,.211,bore,.052,.007)
  pin(slide,0,0,-.543,1.308)
  return slide
}

const slider=model(92,'连杆','曲柄滑块机构','旋转运动 → 直线往复',
  '曲柄旋转，连杆推拉滑块，使它沿导轨做直线往复运动。',
  '曲柄与连杆共线时，滑块到达行程端点并换向。固定曲柄半径，只改变连杆长度，两个端点会一起平移。它们之间的距离始终是曲柄半径的两倍。',
  [range('曲柄半径',.65,1.3,.01,1.18),range('连杆长度',4.4,4.95,.01,4.56)],(g,[r,L])=>{
    const x=-2.39,w=L+r+3.31
    bench(g,-2.04,w,3.382,w/2-4.54,-.107)
    post(g,x,0,-2.04,-.967,.375,.104,.521,.448)
    const fly=balancedWheel(g,x,0,r)
    const crank=place(arm(g,orange,r,.245,.308,.23,{flat:true}),[x,0])
    pin(crank,r,0,-.118,.663)
    const rod=arm(g,steel,L,.758,.258,.252)
    const slide=carriage(g,x,r,L)
    return {move(t){
      fly.rotation.z=crank.rotation.z=t
      const p=xy(x,0,r,t),s=p[0]+sqrt(L*L-p[1]**2)
      slide.position.x=s;face(rod,p,[s,0])
    },labels:[tag('曲柄',crank,.41*r,.04,.126,-1),tag('连杆',rod,L*.55,0,.139),tag('滑块',slide,.32,-.45,.785)],
    metric:'往复行程 '+round(2*r)}
  },{legacy:1,angle:57,use:'往复压缩机、活塞发动机、冲床',keywords:'曲柄连杆 滑枕 活塞 Slider crank'})
  
const yoke=model([93,279],'连杆','苏格兰轭','旋转运动 → 简谐往复',
  '曲柄销在长槽内上下滑动，只有水平方向的位移传递给滑架。',
  '从正面看，滑架的水平位置始终等于销轴的横坐标。匀速旋转时，滑架在中间最快，在两端减速至零。图 279 的滑块用了可调衬块以补偿磨损，可切换销轴配合观察。',
  [range('曲柄半径',.56,1.24,.01,1.04),pick('槽内配合',['滚销','衬块'])],(g,[r,shoe])=>{
    const z=.733,x=2.332,L=x+r+.493
    bench(g,-2.195,6.268,2.971)
    post(g,0,0,-2.195,-.97,.298)
    const w=balancedWheel(g,0,0,r,-.284,1.473)
    const lever=arm(w,steel,r,.502,.21,.129)
    pin(w,r,0,.421,1.244)
    const slide=group(g,0,0,z)
    const a=r+(shoe?.313:.032),h=shoe?.243:.185
    const slot=slotted(slide,orange,2*a,0,h+.184,.336,0,2*a,h,[])
    place(slot,[0,-a],PI/2)
    if(shoe){
      const block=group(g,0,0,z)
      polygon(block,brass,[[-.219,-.27],[.219,-.27],[.219,.27],[-.219,.27]],0,.365,[[0,0,bore]],.01)
      for(const side of [-1,1]){
        box(block,dark,side*.224,0,.196,.017,.527,.025,.004)
        bolt(block,side*.158,.204,.188,.039)
      }
      slide.userData.block=block
    }else ring(w,brass,r,0,z+.284,.171,bore,.391,.011)
    for(const side of [-1,1]){
      const u=x*side,H=h+.12
      box(g,paint,u,-1.214,z,.46,1.956,.666)
      ring(g,iron,u,0,z,.372,.187,.584,.021).rotation.y=PI/2
      ring(g,dark,u,0,z,.187,.143,.672,.008).rotation.y=PI/2
      bolt(g,u,-.67,z+.344,.098)
      rodX(slide,bright,side*(L+H)/2,0,0,.127,L-H)
    }
    return {move(t){
      w.rotation.z=t;slide.position.x=r*cos(t)
      if(shoe)place(slide.userData.block,[r*cos(t),r*sin(t)])
    },labels:[tag('滑架',slide,0,a+.23,.17),tag(shoe?'衬块':'滚销',w,r,0,1.316,-1,1)],metric:'往复行程 '+round(2*r)}
  },{legacy:4,angle:48,presets:{279:[1.04,1]},keywords:'曲柄槽框机构 斯考奇轭 Scotch yoke'})

const quick=model(100,'连杆','摆动导杆机构','匀速旋转 → 快回摆动',
  '滑块在导杆长槽中来回滑动，导杆在一个方向上摆得更快。',
  '曲柄在去程和回程扫过的角度不同。把曲柄销到轮心的距离调大，导杆摆角变大，去程与回程的时间差也更明显。',
  [range('曲柄半径',.51,1.12,.01,.99),range('中心距',1.72,2.03,.01,1.79)],(g,[r,d])=>{
    const y=-2.02,h=y+d
    bench(g,-2.56,4.963,3.09)
    post(g,0,h,-2.56,-.991,.316)
    const w=pulley(g,0,h,-.145,1.382,iron,.457)
    const hand=arm(w,iron,r,.357,.226,.155)
    pin(w,r,0,.252,1.069)
    const pivot=post(g,0,y,-2.56,.351,.924,.104,.269,.279)
    const lever=slotted(g,orange,4.098,.773,.324,.205,d-r-.171,d+r+.171,.215,[[0,0,bore],[4.098,0,bore]])
    place(lever,[0,y]);pin(lever,4.098,0,-.114,.137)
    const pad=group(g,0,0,.773)
    polygon(pad,brass,[[-.183,-.183],[.183,-.183],[.183,.183],[-.183,.183]],0,.237,[[0,0,bore]],.009)
    const a=asin(r/d)
    return {move(t){
      w.rotation.z=t
      const b=xy(0,h,r,t),u=atan2(b[1]-y,b[0])
      lever.rotation.z=u;place(pad,b,u)
    },labels:[tag('导杆',lever,3.65,0,.113),tag('滑块',pad,0,0,.22,-1)],metric:'行程速比 '+round((PI+2*a)/(PI-2*a))}
  },{legacy:11,angle:30,keywords:'急回 快回 牛头刨床'})

export default [slider,yoke,quick]

