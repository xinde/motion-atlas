import {T,PI,TAU,deg,sin,cos,max,min,abs,sqrt,mod,clamp,round,tag,group,model,pick,range,bench,post,pin,pulley,bore,arm,ring,box,disc,rodX,rodY,strut,ball,orange,iron,dark,paint,steel,brass,bright,belt} from '../lib/solid.js'
import {ratchet,ratchetPawl} from '../lib/ratchet.js'
import {trio,bearing} from '../lib/transmission.js'
import {lateral,bevelAngle} from '../lib/bevel.js'
import {band} from '../lib/bands.js'
import {gear,meshAngle} from '../lib/gears.js'

const rectify=model(49,'离合','双棘轮整流传动','往复转动 → 单向旋转',
 '两只同轴棘轮交替接合，同一根轴的去程和回程分别通过左右两只锥齿轮传递动力。',
 '观察左右两个橙色棘爪。在一个行程中，一侧压住棘齿，另一侧在齿背上滑动。返程时两者互换职责。立轴只朝一个方向转动。',
 [range('半程齿数',2,6,1,4,' 齿'),range('棘轮齿数',10,16,1,12,' 齿')],(g,[k,n])=>{
   const h=-1.697
   bench(g,h,7.518,3.172)
   const {l,r,A,B,w,turn,upright}=trio(g,18,.104)
   pin(B,0,0,-3.448,3.443)
   rodY(g,dark,0,(h+.402)/2,0,.111,.402-h)
   const set=[A,B].map((axis,i)=>{
     bearing(g,(i?1:-1)*2.874,0,h)
     const out=i?r:l
     ring(out,dark,0,0,(w+1.59)/2,.237,bore,1.59-w,.012)
     const rat=ratchet(axis,0,0,1.714,.836,n,iron)
     const pawl=ratchetPawl(axis,rat,PI/2,orange,.034)
     const leader=arm(axis,steel,1.013,2.119,.167,.133,{bush:false,flat:true,holes:[[0,0,bore]]})
     disc(leader,brass,1.013,0,-.121,.075,.192)
     return {rat,pawl,leader}
   })
   const crank=arm(B,orange,1.09,3.292,.168,.157,{bush:false})
   pin(crank,1.09,0,-.103,.414)
   return {move(t){
      const a=mod(t),u=(1-cos(t))*k*PI/n,v=(Math.floor(t/TAU)*2+(a<PI?0:2))*k*TAU/n+(a<PI?u:-u)
      turn(-v);crank.rotation.z=u
      set.forEach(({rat,pawl,leader},i)=>{
        rat.rotation.z=v;pawl.set(i?u:-u,v)
        leader.rotation.z=pawl.rotation.z
      })
   },labels:[tag('往复摇柄',crank,.731,0,.086,1,1),tag('输出轴',upright,0,0,w+.214,-1)],metric:'每周期前进 '+round(720*k/n)+'°'}
 })

