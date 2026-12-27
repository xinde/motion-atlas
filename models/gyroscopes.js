import {T,PI,TAU,cos,sin,sqrt,atan2,asin,hypot,abs,max,min,xy,group,model,range,pick,round,deg,bench,post,pin,bore,ball,box,ring,pulley,arm,disc,rodX,rodY,strut,coil,bolt,sector,tag,orange,dark,iron,bright,steel,paint,brass} from '../lib/solid.js'
import {bevel,lateral,gearbox,bevelAngle} from '../lib/bevel.js'

const gyro=model(355,'空间运动','单点支承陀螺','转子自转 → 绕支点进动',
 '转子绕自己的轴高速转动，悬伸的支架同时绕竖轴缓慢转向。两种旋转可以从不同视角分开观察。',
 '调快自转，在给定力矩和倾角的简化条件下，进动会变慢。本例用稳态进动的反比关系演示，省略章动、轴承摩擦和转速衰减。',
 [range('自转倍率',2,9,1,5,'×'),range('倾角',-16,26,1,8,'°')],(g,[v,a])=>{
   const h=-2.993
   bench(g,h,6.108,5.497)
   rodY(g,paint,0,h+.189,0,.818,.373)
   rodY(g,iron,0,h/2-.005,0,.154,-h-.681)
   rodY(g,brass,0,-.316,0,.187,.132)
   const turn=group(g),cage=group(turn)
   ball(turn,brass,0,0,0,.249)
   cage.rotation.z=a*deg
   const x=2.294
   ring(cage,dark,x,0,0,1.619,1.461,.196)
   rodX(cage,iron,2.01,0,0,.1,3.969)
   rodX(cage,steel,.261,0,0,.161,.316)
   const axle=lateral(cage);axle.position.x=x
   const wheel=pulley(axle,0,0,0,1.191,orange,.458,6)
   ring(wheel,brass,0,0,0,1.308,1.173,.659,.032)
   for(const i of [-1,1])ring(wheel,steel,0,0,i*.453,.314,bore,.341)
   return {move(t){turn.rotation.y=2.63*t/v;wheel.rotation.z=v*t},
      labels:[tag('支点',turn,0,0,.13,-1),tag('转子',wheel,0,.813,.281)],metric:'进动相对倍率 '+round(2.63/v)}
 })

const bohn=model(356,'空间运动','三环陀螺仪','万向悬挂 → 转轴保持',
 '外环随支座转动，两层正交转轴相互补偿。注意金色轴始终指向同一个空间方向。',
 '中环绕外环的竖径转动，内环绕中环的横径转动。两层角度由指定轴向反求，演示理想无扰动时的定轴效果。调节指向角后，试着切到俯视观察。',
 [range('转轴偏角',12,68,1,41,'°'),range('转子倍率',1,9,1,6,'×')],
 (g,[tilt,speed])=>{
   const h=-2.724,R=2.246
   bench(g,h,5.422,4.349)
   box(g,dark,0,h+.211,0,.65,.419,.671)
   // The outer cradle and its pedestal rotate together about the base normal.
   const outer=group(g),mid=group(outer),inner=group(mid),rotor=group(inner)
   ring(outer,dark,0,0,0,R,R-.142,.173)
   ring(mid,steel,0,0,0,1.786,1.644,.171)
   ring(inner,orange,0,0,0,1.346,1.194,.176)
   for(const i of [-1,1]){
     rodY(outer,bright,0,i*1.956,0,.076,.158)
     rodY(mid,brass,0,i*1.829,0,.105,.091)
     rodX(mid,bright,i*1.491,0,0,.073,.122)
     rodX(inner,brass,i*1.367,0,0,.106,.119)
   }
   box(g,iron,0,-2.394,0,.27,.246,.377)
   ball(rotor,iron,0,0,0,.807)
   ring(rotor,bright,0,0,0,.828,.799,.109,.009)
   disc(rotor,brass,0,0,0,.096,2.723)
   ball(rotor,orange,.582,0,.555,.092)
   ring(inner,brass,0,0,0,1.192,.94,.127)
   for(const i of [-1,1])box(inner,brass,0,i*.633,.941,.113,1.012,.091)
   ring(inner,dark,0,0,.941,.18,bore,.164)
   return {move(t){
      const a=tilt*deg
      outer.rotation.z=t
      mid.rotation.y=atan2(sin(a)*cos(t),cos(a))
      inner.rotation.x=asin(sin(a)*sin(t))
      rotor.rotation.z=t*speed
   },labels:[tag('转轴',inner,0,0,1.363),tag('外环',outer,-2.17,0,.095,-1)]}
 })

const governor=model(357,'调速','陀螺调速器','转速变化 → 转子偏转',
 '外架绕立轴旋转，小锥齿沿固定轮滚动，同时带动倾斜的飞轮自转。',
 '把转速调高，橙色转子逐渐接近竖直，它的轴端会改变高度。用转速参数表示平衡倾角，省略完整阀系，以球铰表示传动万向节。弹簧仅示意回位方向。',
 [range('相对转速',.53,1.55,.01,1,'×'),range('弹簧预置',7,24,1,13,'°')],(g,[v,pre])=>{
   const h=-2.614,a=(pre+21-16*v)*deg
   bench(g,h,5.427,5.476)
   const V=gearbox(g),frame=group(g)
   const fixed=lateral(V,1,PI)
   const gear=bevel(fixed,24,14,.073,dark)
   const side=lateral(gearbox(frame),-1)
   const wheel=bevel(side,14,24,.073,iron)
   pin(side,0,0,.189,1.611)
   rodY(g,paint,0,-1.575,0,.237,2.012)
   sector(frame,iron,0,0,0,2.014,1.858,-1.362,PI+1.362,.201)
   const arm=group(frame)
   arm.rotation.z=a
   const axle=lateral(arm)
   disc(axle,bright,0,0,.813,.094,1.693)
   ball(arm,brass,0,0,0,.226)
   const rotor=pulley(axle,0,0,1.062,.867,orange,.254,5)
   const P=[1.578*cos(a),1.578*sin(a),0]
   coil(frame,brass,[P[0],P[1]+.158,0],[1.103,1.552,0],.116,.019)
   ring(arm,dark,1.578,0,0,.161,.11,.197).rotation.y=PI/2
   for(const s of [-1,1])box(frame,dark,-1.746,s*.034,0,.364,.209,.113)
   return {move(t){
      frame.rotation.y=t*v
      wheel.rotation.z=bevelAngle(t*v,24,14)
      rotor.rotation.z=-t*v*24/14
   },labels:[tag('转子',rotor,0,.694,.163),tag('锥轮',wheel,0,0,1.144,-1)]}
 })
export default [gyro,bohn,governor]

