import {T,PI,TAU,mod,floor,plate,hole,cos,sin,acos,hypot,atan2,sqrt,abs,min,max,xy,place,face,round,bench,post,pin,bore,pulley,disc,ring,box,bolt,arm,sector,group,turned,rodX,rodY,iron,dark,steel,paint,orange,brass,bright,belt,rope,tag,model,range,pick} from '../lib/solid.js'
import {gearbox,lateral} from '../lib/bevel.js'
import {band,cord,routing} from '../lib/bands.js'
import {screw} from '../lib/helix.js'
import {bearing} from '../lib/transmission.js'

const split=model(243,'带传动','一带双立轴','水平轴 → 两根竖轴',
  '同一根绳带绕过两边的立轴带轮，再经两只导轮下沉，包住中间的水平轴轮。',
  '俯视可以看到绕在立轴轮上的两段半圆，正面能看到导轮把后侧绳股压向主轮。带长固定且不打滑时，两根等径立轴同向同速。',
  [range('主轮半径',.651,1.074,.003,.864),range('立轴轮半径',.497,.866,.003,.749)],(g,[r,R])=>{
    const x=2.681,X=1.554,b=-2.177,Y=.834,y=-.332,z=-R-.046,d=.29
    bench(g,b,7.965,3.959)
    const sides=[-1,1].map(i=>{
      const a=gearbox(g,i*x,Y)
      pin(a,0,0,b-Y,1.145)
      ring(a,iron,0,0,-2.296,.246,bore,1.413)
      ring(a,dark,0,0,-.936,.178,bore,1.227)
      const wheel=pulley(a,0,0,0,R,iron,.485,5)
      post(g,i*X,Y-d-.046,b,-1.559,z+.332)
      const idler=pulley(g,i*X,Y-d-.046,z,d,brass,.272,0)
      return {wheel,idler}
    })
    post(g,0,y,b,-1.559,.373)
    const main=pulley(g,0,y,z,r,orange,.436)
    const track=routing([[-x,Y,0],[-X,Y-d-.046,-d-.046],[0,y,r+.046],[X,Y-d-.046,-d-.046],[x,Y,0]],false)
    const len=Math.PI*(-z),w=cord(g,belt,.036,462,10,true)
    w.setPath(f=>{
      let s=(track.L+len*2+2*x)*f
      if(s<=track.L)return [...track.point(s),z]
      s-=track.L
      if(s<=len)return [x-z*sin(s/(-z)),Y,z*cos(s/(-z))]
      s-=len
      if(s<=2*x)return [x-s,Y,-z]
      s-=2*x
      return [-x+z*sin(s/(-z)),Y,-z*cos(s/(-z))]
    })
    return {move(t){
      main.rotation.z=t
      for(const {wheel,idler} of sides){
        wheel.rotation.z=-t*(r+.046)/(R+.046);idler.rotation.z=-t*(r+.046)/(d+.046)
      }
    },labels:[tag('水平轴',main,0,0,.319,-1),tag('立轴轮',sides[1].wheel,.42,0,.264)],
     metric:'两路速比 '+round((r+.046)/(R+.046),3)}
  })

