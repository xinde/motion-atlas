import {PI,TAU,deg,cos,sin,tan,sqrt,atan2,asin,min,max,hypot,xy,dist,crossing,place,face,angle,group,arm,slotted,pin,bench,post,disc,ring,box,rodY,rodX,sector,bolt,orange,iron,bright,brass,steel,paint,dark,bore,model,range,pick,round,tag} from '../lib/solid.js'
import {crankDisk,connecting,linkPin,slider,Xguide,Yguide,rail} from '../lib/linkage.js'
import {cord} from '../lib/bands.js'
import {gear,rack} from '../lib/gears.js'
import {load,sheave} from '../lib/hoist.js'

const swing=model(101,'连杆','悬挂槽杆','往复摆动 → 水平移动',
 '槽杆吊在固定轴上。拨销在槽里上下滑动，横杆只能沿着两侧的导套平移。',
 '销到悬点的距离不断改变，恰好补偿了圆弧和直线之间的差异。相同摆角下，把悬点抬高，横向行程就会增大。',
 [range('摆角',12,32,1,26,'°'),range('悬点高度',1.53,2.34,.01,2.11)],
 (g,[a,d])=>{
   const h=-1.732,y=-.416
   bench(g,h,7.213,3.084)
   post(g,0,y+d,h,-.885,.587)
   const arm=slotted(g,orange,d+.613,.346,.251,.198,d-.206,d+.506,.144)
   const bar=slider(g,y,h,7.911,0,-.131,2.172)
   box(bar,iron,0,0,0,.439,.399,.361)
   pin(bar,0,0,.161,.719,.131)
   return {move(t){
     const u=a*deg*sin(t)
     place(arm,[0,y+d],-PI/2+u);bar.position.x=d*tan(u)
   },labels:[tag('长槽杆',arm,.853,0,.122,-1),tag('横杆',bar,.976,0,.129,1,1)],metric:'横向行程 '+round(2*d*tan(a*deg))}
 })

const gearlever=model([131,282],'连杆','扇齿导杆机构','曲柄旋转 → 齿条往复',
 '曲柄销在摆杆槽内滑动。摆杆下端的扇形齿轮沿齿条滚动，把摆动转成水平往复。',
 '放大观察导杆靠近曲柄轴和远离曲柄轴时的摆速差异。图 282 还在上方连一根绕过滑轮的绳索，同时获得重物升降。',
 [range('曲柄半径',.384,.842,.001,.669),range('扇齿半径',.783,1.181,.001,.974),pick('附加输出',['无','吊重'])],
 (g,[r,R,extra])=>{
   const y=-.58,d=1.743,h=y-R-.689,n=26,m=2*R/n
   bench(g,h,7.269,3.182)
   const driver=crankDisk(g,[0,y+d],r,h,-.284,.86)
   post(g,0,y,h,-.446,1.27)
   const lever=group(g,0,y,0)
   const teeth=gear(lever,0,0,.908,n,m,iron,{window:0,cut:j=>j<5||j>n-5})
   teeth.rotation.z=-PI/2
   const bar=slotted(lever,steel,3.016,.347,.247,.178,d-r-.114,d+r+.131,.135)
   bar.rotation.z=PI/2
   const lower=rack(g,0,y-R,.908,28,m,brass,.435,.257)
   box(g,dark,0,h+.151,.908,6.209,.303,.631)
   box(lower,steel,0,-.34,0,5.552,.087,.482)
   let mass,wire,roll
   if(extra){
     const X=2.294,Y=2.861
     post(g,X,Y,h,-.831,1.256)
     roll=sheave(g,X,Y,1,.273,iron)
     mass=load(g,2.608,0,1,.639,.593)
     pin(bar,2.857,0,.106,.793)
     wire=cord(g,brass,.033,127)
   }
   return {move(t){
     driver.rotation.z=t
     const u=atan2(d+r*sin(t),r*cos(t))-PI/2
     lever.rotation.z=u;lower.position.x=R*u
     if(extra){
       const [x,Y]=xy(0,y,2.857,u+PI/2),l=hypot(2.294-x,2.861-Y)
       const H=l-2.191
       mass.position.y=H;roll.rotation.z=l/.273
       wire.wrap([[x+.15,Y,0],[2.294,2.861,-.273],[2.608,H+.006,0]],1)
     }
   },labels:[tag('曲柄销',driver,r,0,.942,-1),tag('扇形齿轮',lever,.422,-.744,.224,1,1)],metric:'齿条行程 '+round(2*R*asin(r/d))}
 },{aliases:{131:'扇齿导杆传动',282:'齿条吊重双输出'},presets:{282:[.69,1.058,1]}})