const reverser=model([53,87],'离合','双向离合器','单向输入 → 可逆旋转',
  '中间的滑套沿轴向左右移动，分别和转向相反的两只锥齿轮接合。',
  '手动模式可选择左侧、空挡和右侧。图 87 的自动模式用限位机构触发换向。这里用摆杆和拨叉展示换挡行程，省略原装置外围的限位传动链。将相位停在 0° 和 180° 可观察滑套越过中间位置。',
  [pick('拨叉位置',['接左轮','空挡','接右轮','自动往返']),range('盘半径',.276,.476,.01,.376)],
  (g,[mode,R])=>{
    const h=-1.935
    bench(g,h,7.043,3.824)
    const {l,r,turn,upright,w}=trio(g,20,.123,{stem:.553})
    for(const i of [-1,1]){
      const p=i>0?r:l
      ring(p,dark,0,0,.723,.237,.122,.514,.018)
      ring(p,steel,0,0,.474,R,.119,.114,.014)
      ring(p,belt,0,0,.413,R-.04,.158,.022,.007)
      bearing(g,i*2.326,0,h)
    }
    const slide=group(g)
    rodX(slide,bright,0,0,0,.105,5.854)
    disc(slide,orange,0,0,0,.22,.467).rotation.y=PI/2
    for(const i of [-1,1]){
      rodX(slide,brass,i*.205,0,0,R-.009,.079)
      rodX(slide,orange,i*2.812,0,0,.53,.134)
      rodX(slide,dark,i*2.812,.372,0,.072,.158)
    }
    const fork=group(g)
    ring(fork,iron,0,0,0,.282,.228,.225,.018).rotation.y=PI/2
    rodY(fork,dark,0,-.454,0,.071,.418)
    const P=[0,-1.49,.796],H=arm(g,orange,1.627,P[2],.189,.115,{holes:[[0,0,bore]],flat:true,bush:false})
    H.position.set(...P);ball(H,brass,1.628,0,0,.147)
    pin(g,0,P[1],-.287,.923)
    box(g,dark,0,h+.213,0,.465,.436,.492)
    const link=strut(g,steel,[0,0,0],[1,0,0])
    return {move(t){
      const q=mode===3?clamp(sin(t)*6,-1,1):mode-1
      turn(t)
      slide.rotation.x=mode===3?Math.acos(cos(t)):-q*t
      slide.position.x=fork.position.x=q*.149
      H.rotation.z=PI/2-q*.172
      link.join([.851*cos(H.rotation.z),P[1]+.851*sin(H.rotation.z),P[2]-.059],[fork.position.x,-.647,.075])
    },labels:[tag('输入锥轮',upright,0,0,w+.209,-1),tag('拨叉',fork,0,-.492,.083,1,1)],metric:['左轴接合','输出静止','右轴接合','自动切换'][mode]}
  },{aliases:{53:'双锥轮换向离合器',87:'自动换向离合器'},presets:{87:[3,.306]} })

const train=model([58,59],'轮系','移带式齿轮变速箱','输入换挡 → 分级变速',
 '把皮带移到不同轮上，选择与之相连的那组齿轮。选空挡时带轮空转，输出停止。',
 '每对齿轮的齿数和相同，因而两根轴能保持平行且中心距不变。输入侧不同直径的套筒可以独立转动。把视角转到侧面，观察未选中的齿轮怎样被输出轴带动。',
 [pick('结构',['三速','两速']),pick('选择挡位',['空挡','低速','高速','等速（三速箱）'],1)],
 (g,[mode,k])=>{
   const h=-3.016,d=2.087,m=2*d/36,y=-1.374
   bench(g,h,8.429,4.182)
   const gearset=mode?[12,24]:[12,24,18]
   const choice=mode&&k===3?0:k
   const a=lateral(g)
   const top=group(a,0,2.58,0)
   for(const X of [-3.582,3.582]){
     for(const Y of [y,y+d]){
       const low=Y===y?h:Y-d+.223,high=Y-.212
       box(g,paint,X,(low+high)/2,0,.335,high-low,.423)
       ring(g,iron,X,Y,0,.28,bore,.49).rotation.y=PI/2
     }
   }
   for(const Y of [y,y+d])pin(a,0,Y,-3.911,3.904)
   const drivers=gearset.map((n,i)=>{
     const z=-2.786+i*.953
     const pos=1.14+(gearset.length-1-i)*.546
     const w=gear(a,0,y+d,z,n,m,i===choice-1?orange:steel,{h:.171+.064*i})
     const v=gear(a,0,y,z,36-n,m,iron)
     const p=pulley(a,0,y+d,pos,.735,i===choice-1?orange:iron,.432,5,.171+i*.064)
     ring(a,dark,0,y+d,(z+pos)/2,.158+.064*i,.117+.064*i,pos-z+.15,.006)
     return {n,w,v,p}
   })
   const idle=pulley(a,0,y+d,.588,.729,dark,.416,0,.309,false)
   const upper=pulley(top,0,0,1.441,.494,orange,2.332,0)
   pin(top,0,0,.172,3.61)
   box(g,iron,3.521,1.648,0,.312,1.509,.314)
   ring(a,dark,0,2.58,3.521,.217,bore,.322)
   band(a,[[0,y+d,.736],[0,2.58,.494]],.588+.546*(choice?gearset.length+1-choice:0),.281)
   const ratio=choice?gearset[choice-1]/(36-gearset[choice-1]):0
   return {move(t){
     upper.rotation.z=t*.736/.494;idle.rotation.z=choice?0:t
     for(const {n,w,v,p} of drivers){
       w.rotation.z=p.rotation.z=t*ratio*(36-n)/n
       v.rotation.z=meshAngle(w.rotation.z,n,36-n,-PI/2)
     }
   },labels:[tag('主动带轮',upper,0,0,1.19),tag('输出齿轮',drivers[0].v,0,0,.249,-1,1)],metric:choice?'齿轮级速比 '+round(ratio,3):'空挡'}
 },{aliases:{58:'三速齿轮箱',59:'两速齿轮箱'},presets:{59:[1,2]},keywords:'车床 主轴变速'})

