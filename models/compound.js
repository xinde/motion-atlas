import {T,PI,TAU,sin,cos,sqrt,atan2,asin,acos,clamp,hypot,smooth,mod,abs,xy,dist,angle,face,crossing,place,bench,post,group,model,range,pick,round,arm,pin,bore,ring,box,bolt,pulley,disc,rodY,rodX,ball,guide,tag,steel,orange,bright,iron,brass,dark,paint,rope,turned} from '../lib/solid.js'
import {crankDisk,connecting} from '../lib/linkage.js'
import {lateral} from '../lib/bevel.js'
import {bearing} from '../lib/transmission.js'
import {screw,nut} from '../lib/helix.js'
import {gear,meshAngle} from '../lib/gears.js'
import {load,sheave} from '../lib/hoist.js'
import {routing,cord} from '../lib/bands.js'

const differential=model(260,'螺旋','转动螺母差动进给','两路转速 → 轴向微移',
 '同一根轴上的两只小轮分别驱动螺杆和螺母。它们的转速不同，螺杆才会沿轴移动。',
 '调节右侧齿数使左右传动比相同，观察螺杆的轴向移动消失。增大或减小右轮齿数，螺杆的进给方向随之改变。一个演示周期包含正向与反向各四圈输入。',
 [range('右侧主动齿数',11,19,1,16,' 齿'),range('螺距',.22,.373,.003,.31)],
 (g,[n,p])=>{
    const m=.101,d=m*40/2,y=-.951,h=-2.711,q=14/26,s=n/(40-n)
    bench(g,h,8.694,4.023)
    const ax=lateral(g)
    for(const x of [-3.786,3.724]){
      bearing(g,x,y,h);bearing(g,x,y+d,y+.253)
    }
    pin(ax,0,y+d,-4.118,4.077)
    const A=gear(ax,0,y+d,-1.448,14,m,orange,{d:1.187,window:0})
    const B=gear(ax,0,y+d,1.242,n,m,orange)
    const D=gear(ax,0,y,-1.448,26,m,iron,{h:.149})
    const E=gear(ax,0,y,1.242,40-n,m,steel,{h:.397,window:0})
    const C=screw(ax,brass,0,y,1.242,.187,.28,p,2.851,{root:iron})
    const nutBody=nut(ax,steel,0,y,1.242,.187,.28,p,.829,{sides:48,outer:.395})
    disc(D,bright,0,0,-.881,.108,4.229)
    disc(C,bright,0,0,2.327,.107,1.804)
    disc(C,orange,0,0,3.258,.147,.108)
    return {move(t){
       const f=2*sin(t)
       A.rotation.z=B.rotation.z=TAU*f
       D.rotation.z=meshAngle(A.rotation.z,14,26,-PI/2);E.rotation.z=meshAngle(B.rotation.z,n,40-n,-PI/2)
       C.rotation.z=-TAU*q*f;nutBody.rotation.z=-TAU*s*f
       D.position.z=-1.448+p*(s-q)*f;C.position.z=1.242+p*(s-q)*f
    },labels:[tag('螺杆',C,0,.258,.79,1,1),tag('宽齿小轮',A,0,.63,.211,-1)],
      metric:'每圈进给 '+round((s-q)*p,4)}
 })

const hoist=model(261,'滑轮','边摇边收绳机构','往复提拉 → 逐次上升',
 '卷筒一面收绳，一面通过曲柄让上方滑轮起落。重物每次落下的距离比提升距离短。',
 '把卷筒半径调到零，收绳效果消失，只剩双倍的滑轮往复位移。恢复卷筒后，追踪前后两个低点的高度差。模型连续卷绕两圈后倒序放绳。',
 [range('卷筒有效半径',0,.16,.005,.115),range('曲柄半径',.279,.636,.003,.444)],
 (g,[r,a])=>{
    const A=[.363,-.644],B=[2.516,1.836],l=2.411,L=2.364,h=-4.492
    bench(g,h,7.075,3.98)
    const crank=crankDisk(g,A,a,h,-.561,.564,a+.317)
    post(g,...B,h,-1.099,.776)
    const lever=arm(g,steel,4.088,.607,.184,.138,{holes:[[0,0,bore],[l,0,bore],[4.088,0,bore]],bush:false,flat:true})
    const rod=connecting(g,iron,L,-.186)
    pin(lever,l,0,-.902,.12)
    pin(lever,4.088,0,-.124,1.173)
    box(g,dark,A[0],(h+A[1])/2,1.793,.201,A[1]-h,.157)
    disc(g,iron,...A,1.688,.088,.048)
    const drum=disc(g,brass,...A,1.424,.217,.478)
    disc(drum,orange,.15,0,.246,.049,.031)
    const wheel=sheave(g,0,0,1.399,.41,iron)
    const cable=cord(g,rope,.034,142)
    const mass=load(g,0,0,1.388,.725,.573)
    function state(t){
      const P=xy(...A,a,t),Q=crossing(B,P,l,L,-1)
      const U=xy(...B,4.088,atan2(Q[1]-B[1],Q[0]-B[0]))
      const points=[[A[0]-.19,A[1]+.166,0],[...U,.453],[U[0]-.453,-1.307,0]]
      return {P,Q,U,points,L:routing(points,false).L}
    }
    const s0=state(0)
    return {move(t){
       const u=TAU*(1-cos(t)),s=state(u)
       crank.rotation.z=u;drum.rotation.z=u*r/.217
       face(lever,B,s.Q);face(rod,s.P,s.Q)
       place(wheel,s.U,(s.L-s0.L+u*r)/.453)
       const H=-1.307+s.L-s0.L+(u-TAU)*r
       const pts=s.points
       pts[2][1]=H+.008
       pts[1][2]=.41
       cable.wrap(pts,1.399)
       place(mass,[s.U[0]-.453,H])
    },labels:[tag('收绳盘',drum,0,0,.291),tag('活动滑轮',wheel,0,0,.367,-1)],metric:'每圈净提升 '+round(r*TAU,3)}
 })

