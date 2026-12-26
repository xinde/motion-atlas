import * as T from 'three'
import {PI,TAU,sin,cos,sqrt,atan2,steel,iron,black,bright,paint,orange,brass,dark,group,box,disc,shaft,ring,plate,hole,slot,bolt,joint,bar,link,base,stand,wheel,gear} from './parts.js'

const models=[]
function add(title,en,type,desc,detail,use,span,angle,build){
  models.push({title,en,type,desc,detail,use,span,angle,build})
}
export default models

add('曲柄滑块机构','Slider-crank mechanism','旋转运动 → 直线往复',
'曲柄旋转，连杆推拉滑块，使它沿导轨做直线往复运动。',
'把曲柄转到水平位置，滑块就到了行程的端点。此时曲柄仍在转，滑块却会短暂停下，再向相反方向运动。两个端点的距离正好是曲柄半径的两倍。',
'活塞发动机、往复式压缩机、冲床',9.65,57,g=>{
  const x=-2.39,r=1.18,L=4.56
  base(g,8.94,-2.04,0,3.38)
  stand(g,x,0,-2.04,-.85,.57)
  const w=wheel(g,x)
  const arm=bar(g,orange,r,.507,.325,.31,false)
  arm.position.x=x
  const rod=bar(g,steel,L,.955,.247,.285)
  disc(arm,bright,r,0,.211,.191,.503)
  const frame=group(g,2.12,0,-.149)
  box(frame,dark,0,-1.925,0,4.44,.22,2.13)
  for(const i of [-1,1]){
    const u=2.014*i
    box(frame,paint,u,-1.25,0,.364,1.33,1.89,.09)
    box(frame,iron,u,-.598,0,.38,.37,1.92,.06)
    for(const j of [-1,1]){
      bolt(frame,u,-.408,j*.69,.097,true)
      shaft(frame,black,u,-.64,j*.563,.206,.41)
      shaft(frame,bright,0,-.64,j*.563,.139,4.53)
      shaft(frame,iron,u*1.115,-.64,j*.563,.092,.06)
      bolt(frame,u,-1.51,j*.953,.109).rotation.y=j===1?0:PI
    }
    box(frame,iron,0,-1.42,.754*i,3.7,.306,.127,.024)
  }
  const slider=group(g,0,0,-.134)
  box(slider,orange,0,-.442,0,1.124,1.062,1.55,.082)
  box(slider,orange,0,.075,0,1.05,.445,1.04,.074)
  for(const i of [-1,1]){
    shaft(slider,dark,0,-.64,i*.563,.22,1.16)
    for(const j of [-1,1]) bolt(slider,j*.36,.299,i*.35,.071,true)
  }
  disc(slider,dark,0,0,.653,.331,.324)
  disc(slider,bright,0,0,.838,.225,.286)
  return {move(t){
    w.rotation.z=arm.rotation.z=t
    let a=x+r*cos(t),b=r*sin(t),c=a+sqrt(L*L-b*b)
    slider.position.x=c;link(rod,a,b,c,0)
  },labels:[['曲柄',arm,.47,.04,.17,-1,-1],['连杆',rod,L*.55,0,.165,1,-1],['滑块',slider,.32,-.302,.78,1,-1]]}
})

add('直齿轮传动','Spur gears','旋转运动 → 反向旋转',
'两只齿轮相互啮合，小齿轮转得快，大齿轮转得慢。',
'观察齿面上的定位螺钉。橙色小齿轮有 16 齿，大齿轮有 24 齿。小齿轮转三圈时，大齿轮恰好反向转两圈。',
'机械钟表、变速箱、减速器',7.6,25,g=>{
  const m=.15
  base(g,6.88)
  stand(g,-1.8,0);stand(g,1.2,0)
  const a=gear(g,-1.8,0,0,16,m,orange), b=gear(g,1.2,0,0,24,m,iron)
  return {move(t){a.rotation.z=t;b.rotation.z=PI/24-t*2/3},
    labels:[['主动轮',a,0,0,.44,-1,-1],['从动轮',b,0,0,.44,1,-1]]}
})