const differential=model([61,62],'轮系','差动带轮变速','叠加转速 → 差动输出',
 '一条带驱动行星架，另一条带可调节侧锥轮的转速。观察右半轴在加速和减速之间切换。',
 '行星架转速等于两侧转速的平均值。把输入架的转速设为 1，输出就等于 2 减去左半轴的速度。图 61 采用制动带固定左端，图 62 另设一条输入带。模型展示差动档，省略空挡和直连套筒。',
 [range('左轴相对转速',-.83,.83,.01,0,'×'),range('带轮半径',.39,.65,.01,.52)],(g,[v,r])=>{
   const h=-1.919,Y=2.723
   bench(g,h,7.674,4.176)
   const {l,r:right,fork,w,upright}=trio(g,16,.106,{carrier:true})
   const axis=lateral(g)
   for(const x of [-3.18,3.18]){
     bearing(g,x,0,h)
     box(g,iron,x,Y/2+.172,0,.268,Y-.198,.245)
   }
   pin(axis,0,0,-3.576,3.592)
   pin(axis,0,Y,-3.536,3.551)
   const drum=pulley(axis,0,0,-2.421,r,v?iron:dark,.483)
   const input=pulley(axis,0,0,2.192,r,orange,.457)
   const cover=group(fork)
   // Two offset straps connect the pulley to the carrier without touching
   // the half-shafts. Their swept cylinder clears the bevel gears.
   for(const s of [-1,1]){
     rodX(cover,steel,.927,0,s*1.418,.06,1.854)
     box(cover,dark,0,0,s*.774,.09,.122,1.294)
     box(cover,orange,1.842,0,s*.834,.142,.128,1.193)
   }
   ring(cover,iron,1.918,0,0,.302,.126,.274,.009).rotation.y=PI/2
   const out=pulley(axis,0,0,2.683,.517,brass,.325,4)
   const hi=pulley(axis,0,Y,2.192,r,orange,.436)
   band(axis,[[0,0,r],[0,Y,r]],2.192,.274)
   ring(axis,iron,0,0,-1.624,.211,.118,.999,.01)
   if(v){
     const R=.313+abs(v)*.289
     var lo=pulley(axis,0,Y,-2.421,R,steel,.423,5)
     band(axis,[[0,0,r],[0,Y,v<0?-R:R]],-2.421,.161,.054,v<0?(i,u)=>(i?1:-1)*.18*sin(PI*u)**2:null)
   }else{
     ring(axis,belt,0,0,-2.421,r+.067,r+.005,.22,.008)
     box(g,dark,-2.421,-.963,0,.18,1.816,.238)
   }
   return {move(t){
     const q=2-v
     fork.rotation.x=input.rotation.z=hi.rotation.z=t
     l.rotation.z=bevelAngle(0,16,16,-1)-t*v;right.rotation.z=bevelAngle(0,16,16)+q*t;upright.rotation.z=t*(v-1)
     drum.rotation.z=t*v;out.rotation.z=t*q
     if(lo)lo.rotation.z=t*abs(v)*r/(.313+abs(v)*.289)
   },labels:[tag('左侧轮',drum,0,0,.275,-1),tag('输出轮',out,0,0,.294)],metric:'右轴转速 '+round(2-v)+'×'}
 },{aliases:{61:'制动带差速传动',62:'双带差动传动'},presets:{62:[.54,.52]}})
export default [rectify,reverser,train,differential]

