import {PI,TAU,sin,cos,acos,atan2,abs,min,max,sqrt,floor,mod,clamp,smooth,xy,model,pick,range,round,group,bench,post,pin,pulley,arm,ring,disc,box,bolt,bore,place,face,tag,sector,iron,bright,dark,orange,brass,steel,paint,belt,rodY,rodX,strut} from '../lib/solid.js'
import {cord} from '../lib/bands.js'
import {ratchet} from '../lib/ratchet.js'
import {gear} from '../lib/gears.js'
import {connecting} from '../lib/linkage.js'

const lock=model([233,239,240],'间歇','止动爪与轮齿','抬爪释放 → 落爪锁定',
 '两只止动件夹住销或轮齿，限制转动。抬起后轮子才能转到下一个位置。',
 '比较灯笼轮的圆柱销、直齿轮的齿槽和棘轮的陡面。为显示三个止动位置，示例把止动爪垂直抬起，轮子走过一个齿距后再落下，两侧销头在正面可见。',
 [pick('轮型',['灯笼轮','直齿轮','棘轮']),range('轮齿数',12,22,2,16,' 齿')],(g,[k,n])=>{
   const R=1.441,h=-2.181
   bench(g,h,6.168,3.546)
   post(g,0,0,h,-1.214,.491)
   const wheel=k===2?ratchet(g,0,0,0,R,n,iron):k===1?gear(g,0,0,0,n,2*R/n,iron):pulley(g,0,0,-.328,R+.15,iron,.177,5)
   const p=TAU/n
   if(!k)for(let i=0;i<n;i++)disc(wheel,brass,R*cos(i*p),R*sin(i*p),.309,.092,.568)
   const locks=[-1,1].map(s=>{
      const a=Math.round((PI/2+s*.693)/p)*p+p*(k===2?.884:.5)
      const P=xy(0,0,R+1.038,a)
      post(g,...P,h,s<0?-.691:-1.446,.831)
      const lever=connecting(g,orange,1.073,.576,.159)
      const stop=group(g)
      disc(stop,brass,0,0,.301,k===2?.034:.061,.558)
      return {P,a,s,lever,stop}
   })
   return {move(t){
     const u=mod(t)/TAU,f=smooth(clamp((u-.261)*2.09,0,1))
     wheel.rotation.z=p*(floor(t/TAU)+f)
     const lift=smooth(clamp(min(u,1-u)*5.4,0,1))
     locks.forEach(({a,P,s,lever,stop})=>{
       const v=a+PI-s*max(0,lift-.812)*2.13
       place(lever,P,v)
       const pt=xy(...P,1.073,v)
       place(stop,pt)
       stop.position.z=.491*lift
     })
   },labels:[tag('止动爪',locks[0].lever,.965,0,.081),tag('被锁轮',wheel,0,0,.557,-1,1)]}
 },{aliases:{233:'灯笼轮止动',239:'直齿轮止动',240:'棘轮止动'},presets:{239:[1,16],240:[2,18]}})

const brake=model(242,'摩擦','带式制动器','杠杆下压 → 抱紧轮缘',
 '向下压手柄，带子的自由端被拉向固定端，包围鼓轮的带子收紧。',
 '拉紧量增加时，制动带的工作段靠向圆周。示例按设定的制动程度显示鼓轮转速变化，未模拟摩擦热和真实制动距离。',
 [range('制动程度',0,100,1,43,'%'),range('轮鼓半径',1.039,1.639,.005,1.404)],(g,[v,r])=>{
   const x=-1.064,h=-2.159,q=v/100,gap=.195*(1-q)
   bench(g,h,7.492,3.147)
   post(g,x,0,h,-.831,.482)
   const drum=pulley(g,x,0,0,r,iron,.651,6)
   const B=[x+r+.755,-.294]
   post(g,...B,h,-.934,.576)
   const arm=connecting(g,orange,2.166,.332,.204)
   const angle=.414-.664*q
   place(arm,B,angle)
   const P=xy(...B,.633,angle)
   const ribbon=group(g,x)
   const R=r+gap+.066
   sector(ribbon,belt,0,0,0,R+.041,R-.041,.621,TAU-.621,.459,.008)
   for(const side of [-1,1]){
      const C=xy(x,0,R,.621*side)
      const f=side>0?P:B
      const stick=strut(g,dark,[...C,0],[...f,0],.068)
      disc(g,steel,...C,0,.082,.463)
   }
   pin(arm,.633,0,-.436,.151,.081)
   disc(arm,dark,2.057,0,0,.248,.287)
   return {move(t){drum.rotation.z=t*(1-q)},labels:[tag('制动带',ribbon,-R,0,.22,-1),tag('手柄',arm,1.593,0,.094)],metric:v===100?'制动保持':'示意转速 '+(100-v)+'%'}
 },{stationaryWhen:([v])=>v===100})

