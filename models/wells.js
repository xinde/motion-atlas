import {T,PI,TAU,V,sin,cos,asin,acos,tan,atan2,abs,mod,hypot,sqrt,min,max,clamp,mix,smooth,xy,dist,angle,crossing,face,place,round,deg,model,range,pick,group,arm,post,bench,box,ball,strut,rodY,rodX,ring,sector,turned,slotted,pin,pulley,bore,disc,path,plate,polygon,hole,tube,mesh,slotPath,bolt,tag,brass,orange,dark,bright,steel,iron,paint,glass,water,teal,red,black} from '../lib/solid.js'
import {pool,visual,flow} from '../lib/flow.js'
import {cord} from '../lib/bands.js'
import {gear} from '../lib/gears.js'
import {lateral} from '../lib/bevel.js'
import {screw} from '../lib/helix.js'

function pail(g,x,r,z=0){
  const b=group(g,x,0,z)
  for(const i of [-1,1])strut(b,steel,[0,-.036,i*.058],[0,-.298,i*r],.027)
  box(b,brass,0,-.043,0,.133,.083,.186)
  ring(b,orange,0,-.586,0,r,r-.04,.619,.006).rotation.x=-PI/2
  for(const y of [-.323,-.832])ring(b,steel,0,y,0,r+.026,r-.019,.079).rotation.x=-PI/2
  rodY(b,dark,0,-.879,0,r,.079)
  const cargo=visual(rodY(b,water,0,-.572,0,r-.042,.481))
  return {b,cargo}
}
const shadoof=model(457,'起重','桔槔汲水','长杆俯仰 → 平衡提水',
 '支点两侧一长一短。水桶在长臂末端升降，短臂配重反向运动，为提升盛水的桶提供帮助。',
 '把杆停在水平位置，比较同一摆角下桶与配重走过的距离。忽略杆重时，平衡所需的配重与短臂长度成反比。',
 [range('长臂长度',2.572,3.754,.003,3.34),range('短臂长度',.862,1.702,.003,1.426)],(g,[L,l])=>{
   const x=1.136,y=1.268,h=-3.111
   bench(g,h,7.589,3.302)
   pool(g,x-L+.238,h+1.034,0,2.061,2.036,.939)
   post(g,x,y,h,-.572,.236)
   const lever=arm(g,iron,L+l,0,.211,.211,{holes:[[0,0,bore],[L,0,bore]],flat:true})
   pin(lever,0,0,-.137,.407)
   box(lever,dark,L+l,0,0,.704,.715,.668)
   box(lever,brass,L+l,0,0,.127,.734,.688)
   const {b}=pail(g,0,.404,.281),line=strut(g,brass,[0,1,0],[0,0,0],.036)
   return {move(t){
     const a=sin(t)*.472,P=xy(x,y,-L,a)
     place(lever,P,a)
     b.position.set(P[0],P[1]-1.645,.281)
     line.join([P[0],P[1]-.105,.281],[P[0],b.position.y,.281])
   },labels:[tag('配重',lever,L+l,0,.336),tag('长臂',lever,L*.369,0,.126,-1)],metric:'力臂比 '+round(L/l)+' ∶ 1'}
 },{keywords:'井水 杠杆 桔槔 吊桶'})

const well=model(458,'起重','双桶井架','绳轮换向 → 双桶交替',
 '两只吊桶各占长绳一端。提起满桶时空桶下沉，交换载荷后反向牵引。',
 '看上方滑轮两侧的直绳。两侧垂直长度一增一减，相加保持不变。调节轮径会改变带动同样升降距离所需的转角。',
 [range('轮半径',.719,1.187,.003,.887),range('提水高度',1.473,2.481,.003,2.208)],(g,[r,H])=>{
   const h=-2.887,Y=1.461
   bench(g,h,5.39,3.513)
   pool(g,0,h+.967,0,4.927,2.546,.871)
   post(g,0,Y,h,-.891,.468)
   const wheel=pulley(g,0,Y,0,r-.055,iron,.547)
   const cable=cord(g,dark,.04,128)
   const pair=[pail(g,-r,.408),pail(g,r,.408)]
   return {move(t){
     wheel.rotation.z=H*.5*sin(t)/r
     for(const [j,{b,cargo}] of pair.entries()){
        const i=j*2-1
        b.position.y=h+1.176+H*(1+i*sin(t))/2
        cargo.visible=i*cos(t)>0
     }
     cable.wrap([[-r,pair[0].b.position.y,0],[0,Y,-r+.049],[r,pair[1].b.position.y,0]],0)
   },labels:[tag('绳轮',wheel,0,0,.558),tag('水桶',pair[0].b,0,-.441,.422,-1)]}
 })

