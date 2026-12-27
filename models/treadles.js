import {T,hole,plate,PI,TAU,sin,cos,atan2,asin,acos,hypot,sqrt,tan,min,max,abs,deg,mod,xy,dist,angle,crossing,face,place,group,arm,slotted,bench,post,pin,bore,ring,disc,rodY,box,bolt,pulley,guide,coil,orange,steel,brass,iron,dark,bright,paint,tag,model,pick,range,round} from '../lib/solid.js'
import {crankDisk,connecting,slider} from '../lib/linkage.js'
import {cord,routing} from '../lib/bands.js'
import {sheave} from '../lib/hoist.js'

const treadle=model([158,401,416],'连杆','踏板曲柄机构','踏板摆动 ⇄ 飞轮回转',
 '踏板绕右端摆动，连杆把它与上方轮盘的偏心销连起来。慢放观察连杆接近死点的位置。',
 '普通形式使用固定的曲柄销。图 401 加一只带弹簧的短滑座，使销在接近死点时相对轮盘横移。图 416 的弹簧从侧面辅助通过死点。本例按规定的短行程示意弹簧的让位作用。',
 [range('曲柄半径',.485,.951,.001,.762),range('连杆长度',2.406,2.884,.002,2.642),pick('销座',['固定销','弹簧滑座','助力弹簧'])],
 (g,[r,L,k])=>{
    const A=[-.917,.914],B=[2.269,-1.293],D=3.293,h=-3.972
    bench(g,h,7.292,3.74)
    post(g,...A,h,-1.061,.152);post(g,...B,h,-.77,1.237)
    const wheel=pulley(g,...A,-.335,1.416,iron,.413,k?0:6)
    const link=connecting(g,steel,L,.714,.182)
    const pedal=arm(g,orange,D+.994,1.067,.201,.153,{holes:[[0,0,bore],[D,0,bore]],bush:false,flat:true})
    box(pedal,dark,D+.797,0,0,.679,.236,.651)
    pin(pedal,D,0,-.51,.105)
    const head=group(wheel,r,0,.536)
    pin(head,0,0,k===1?.129:-.378,.658)
    let spring,assist
    if(k===2){
      box(g,dark,-2.999,-.942,1.478,.246,6.047,.219)
      disc(g,steel,-2.855,.734,1.48,.085,.233)
      assist=coil(g,brass,[-2.999,.72,1.49],[-.831,.72,1.49],.113,.013,12)
      disc(head,bright,0,0,.921,.06,.578)
    }
    if(k===1){
      box(head,orange,0,0,0,.273,.331,.308)
      for(const i of [-1,1]){
        box(wheel,steel,r+i*.229,0,.536,.152,1.528,.322)
        box(wheel,iron,r,i*.685,.426,.564,.227,.447)
      }
      spring=coil(wheel,brass,[r,-.542,.536],[r,-.183,.536],.081,.027,6)
    }
    return {move(t){
      const e=k===1?.229*Math.exp(-14*cos(t)**2):0
      wheel.rotation.z=t;head.position.y=e
      if(k===1)spring.join([r,-.541,.536],[r,e-.189,.536])
      const p=xy(...xy(...A,r,t),e,t+PI/2),q=crossing(p,B,L,D,-1)
      face(link,p,q);face(pedal,B,q)
      if(assist)assist.join([-2.749,.72,1.481],[p[0]-.156,p[1],1.481])
    },labels:[tag('曲柄销',head,0,0,.739,-1),tag('踏板',pedal,D+.371,0,.178,1,1)],metric:'连杆与踏臂共用端销'}
 },{aliases:{158:'踏板曲柄',401:'弹簧移销踏板',416:'助力弹簧踏板'},presets:{401:[.762,2.642,1],416:[.762,2.642,2]}})