const groove=model([255,256,257,258,259],'带传动','带轮槽型对照','轮缘旋转 → 柔性传动',
 '切换截面，再转到侧面观察。平带靠较宽的面传力，圆带则坐在弧槽或两侧斜面之间。',
 '平带挡边可限制横向偏移，圆弧槽包住圆带，V 形槽从两侧支承圆带。图 259 还在槽内增加了沟纹。这里按几何截面示意，省略带的弹性变形。',
 [pick('槽型',['平带挡边','平滑轮缘','圆弧槽','V 形槽','带纹 V 槽']),range('轮缘半径',1.197,1.845,.003,1.557)],
 (g,[k,R])=>{
   const h=-2.546
   bench(g,h,6.143,3.737)
   post(g,0,0,h,-1.407,1.198)
   const wheel=group(g),r=R-.297
   const section=k===0?[[-.816,R],[-.697,R],[-.697,r],[.697,r],[.697,R],[.816,R]]:
    k===1?[[-.826,r],[.826,r]]:k===2?Array.from({length:49},(_,j)=>{
      const x=(j-24)/24*.797
      return [x,R-.41*sqrt(max(0,1-(x/.41)**2))]
    }):[[-.812,R],[-.536,R],[0,r-.216],[.536,R],[.812,R]]
   turned(wheel,iron,0,0,0,section)
   for(const i of [-1,1]){
     ring(wheel,dark,0,0,.858*i,.433,bore,.179)
     ring(wheel,brass,0,0,.839*i,r*.84,r*.796,.036,.009)
     disc(wheel,orange,.624,0,.841*i,.063,.059)
   }
   if(k===4)for(let i=0;i<38;i++){
     const a=TAU*i/38
     for(const side of [-1,1]){
       const edge=group(wheel)
       edge.rotation.z=a
       const rib=box(edge,brass,R-.242,0,.274*side,.032,.057,.647,.008)
       rib.rotation.y=.758*side
     }
   }
   const u=group(g),q=k<2?r+.041:k===2?R-.409+.241:R-.512+(k===4?.337:.294)
   if(k<2){
      sector(u,orange,0,0,0,q+.039,q-.033,0,PI,1.208,.004)
      for(const i of [-1,1])box(u,orange,i*q,-.981,0,.072,1.971,1.208,.01)
   }else{
      const s=cord(u,orange,k===2?.229:.202,196,18)
      s.setPath(t=>t<.25?[q,1.971*(4*t-1),0]:t>.75?[-q,-1.971*(4*t-3),0]:[q*cos((t-.25)*TAU),q*sin((t-.25)*TAU),0])
   }
   const marks=[-1,1].map(i=>{
      if(k<2)return box(u,dark,i*q,-1.71,.61,.071,.117,.011,.005)
      const rad=k===2?.229:.202
      const band=ring(u,dark,i*q,-1.71,0,rad+.017,rad+.005,.117,.003)
      band.rotation.x=PI/2
      return band
    })
   return {move(t){
     const f=.594*sin(t)
     wheel.rotation.z=f/q
     marks.forEach((o,i)=>o.position.y=-1.163+(i?f:-f))
   },labels:[tag('轮缘',wheel,R*.57,0,.853,-1),tag(k<2?'平带':'圆带',u,q,-.61,k<2?.618:.215)],
     metric:'有效半径 '+round(q,3)}
  },{aliases:{255:'挡边平带轮',256:'平带轮',257:'圆弧槽带轮',258:'V 形槽带轮',259:'带纹 V 槽轮'},presets:{256:[1,1.557],257:[2,1.557],258:[3,1.557],259:[4,1.557]}})

const free=model(267,'离合','偏心楔块单向轮','外环换向 → 单向输出',
 '轮缘正向转动，偏心块抵住内壁带动轴心。反向时，偏心块收回，外环空转。',
 '把相位停在半圈前后，观察楔块离内壁的间隙。每次回程中间件保持原位。这里直接给出弹簧使楔块开合的运动，没有计算摩擦自锁阈值。',
 [range('楔块数',3,6,1,4,' 块'),range('偏置量',.157,.287,.005,.237)],
 (g,[n,e])=>{
   const h=-2.249,R=1.756,r=.444,d=R-e-r-.009
   bench(g,h,4.947,3.432)
   post(g,0,0,h,-1.133,.818)
   const out=group(g),outer=ring(g,dark,0,0,0,R+.248,R,.698,.029)
   disc(outer,orange,R+.126,0,.367,.067,.041)
   const holder=pulley(g,0,0,-.63,R+.189,iron,.223,6)
   ring(holder,steel,0,0,.168,R+.213,R+.075,.207,.009)
   ring(out,steel,0,0,0,.436,bore,.626)
   const cams=Array.from({length:n},(_,i)=>{
     const fork=group(out);fork.rotation.z=i*TAU/n
     const arm=box(fork,iron,d/2+.185,0,.504,d-.127,.205,.178,.047)
     disc(fork,brass,d,0,.197,.091,.946)
     const c=group(fork,d)
     const shape=new T.Shape();shape.absarc(e,0,r-.012,0,TAU);hole(shape,0,0,.114);plate(c,orange,shape,0,0,0,.52,.012)
     return c
   })
   ring(out,iron,0,0,.429,.311,bore,.486)
   return {move(t){
     const f=mod(t)/TAU,u=PI*(1-cos(t))
     outer.rotation.z=holder.rotation.z=u
     out.rotation.z=floor(t/TAU)*TAU+(f<.5?u:TAU)
     cams.forEach(o=>o.rotation.z=f<.5?0:1.068*sin(TAU*(f-.5)))
   },labels:[tag('偏心块',cams[0],e,0,.269),tag('外圈',outer,-R-.11,0,.387,-1)]}
 })
export default [split,groove,free]