const wind=model(459,'起重','风动往复井架','单向转动 → 自动往返',
 '竖直蜗杆轮流与左右蜗轮啮合。绳轮随之换向，一端提水时另一端把空桶送入井底。',
 '把速度调慢，看蜗杆怎样横移到另一边。每个半程选用整数圈输入，切换时先脱开再接入。原图中由吊桶触发的拨杆动作简化为轴架的横移。',
 [range('蜗杆半程转数',8,14,1,11,' 圈'),pick('蜗轮齿数',['16 齿','18 齿','20 齿'],1)],(g,[K,k])=>{
   const n=16+k*2,R=.733,r=.328,m=2*R/n,d=.324,D=R+r+.203,Y=1.337,z=-.611,rp=.616,H=TAU*K*rp/n,h=Y-H-3.093
   bench(g,h,6.335,4.042)
   pool(g,0,h+.974,0,5.892,3.356,.881)
   const G=group(g,0,Y,.289)
   G.rotation.z=PI/2
   const shift=lateral(G)
   const worm=screw(shift,orange,0,0,0,r-1.149*m,r+.742*m,m*PI,2.016,{phase:-PI/2,width:.26,top:.074})
   disc(worm,steel,0,0,.977,.123,3.474)
   for(let i=0;i<6;i++){
     const a=group(worm,0,0,2.526)
     a.rotation.z=i*TAU/6
     box(a,brass,.736,0,0,1.349,.079,.519).rotation.x=.612
   }
   ring(shift,iron,0,0,1.415,.278,.144,.326)
   box(g,iron,0,Y+1.408,-.231,3.247,.182,.407)
   for(const i of [-1,1])box(g,paint,i*D,(h+Y+1.441)/2,-.207,.198,Y+1.441-h,.167)
   const pair=[-1,1].map(i=>{
     const q=gear(G,0,-i*D,0,n,m,steel,{d,add:.704,helix:d*m/(2*r*R),width:.19})
     if(i<0)q.rotation.x=PI
     post(g,i*D,Y,h,-1.383,.628)
     const w=pulley(g,i*D,Y,z,rp-.047,dark,.412,5)
     const {b,cargo}=pail(g,i*(D+rp),.346,z)
     return {q,w,b,i,cargo}
   })
   const line=cord(g,brass,.032,193)
   return {move(t){
     const a=mod(t)/PI,left=a>=1,u=mod(a,1)
     const f=smooth(clamp((u-.103)/.794,0,1)),v=left?1-f:f
     const s=left?-1:1
     const b=smooth(clamp((u+.1)/.2,0,1))+smooth(clamp((u-.9)/.2,0,1))
     shift.position.y=-s*.203*(2-2*abs(b-1)-1)
     worm.rotation.z=f*TAU*K
     for(const {i,q,w,b,cargo} of pair){
       w.rotation.z=v*TAU*K/n
       q.rotation.z=PI/2+(i>0?PI/n:0)+i*w.rotation.z
       b.position.y=h+1.234+H*(.5+(v-.5)*i)
       cargo.visible=s===i
     }
     line.wrap([[-D-rp,pair[0].b.position.y,0],[-D,Y,-rp+.041],[D,Y,-rp+.041],[D+rp,pair[1].b.position.y,0]],z)
   },labels:[tag('蜗杆',shift,0,0,.548,-1),tag('吊桶',pair[1].b,0,-.552,.341)],metric:'每半程提升 '+round(H)}
 })
export default [shadoof,well,wind]