add('槽轮机构','Geneva drive','连续旋转 → 间歇旋转',
'拨销进入径向槽，带动槽轮转过一格，随后退出，槽轮停歇。',
'注意拨销进出槽口的两个瞬间。拨销刚好沿槽的方向滑动，槽轮的瞬时转速为零。这里有六条槽，主动盘每转一圈，槽轮只前进 60°。模型省略了停歇时的锁止弧。',
'分度工作台、间歇送料装置、放映机',8,332,g=>{
  const d=2.62,r=d/2,x=-1.72,X=x+d,R=2.19
  base(g,7.36,-2.44)
  for(const a of [x,X])stand(g,a,0,-2.44,-.872)
  const a=group(g,x,0,-.31),b=group(g,X,0,.118)
  disc(a,orange,0,0,0,r+.21,.293)
  ring(a,brass,0,0,.147,r+.14,r+.089,.033,.006)
  joint(a,0,0,.175)
  disc(a,dark,r,0,.364,.128,.65)
  bolt(a,r,0,.693,.105)
  const shape=new T.Shape(), width=.16, arc=Math.asin(width/R)
  for(let i=0;i<6;i++){
    const f=i*PI/3
    if(i===0) shape.moveTo(R*cos(arc),R*sin(arc))
    shape.absarc(0,0,R,f+arc,f+PI/3-arc)
    const j=f+PI/3
    shape.absarc(1.266*cos(j),1.266*sin(j),width,j-PI/2,j-PI*1.5,true)
    shape.lineTo(R*cos(j+arc),R*sin(j+arc))
    hole(shape,1.49*cos(f+PI/6),1.49*sin(f+PI/6),.336)
  }
  plate(b,iron,shape,0,0,0,.45,.018);joint(b,0,0,.255,.41)
  disc(b,orange,-.69,0,.237,.067,.035)
  return {move(t){
    a.rotation.z=t
    const n=Math.floor((t+PI)/TAU),u=Math.max(-PI/3,Math.min(PI/3,t-n*TAU))
    b.rotation.z=atan2(-sin(u),2-cos(u))-n*PI/3
  },labels:[['拨销',a,r,0,.72,-1,-1],['槽轮',b,0,0,.42,1,-1]]}
})

add('苏格兰轭','Scotch yoke','旋转运动 → 简谐往复',
'旋转的销轴在竖槽里上下滑动，只把水平方向的位移传给滑架。',
'从正面观察销轴的圆周轨迹。滑架的位置始终和销轴的横坐标相同，所以匀速转动时，滑架做简谐运动。它在中间最快，在左右端点减速至零。',
'往复泵、阀门驱动器',10.77,50,g=>{
  base(g,7.4);stand(g,0,0,-2.12,-.83)
  const w=wheel(g),r=1.14
  disc(w,bright,r,0,.595,.179,.875);joint(w,r,0,1.06,.162)
  const yoke=group(g,0,0,.727)
  const s=slot(new T.Shape(),2.44,.418)
  s.holes.push(slot(new T.Path(),2.44,.216))
  plate(yoke,orange,s,0,-1.22,0,.412).rotation.z=PI/2
  for(const i of [-1,1]){
    const x=2.83*i
    box(g,paint,x,-1.15,.727,.47,1.94,.65)
    box(g,iron,x,0,.727,.581,.73,.824,.098)
    shaft(g,dark,x,0,.727,.25,.66)
    shaft(yoke,bright,i*2.323,0,0,.138,3.917)
    bolt(g,x,0,1.144,.107)
  }
  return {move(t){w.rotation.z=t;yoke.position.x=r*cos(t)},labels:[['滑架',yoke,0,1.51,.22,1,-1],['销轴',w,r,0,1.14,-1,1]]}
})