const meter=model(244,'量具','普朗尼制动测功器','制动反力 → 转矩读数',
 '抱住旋转的鼓轮，在长臂末端悬挂配重。杠杆平衡时，配重力矩就等于鼓轮的制动转矩。',
 '转矩等于作用力乘垂直力臂。将砝码力或力臂调大，比较平衡所需的制动力矩。这里保持横杆水平，只展示平衡状态，不做载荷或温升计算。',
 [range('悬挂力',2,40,1,12,' N'),range('力臂长度',.36,.86,.01,.63,' m')],(g,[force,L])=>{
   const x=-2.042,h=-2.367,X=x+L*6.687
   bench(g,h,8.413,3.011)
   post(g,x,0,h,-.903,.431)
   const wheel=pulley(g,x,0,0,1.046,iron,.573)
   ring(g,dark,x,0,0,1.236,1.058,.385,.016)
   box(g,orange,(X+x-1.041)/2,1.293,0,X-x+2.073,.212,.461)
   for(const i of [-1,1]){
      box(g,steel,x+.697*i,1.13,0,.147,.553,.289)
      rodY(g,dark,x+.697*i,1.441,0,.116,.096)
   }
   box(g,dark,X-.434,.011,-.681,.255,4.752,.337)
   for(const i of [-1,1])box(g,iron,X-.434,1.298+i*.303,-.293,.296,.165,.889)
   rodY(g,steel,X,.364,0,.043,1.787)
   for(const u of [-.578,.578])strut(g,steel,[X,-.512,0],[X+u,-1.742,0],.031)
   rodY(g,brass,X,-1.782,0,.763,.109)
   rodY(g,dark,X,-1.689+force*.011,0,.365,.061+force*.022)
   return {move(t){wheel.rotation.z=t},labels:[tag('摩擦鼓',wheel,0,0,.516,-1),tag('砝码',g,X,-1.457,.361)],metric:'平衡转矩 '+round(force*L)+' N·m'}
 })

const overspeed=model(253,'离合','离心止动钩','转速升高 → 外伸制停',
 '轮鼓正常转动时，挂钩收在里面。选择超速工况，挂钩向外伸出，遇到机架上的销后停下。',
 '把驱动相位停在接近固定销的位置，比较两种工况。演示以预设的伸出角和停转相位说明几何锁止，未模拟冲击、弹簧缓冲和实际载荷。',
 [pick('工况',['正常','超速触发'],1),range('止动钩数',2,5,1,3,' 个')],
 (g,[mode,n])=>{
   const h=-2.467,R=1.218
   bench(g,h,5.429,3.184);post(g,0,0,h,-1.061,.478)
   const drum=pulley(g,0,0,-.409,1.708,iron,.369)
   ring(g,dark,0,0,-.171,2.32,2.137,.412)
   box(g,dark,0,-2.336,-.175,.952,.267,.381)
   disc(g,brass,1.988,0,.292,.117,.544)
   box(g,iron,2.168,0,.23,.347,.236,.36)
   const arms=Array.from({length:n},(_,i)=>{
      const p=group(drum);p.rotation.z=TAU*i/n
      const hook=connecting(p,orange,.816,.637,.182)
      pin(p,R,0,.162,.774)
      disc(hook,brass,.816,0,0,.151,.262)
      return hook
   })
   return {move(t){
     const u=acos(cos(t))/PI
     drum.rotation.z=mode?-(TAU/n)*.657*(1-min(1,u*1.41))-.151:t
     const a=mode?1.582*(1-smooth(clamp((u-.32)*3.183,0,1))):1.582
     arms.forEach(hook=>place(hook,[R,0],-a))
   },labels:[tag('止动钩',arms[0],.592,0,.087,-1),tag('挡销',g,1.997,0,.578)],metric:mode?'外伸锁止演示':'挂钩收起'}
 })
export default [lock,brake,meter,overspeed]