const pulleyPedal=model([159,160],'带传动','绳索踏板','踏板摆动 → 绳轮转动',
 '踩动踏板，绳索经过上方导轮牵动另一侧的曲柄。也可用弹性回位方式让绳轮来回转动。',
 '图 159 用定滑轮改变拉力方向。图 160 用上方的弹性件保持张力，绳子绕轴并随踏板收放。拖动相位比较两种结构的回程。',
 [pick('连接方式',['曲柄牵绳','弹性回位']),range('输入幅度',.293,.647,.003,.491)],
 (g,[k,a])=>{
   const h=-3.092,P=[2.39,-1.692],A=[-1.819,.147],D=2.759,x=-.997,y=1.912,r=.579
   bench(g,h,7.053,3.496)
   post(g,...P,h,-1.196,.816)
   const pedal=arm(g,orange,D+1.087,.463,.174,.148,{holes:[[0,0,bore],[D,0,bore]],bush:false,flat:true})
   box(pedal,dark,D+.854,0,0,.537,.201,.76)
   pin(pedal,D,0,-.117,.571)
   const ribbon=cord(g,brass,.035,196)
   let crank,roll,spring
   if(!k){
     crank=crankDisk(g,A,a,h,-.512,1.554,1.066,iron)
     post(g,x,y,h,-1.272,1.238)
     roll=sheave(g,x,y,.84,r)
   }else{
     post(g,x,0,h,-.919,1.234)
     roll=pulley(g,x,0,.813,r,steel,.598,5)
     box(g,paint,-2.161,-.138,.13,.246,5.196,.343)
     box(g,iron,-1.254,2.329,.44,2.064,.238,1.021)
     spring=coil(g,brass,[-.38,1.003,.944],[-.38,2.167,.944],.115,.016)
   }
   function path(A0,u){
     const Q=xy(...P,D,u)
     return [[...A0,0],[x,y,-r-.044],[...Q,0]]
   }
   const target=routing(path(A,PI),false).L
   return {move(t){
     if(!k){
       crank.rotation.z=t
       const pt=xy(...A,a,t)
       let l=PI-.52,b=PI+.52
       for(let i=0;i<19;i++){
         const u=(l+b)/2
         if(routing(path(pt,u),false).L>target)b=u;else l=u
       }
       const points=path(pt,l)
       const P0=xy(...pt,.126,angle(pt,[x-r,y])),Q0=xy(...points[2].slice(0,2),.122,PI/2)
       ribbon.wrap([[...P0,0],[x,y,-r],[...Q0,0]],.84)
       place(pedal,P,l);roll.rotation.z=-D*(l-PI)/r
     }else{
       const u=asin(a*sin(t)/D),q=xy(...P,D,PI+u),R=r+.046
       place(pedal,P,PI+u)
       const Y=1.166-a*sin(t)
       roll.rotation.z=-a*sin(t)/R
       ribbon.setPath(f=>f<.25?[q[0]+(x+R-q[0])*4*f,(q[1]+.119)*(1-4*f),.693]:f>.75?[x+R,(f-.75)*4*Y,.941]:[x+R*cos((f-.25)*TAU*2),R*sin((f-.25)*TAU*2),.693+(f-.25)*.496])
       spring.join([x+R,Y+.044,.946],[x+R,2.187,.946])
     }
   },labels:[tag('绳轮',roll,0,0,.397,-1),tag('踏板',pedal,D+.627,0,.26,1,1)]}
 },{presets:{160:[1,.491]},aliases:{159:'牵绳式踏板',160:'弹性回位踏板'}})

const eccentric=model(374,'带传动','偏心带轮踏板','踏板起落 ⇄ 偏心轮旋转',
 '皮带绕过踏板上的小轮和上方偏心轮。偏心轮转动时，皮带迫使踏板随轮心起伏。',
 '带长恒定时，两只轮的中心距保持不变。手动改变偏心距，比较踏板靠近支点处和远端的运动。这里用轮心间距约束踏板，而非单独指定摆角。',
 [range('偏心距',.174,.526,.002,.376),range('下轮半径',.326,.56,.003,.446)],(g,[e,r])=>{
   const A=[-1.238,1.161],B=[2.036,-1.369],R=1.137,h=-3.227
   bench(g,h,7.113,3.339)
   post(g,...B,h,-1.083,.188)
   post(g,...A,h,-.863,.51)
   const upper=group(g,...A,0),carrier=group(g)
   const wheel=group(upper,e,0,0),shape=new T.Shape()
   shape.absarc(0,0,R-.016,0,TAU)
   hole(shape,-e,0,bore+.016)
   plate(wheel,orange,shape,0,0,0,.481,.016)
   ring(wheel,iron,0,0,.264,R-.052,R-.11,.048,.008)
   disc(wheel,brass,.734,0,.246,.064,.031)
   const pedal=arm(g,steel,4.04,.016,.195,.174,{holes:[[0,0,bore],[3.121,0,bore]],bush:false,flat:true})
   box(pedal,dark,3.968,0,0,.589,.203,.64)
   pin(pedal,3.121,0,-.113,.764)
   const roll=sheave(carrier,0,0,.482,r,iron)
   const band=cord(g,dark,.046,264,10,true)
   return {move(t){
     const p=xy(...A,e,t),q=crossing(p,B,2.624,3.121,-1)
     upper.rotation.z=t;face(pedal,B,q);place(carrier,q)
     const theta=angle(p,q)
     roll.rotation.z=t*R/r+(1-R/r)*theta
     const track=routing([[...p,R+.056],[...q,r+.056]])
     band.setPath(u=>{const [x,y]=track.point(track.L*u);return [x,y,.488*min(1,max(0,(p[1]-y-.681)/(p[1]-q[1]-1.107)))]})
   },labels:[tag('偏心轮',wheel,.482,0,.251,-1),tag('踏板轮',roll,0,0,.136,1,1)]}
 })
export default [treadle,pulleyPedal,eccentric]