add('偏心凸轮机构','Eccentric cam','旋转运动 → 直线升降',
'圆盘绕偏离圆心的轴旋转，滚子沿着盘面起伏，推动顶杆升降。',
'旋转轴固定在支座上，圆盘的几何中心却绕着它转。滚子在重力作用下保持接触。转到最高点和最低点对比，顶杆的升程等于偏心距的两倍。',
'机械玩具、自动送料、顶升装置',6.92,35,g=>{
  base(g,4.57,-2.19);stand(g,0,-.62,-2.19)
  const cam=group(g,0,-.62,0),rod=group(g)
  disc(cam,orange,.406,0,0,1.02,.49)
  ring(cam,brass,.406,0,.25,.91,.86,.033,.009)
  joint(cam,0,0,.27)
  disc(rod,dark,0,0,0,.285,.41);joint(rod,0,0,.231,.186)
  shaft(rod,bright,0,1.157,0,.12,1.852,'y')
  shaft(rod,orange,0,2.07,0,.245,.113,'y')
  box(g,paint,-1.57,-.144,-.44,.41,4.07,.677)
  box(g,iron,-.787,1.65,-.44,1.96,.399,.57)
  shaft(g,dark,0,1.65,0,.34,.47,'y')
  shaft(g,brass,0,1.65,0,.213,.526,'y')
  bolt(g,-1.57,1.65,-.147)
  return {move(t){cam.rotation.z=t;rod.position.y=-.62+.406*sin(t)+sqrt(1.305**2-(.406*cos(t))**2)},
  labels:[['凸轮',cam,.71,0,.29,-1,1],['滚子',rod,0,0,.33,1,-1]]}
})

add('曲柄摇杆机构','Crank-rocker linkage','旋转运动 → 往复摆动',
'短曲柄连续旋转，通过中间连杆带动另一端的摇杆来回摆动。',
'两个固定轴和三根活动杆构成一个四杆机构。曲柄最短，可以整周旋转。曲柄与连杆排成直线时，摇杆到达摆动的极限位置。',
'雨刮器、摆动筛、摇摆风扇',7.95,108,g=>{
  const a=-1.77,b=1.77,h=-.612,L=3.56,R=2.54
  base(g,7.396)
  for(const x of [a,b])stand(g,x,h)
  // The pin bridges the two linkage planes.
  const crank=bar(g,orange,1,0,.251),rod=bar(g,steel,L,.36),rock=bar(g,iron,R,0,.268)
  crank.position.set(a,h,0);rock.position.set(b,h,0)
  disc(crank,bright,1,0,.179,.136,.239);disc(rock,bright,R,0,.179,.136,.239)
  return {move(t){
    const x=a+cos(t),y=h+sin(t),d=Math.hypot(x-b,y-h)
    const phi=atan2(y-h,x-b)-Math.acos((d*d+R*R-L*L)/(2*d*R))
    crank.rotation.z=t;rock.rotation.z=phi;link(rod,x,y,b+R*cos(phi),h+R*sin(phi))
  },labels:[['曲柄',crank,.56,0,.187,-1,-1],['摇杆',rock,1.3,0,.17,1,-1]]}
})

add('行星齿轮机构','Planetary gear train','旋转运动 → 减速旋转',
'太阳轮带动三颗行星轮。外齿圈固定，行星轮一边自转，一边绕中心公转。',
'切换到背面能看到连接三根行星轴的行星架。太阳轮有 18 齿，内齿圈有 54 齿。太阳轮每转四圈，行星架就同向转一圈。',
'汽车变速器、电动工具、机器人关节',7.12,33,g=>{
  base(g,5,-2.426)
  const ringShape=new T.Shape(),path=new T.Path(),r=2.16
  ringShape.absarc(0,0,2.45,0,TAU)
  for(let i=0;i<54;i++)for(const [v,dr] of [[0,.094],[.18,.094],[.365,-.063],[.635,-.063],[.82,.094]]){
    const a=(i+v-.5)*TAU/54
    const point=[(r+dr)*cos(a),(r+dr)*sin(a)]
    if(i===0&&v===0)path.moveTo(...point)
    else path.lineTo(...point)
  }
  ringShape.holes.push(path)
  plate(g,dark,ringShape,0,0,0,.569,.006)
  for(let i=0;i<12;i++)bolt(g,2.35*cos(i*PI/6),2.35*sin(i*PI/6),.29,.064)
  const sun=gear(g,0,0,0,18,.08,orange),carrier=group(g),planets=[]
  disc(carrier,steel,0,0,-.56,.409,.22)
  for(let i=0;i<3;i++){
    const a=i*TAU/3
    planets.push(gear(carrier,1.44*cos(a),1.44*sin(a),0,18,.08,steel))
    bar(carrier,iron,1.44,-.56,.201,.18,false).rotation.z=a
    disc(carrier,iron,1.44*cos(a),1.44*sin(a),-.312,.123,.491)
  }
  return {move(t){sun.rotation.z=t;carrier.rotation.z=t/4;for(const p of planets)p.rotation.z=PI/18-.75*t},
  labels:[['太阳轮',sun,0,0,.36,-1,-1],['行星轮',planets[0],0,0,.4,1,1]]}
})