const eccentric=model([262,263,265],'摩擦','锥面随动变速','锥轮转动 → 滚轮变速',
 '锥面各处的半径不同。移动滚轮或使锥面随丝杠前进，都能改变接触位置。',
 '图 262 和 263 分别是同一偏心锥轮的端视和侧视。图 265 改为移动滚轮，用弯曲的母线分配速度。模型以锥面和小滚子的几何位置演示，转速取有效接触半径的近似值。',
 [pick('移动件',['偏心锥轮','摩擦滚子']),range('偏心量',.071,.278,.003,.173),range('半径斜率',.14,.26,.01,.21)],
 (g,[k,e,s])=>{
    const h=-2.163,R=1.094,r=.372
    bench(g,h,9.613,3.717)
    for(const x of [-4.563,3.427])bearing(g,x,0,h)
    const axis=lateral(g)
    const shaft=group(axis)
    const cone=group(shaft,0,k?0:e,0)
    const rad=x=>R-s*x+(k?.035*x*x:0)
    turned(cone,iron,0,0,0,Array.from({length:81},(_,j)=>[(j-40)*.05,rad((j-40)*.05)]),.117)
    for(const i of [-1,1]){
       disc(shaft,steel,0,0,2.061*i,.429,.108)
       disc(shaft,brass,.283,0,2.124*i,.062,.037)
    }
    disc(shaft,bright,0,0,-.614,.106,9.873)
    if(!k)screw(shaft,brass,0,0,-2.763,.146,.212,.329,1.431)
    const follower=group(axis)
    const wheel=ball(follower,orange,0,0,0,r)
    disc(follower,dark,0,0,-.477,.109,.204)
    disc(wheel,steel,.144,0,.326,.053,.052)
    box(g,paint,2.832,.321,-1.167,.314,4.974,.338)
    rodX(g,bright,.613,2.721,-.946,.091,5.514)
    const block=group(g)
    ring(block,dark,0,2.721,-.946,.221,.11,.451).rotation.y=PI/2
    box(block,dark,0,2.715,-.361,.388,.335,.811)
    const stem=rodY(block,brass,0,2.231,-.587,.079,1)
    box(follower,iron,.565,0,0,.234,.193,.922)
    return {move(t){
      const u=sin(t),x=k?1.652*u:.591*u
      shaft.rotation.z=k?t*3.44:TAU*x/.329;shaft.position.z=k?0:-x
      const slope=s-(k?.07*x:0),v=k?0:shaft.rotation.z
      const h=rad(x)+(r+.012)*sqrt(1+slope*slope)
      const H=(k?0:e*cos(v))+sqrt(h*h-(k?0:e*sin(v))**2)
      follower.position.set(0,H,k?x:0);block.position.x=k?x:0
      wheel.rotation.z=-shaft.rotation.z*R/r
      stem.scale.z=2.538-H-.104;stem.position.y=(2.538+H+.104)/2
    },labels:[tag('摩擦滚子',follower,0,.441,0),tag('锥轮',cone,0,-R,-1.113,-1,1)]}
 },{views:{262:'右侧',263:'正面'},aliases:{262:'偏心锥轮端视',263:'偏心锥轮侧视',265:'移动式摩擦滚轮'},presets:{265:[1,.173,.21]}})

const rest=model(268,'连杆','滚轮支点摆杆','曲柄转动 → 起伏与滑移',
 '长杆一端跟着曲柄销转，另一端搭在固定滚轮上，沿支点同时滑动和摆动。',
 '滚轮与直杆保持相切，不把接触点当作固定铰链。曲柄转过一周时，滚轮的转角取决于杆沿切线滑过的距离。',
 [range('曲柄长度',.471,.993,.003,.792),range('托轮半径',.269,.674,.005,.484)],(g,[r,R])=>{
   const h=-1.819,A=[1.787,0],B=[-1.924,-.232],L=5.223
   bench(g,h,8.956,3.376,-.342)
   const wheel=crankDisk(g,A,r,h,-.572,1.39)
   post(g,...B,h,-.872,.821)
   const roll=pulley(g,...B,.49,R,brass,.39,4)
   const stick=connecting(g,steel,L,.528,.171)
   return {move(t){
     wheel.rotation.z=t
     const P=xy(...A,r,t),u=angle(P,B)-Math.asin((R+.178)/dist(P,B))
     place(stick,P,u);roll.rotation.z=dist(P,B)/R
   },labels:[tag('曲柄',wheel,r,0,.651),tag('滚动支点',roll,0,0,.44,-1)]}
 })
export default [differential,hoist,eccentric,rest]