const angleLever=model(126,'连杆','直角杠杆','竖向牵引 → 横向拉动',
 '绕同一支点转动的两个杠杆臂互成直角。调节其中一臂的长度，比较两端的位移。',
 '手拉一侧经定滑轮改变方向，右侧牵引绳随下臂摆动。两端扫过相同角度，但长臂经过的弧长更大。',
 [range('输入臂',1.17,2.119,.001,1.719),range('输出臂',.87,1.593,.001,1.346)],
 (g,[a,b])=>{
   const h=-2.538,r=.41,Y=1.982
   bench(g,h,7.081)
   const p=group(g)
   post(g,0,0,h,-.859,.453)
   const u=arm(p,orange,a,0),v=arm(p,steel,b,.239)
   u.rotation.z=PI;v.rotation.z=-PI/2
   pin(u,a,0,.11,.732);pin(v,b,0,.109,.531)
   post(g,-a-r,Y,h,-.849,.912)
   const w=sheave(g,-a-r,Y,.61,r,iron)
   const c=cord(g,brass,.035,128),e=cord(g,brass,.035,28)
   const block=load(g,-a-2*r-.047,0,.61,.504,.466)
   const handle=group(g)
   box(handle,orange,0,0,.61,.189,.547,.163)
   return {move(t){
     const q=.476*sin(t)
     p.rotation.z=q
     const P=xy(0,0,a,q+PI),Q=xy(0,0,b,q-PI/2)
     const L=hypot(-a-r-P[0],Y-P[1])
     block.position.y=L-1.995;w.rotation.z=L/r
     c.wrap([[-a-2*r-.047,block.position.y+.008,0],[-a-r,Y,-r],[P[0],P[1]+.12,0]],.61)
     place(handle,[Q[0]+2.46,Q[1]])
     e.setPath(s=>[Q[0]+.11+s*2.253,Q[1],.61])
   },labels:[tag('输入臂',u,.782,0,.136,-1),tag('输出臂',v,.593,0,.137,1,1)],metric:'臂长比 '+round(b/a)}
 })
const bell=model([156,157,137],'连杆','曲柄肘杆传动','旋转运动 → 转向往复',
 '摆动的肘杆将曲柄运动转向。切换长槽、定长连杆和偏心叉，观察摆幅与速度的变化。',
 '长槽允许销沿杆滑动，连杆则用固定的两轴间距约束角度。图 137 的偏心轮位于叉内，演示用加大的偏心滚子表示叉口接触。末端输出杆随关节轻微摆动。',
 [range('偏置半径',.391,.763,.001,.597),pick('输入连接',['长槽','连杆','偏心叉']),range('输出臂长',1.09,1.88,.01,1.43)],(g,[r,k,b])=>{
   const h=-2.932,P=[.082,-.498],C=k===1?[-2.176,.074]:[-1.362,1.123]
   bench(g,h,7.72,3.296)
   const crank=crankDisk(g,C,r,h,-.315,.921,k===2?r+.59:r+.261)
   post(g,...P,h,-.898,.824)
   const lever=group(g,...P,0),D=dist(C,P)
   let head,rod
   if(k===1){
     head=connecting(lever,iron,1.562,.209)
     pin(head,1.562,0,-.103,.431)
     rod=connecting(g,steel,2.41,.526)
   }else{
     const s=k===2?.324:.13
     head=slotted(lever,iron,D+r+.144,.28,s+.13,.215,D-r-.081,D+r+.08,s)
     if(k===2)ring(crank,brass,r,0,.596,.313,bore,.312)
   }
   const tail=arm(lever,orange,b,.052,.184,.127,{bush:false})
   tail.rotation.z=-PI/2
   pin(tail,b,0,-.115,1.013)
   const output=connecting(g,steel,1.141,.921)
   return {move(t){
     crank.rotation.z=t
     const q=xy(...C,r,t),point=k===1?crossing(P,q,1.562,2.41,-1):q
     if(rod)face(rod,q,point)
     const a=angle(P,point)
     lever.rotation.z=a
     place(output,xy(...P,b,a-PI/2),-PI/2)
   },labels:[tag('肘杆',tail,b*.74,0,.079),tag('输入盘',crank,0,0,.096,-1)],metric:'输入偏置 '+round(r,3)}
 },{presets:{157:[.597,1,1.43],137:[.459,2,1.3]},aliases:{156:'槽式肘杆',157:'连杆式肘杆',137:'偏心叉配气杆'}})
export default [swing,gearlever,angleLever,bell]