add('齿轮齿条机构','Rack and pinion','往复转动 → 直线往复',
'齿轮正反转，带动下方的齿条向左或向右移动。',
'本例让齿轮往复转动，以免齿条移出导轨。齿轮每转过一个齿，齿条就前进一个齿距。齿轮的节圆越大，同样转角对应的位移就越长。',
'汽车转向器、机床进给、滑动门',9.51,35,g=>{
  const mod=.12,p=PI*mod,r=1.2
  base(g,7.9);stand(g,0,.18,-2.12,-.94)
  const a=gear(g,0,.18,0,20,mod,orange),rack=group(g,0,.18-r,0)
  const s=new T.Shape()
  s.moveTo(-9*p,-.493)
  for(let i=-9;i<9;i++)for(const [f,h] of [[0,-.147],[.145,-.147],[.38,.105],[.62,.105],[.855,-.147]]){
    s.lineTo(p*(i+f),h)
  }
  s.lineTo(9*p,-.147);s.lineTo(9*p,-.493);s.closePath()
  plate(rack,steel,s,0,0,0,.655,.011)
  for(const i of [-1,1]){
    box(g,paint,i*1.78,-1.735,0,.913,.8,1)
    box(g,black,i*1.78,-1.501,0,.98,.29,.73)
    bolt(g,i*1.78,-1.74,.504)
  }
  return {move(t){a.rotation.z=sin(t);rack.position.x=r*sin(t)},labels:[['齿轮',a,0,0,.46,-1,-1],['齿条',rack,1,-.3,.353,1,-1]]}
})

add('带传动机构','Belt drive','旋转运动 → 同向旋转',
'张紧的皮带连接两个带轮，让相隔较远的两根轴同向转动。',
'看两只轮子上的定位点。皮带不打滑时，两轮边缘的线速度相同。小轮的半径是大轮的一半，角速度便是大轮的两倍。',
'台钻、带式输送机、洗衣机',8.24,51,g=>{
  const d=4.28,R=1.492,r=R/2,x=-1.78,X=x+d
  base(g,7.385,-1.924)
  for(const a of [x,X])stand(g,a,0,-1.924,-.83)
  const w=wheel(g,x,0,0,R-.03),p=group(g,X,0,0)
  disc(p,orange,0,0,0,r,.54);joint(p,0,0,.286)
  bolt(p,.524,0,.276,.093)
  const a=Math.acos((R-r)/d),s=new T.Shape()
  function loop(s,b){
    s.absarc(x,0,R+b,a,TAU-a)
    s.absarc(X,0,r+b,-a,a)
    s.closePath()
    return s
  }
  loop(s,.102);s.holes.push(loop(new T.Path(),.005))
  plate(g,black,s,0,0,0,.454,.009)
  return {move(t){w.rotation.z=t/2;p.rotation.z=t},
    labels:[['主动轮',p,0,0,.431,1,-1],['皮带',g,.59,1.21,.217,1,-1]]}
})

add('V 型双缸机构','V-twin mechanism','旋转运动 → 双路往复',
'共用一个曲柄销的两根连杆，推动两个活塞沿不同轴线往复运动。',
'从正面观察两条气缸轴线，再转到侧面看两根连杆如何错开。两个活塞共用同一根曲轴，因为气缸方向不同，它们到达上止点的时刻也不同。',
'摩托车发动机、双缸空气压缩机',7.67,80,g=>{
  base(g,5.02,-2.38);stand(g,0,-1.21,-2.38,-.8)
  const crank=wheel(g,0,-1.21,0,.976),r=.65,L=2.88
  disc(crank,bright,r,0,.712,.163,.94)
  const pairs=[-1,1].map(i=>{
    const a=PI/2+i*.66,z=.801+i*.209
    const rail=group(g,0,-1.21,z)
    rail.rotation.z=a
    const piston=group(rail)
    shaft(piston,steel,0,0,0,.553,.956)
    for(const x of [.162,.296])shaft(piston,dark,x,0,0,.561,.064)
    disc(piston,bright,0,0,.519,.142,.158)
    for(const k of [-1,1])box(rail,iron,2.839,k*.633,-.172,2.47,.152,1.052)
    box(rail,dark,2.839,0,-.694,2.47,1.397,.137)
    box(rail,iron,1.34,0,-.78,1.93,.36,.198)
    disc(rail,dark,1.876,0,-.884,.14,.053)
    return {a,piston,rod:bar(g,i<0?orange:steel,L,z+.587,.157,.19)}
  })
  disc(crank,iron,r,0,1.06,.129,1.32)
  return {move(t){
    crank.rotation.z=t
    for(const {a,piston,rod} of pairs){
      let d=r*cos(t-a)+sqrt(L**2-(r*sin(t-a))**2)
      piston.position.x=d;link(rod,r*cos(t),-1.21+r*sin(t),d*cos(a),-1.21+d*sin(a))
    }
  },labels:[['活塞',pairs[1].piston,0,0,.543,-1,-1],['连杆',pairs[0].rod,1.518,0,.132,1,-1]]}
})

add('摆动导杆机构','Slotted lever','匀速旋转 → 快回摆动',
'曲柄销带动滑块沿长槽滑动，导杆向一侧慢慢摆出，再快速返回。',
'比较去程和回程占用的曲柄转角。两段转角不相等，因此即使曲柄保持匀速，导杆也会在一个方向摆得更快。这就是急回特性。',
'牛头刨床、插床、快回装置',7.24,30,g=>{
  base(g,4.866,-2.579)
  stand(g,0,-.373,-2.579,-.77)
  const w=wheel(g,0,-.373,0,1.394),lever=group(g,0,-2.011,.726)
  disc(w,bright,1.056,0,.576,.158,.97)
  const s=slot(new T.Shape(),4.137,.36),path=slot(new T.Path(),2.707,.213)
  path.curves.forEach(c=>{if(c.isLineCurve){c.v1.x+=.493;c.v2.x+=.493}else c.aX+=.493})
  s.holes.push(path)
  plate(lever,orange,s,0,0,0,.372,.019)
  for(const x of [0,4.137])joint(lever,x,0,.211,.249)
  box(g,dark,0,-2.316,.427,.593,.596,.498)
  const shoe=group(lever)
  box(shoe,brass,0,0,0,.493,.382,.422)
  bolt(shoe,0,0,.213,.143)
  return {move(t){
    w.rotation.z=t
    const x=1.056*cos(t),y=1.638+1.056*sin(t)
    lever.rotation.z=atan2(y,x);shoe.position.x=Math.hypot(x,y)
  },labels:[['导杆',lever,3.746,0,.194,1,-1],['滑块',shoe,0,0,.248,-1,-1]]}
})

add('惰轮传动','Idler gear train','旋转运动 → 同向旋转',
'两轮之间加入一只惰轮，经过两次反向，输出轮与输入轮恢复同向。',
'中间的惰轮改变传动方向和轴间距。两端齿轮都是 20 齿，不管惰轮的齿数是多少，输出轮与输入轮的转速都相等。',
'钟表轮系、印刷机械、齿轮箱',8.61,9,g=>{
  const mod=.133,d=17*mod
  base(g,8.055,-1.845)
  const gears=[-1,0,1].map(i=>{
    stand(g,i*d,0,-1.845)
    return gear(g,i*d,0,0,i?20:14,mod,[orange,steel,iron][i+1])
  })
  return {move(t){gears[0].rotation.z=gears[2].rotation.z=t;gears[1].rotation.z=PI/14-t*20/14},
    labels:[['主动轮',gears[0],0,0,.427,-1,-1],['惰轮',gears[1],0,0,.427,1,-1],['输出轮',gears[2],0,0,.427,1,1]]}
})
