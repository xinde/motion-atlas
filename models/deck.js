import {T,PI,TAU,V,sin,cos,asin,acos,tan,atan2,abs,mod,hypot,sqrt,min,max,clamp,mix,smooth,xy,dist,angle,crossing,face,place,round,deg,model,range,pick,group,arm,post,bench,box,ball,strut,rodY,rodX,ring,sector,turned,slotted,pin,pulley,bore,disc,path,plate,polygon,hole,tube,mesh,slotPath,bolt,tag,brass,orange,dark,bright,steel,iron,paint,glass,water,teal,red,black} from '../lib/solid.js'
import {cord,routing} from '../lib/bands.js'
import {wheel} from '../lib/runner.js'
import {ratchet,ratchetPawl} from '../lib/ratchet.js'

const steering=model(490,'船舶','绳索操舵装置','舵轮转动 → 舵柄摆动',
 '转动舵轮，卷筒一边收绳，一边放绳。两根绳经过导轮后拉动同一根舵柄，使舵轴转向。',
 '观察上下两条绳路。模型按舵柄端点的轨迹求出两条切线与包角，以绳长变化的差值反算舵轮转角。实际装置还需补偿少量松弛。',
 [range('转舵角',15,36,1,31,'°'),range('卷筒半径',.347,.59,.003,.461)],(g,[v,R])=>{
   const h=-2.595,X=-2.077,P=[2.432,0],L=2.241
   bench(g,h,7.785,4.468)
   post(g,X,0,h,-1.493,1.133)
   post(g,...P,h,-1.662,.944)
   const drum=group(g,X)
   ring(drum,iron,0,0,0,R,bore,.871)
   for(const i of [-1,1])ring(drum,brass,0,0,i*.481,R+.111,bore,.085)
   const helm=wheel(drum,1.049,8,.853,.116,orange,.185)
   for(let i=0;i<8;i++){
     const q=group(helm);q.rotation.z=TAU*i/8
     rodX(q,dark,1.163,0,0,.067,.276)
   }
   const lever=arm(g,steel,L,.436,.19,.184,{flat:true})
   pin(lever,L,0,-.908,.169)
   const lines=[-1,1].map(i=>{
     const x=-1.036,y=i*1.792
     post(g,x,y,h,i>0?-1.236:-.826,.441)
     const guide=pulley(g,x,y,0,.313,iron,.566,0)
     const cordage=cord(g,brass,.041,127)
     return Q=>{
       const circles=[[X,0,-i*(R+.053)],[x,y,-i*.365],[...Q,-i*.166]]
       const route=routing(circles,false)
       cordage.setPath(u=>[...route.point(route.L*u),i*.146])
       guide.rotation.z=-i*route.L/.365
       return route.L
     }
   })
   const home=xy(...P,-L,0)
   const neutral=lines[0](home)-lines[1](home)
   return {move(t){
     const a=v*deg*sin(t),Q=xy(...P,-L,a)
     place(lever,P,PI+a)
     drum.rotation.z=(lines[0](Q)-lines[1](Q)-neutral)/(2*R)
   },labels:[tag('舵轮',drum,-.826,.576,.897,-1),tag('舵柄',lever,L*.418,0,.151)]}
 })

const capstan=model(491,'船舶','止回绞盘','水平推杆 → 绞缆',
 '长杆带动立式绞盘收缆，底部棘爪在棘齿上逐齿越过。反向受力时，陡直的齿面能挡住棘爪。',
 '把相位停在棘爪上升和落下的位置，比较棘齿两侧。推杆越长，同样的手力能产生越大的转矩。绳索用在鼓面上的螺旋路径表示。',
 [range('手杆长度',1.811,2.825,.003,2.363),range('底轮齿数',12,24,1,18,' 齿')],(g,[L,n])=>{
   const h=-1.991
   bench(g,h,6.323,4.801)
   const G=group(g);G.rotation.x=-PI/2
   pin(G,0,0,h+.064,1.743)
   disc(G,dark,0,0,h+.166,1.423,.33)
   const wheel=ratchet(G,0,0,-1.492,1.031,n,iron,.241)
   const pawl=ratchetPawl(G,wheel,.322,orange,.04)
   box(pawl,dark,1.213,0,-.149,.178,.267,.083)
   const p=group(G)
   turned(p,iron,0,0,0,[[-1.312,.811],[-1.067,.896],[-.886,.772],[-.683,.609],[-.526,.558],[.643,.558],[.966,.692],[1.147,.901],[1.219,.917]],bore)
   ring(p,orange,0,0,1.402,.896,bore,.357)
   for(let i=0;i<4;i++){
     const q=group(p);q.rotation.z=i*PI/2
     rodX(q,brass,(L+.802)/2,0,1.413,.09,L-.802)
     rodX(q,dark,L-.133,0,1.413,.108,.312)
   }
   const cord=Array.from({length:194},(_,i)=>{
     const a=i/193
     return [.635*cos(TAU*4.5*a),.635*sin(TAU*4.5*a),-.453+a*1.006]
   })
   tube(G,brass,[[.635,-2.216,-.453],[.635,-.196,-.453],...cord,[-.635,-.167,.557],[-.635,-2.229,.557]],.067,true)
   return {move(t){wheel.rotation.z=t;p.rotation.z=t;pawl.set(0,t)},
     labels:[tag('推杆',p,L-.177,0,1.518),tag('棘爪',pawl,1.174,0,.116,-1)],metric:'每齿 '+round(360/n)+'°'}
 })

function release(t){
   const s=(1-cos(t))/2
   return [smooth(clamp(s/.284,0,1)),smooth(clamp((s-.295)/.329,0,1)),smooth(clamp((s-.648)/.258,0,1))]
}
const hook=model(492,'船舶','脱钩舌与锁杆','拉动锁杆 → 释放吊环',
 '锁杆的套口扣住横舌，吊环挂在舌上。扳动锁杆退开套口后，横舌能绕左侧的销轴转起，让吊环滑脱。',
 '观察套口、横舌和吊环的先后动作。这里把吊环的离开路径和复位过程分开显示，省略船两端的同步拉索。演示仅用来说明几何约束。',
 [range('横舌转角',37,64,1,56,'°'),range('锁杆长',1.328,1.964,.003,1.658)],(g,[v,L])=>{
   const h=-2.496,P=[-1.236,.791],Q=[.958,.791-L],len=2.348
   bench(g,h,5.714,3.934)
   post(g,...P,h,-1.071,.516)
   post(g,...Q,h,-1.492,.583)
   const tongue=group(g,...P)
   ring(tongue,iron,0,0,0,.241,bore,.477)
   rodX(tongue,orange,(len+.176)/2,0,0,.109,len-.176)
   const keeper=group(g,...Q)
   ring(keeper,iron,0,0,0,.189,bore,.443)
   box(keeper,iron,0,L/2-.049,0,.173,L-.391,.169)
   ring(keeper,brass,0,L,0,.262,.197,.161).rotation.y=PI/2
   box(keeper,dark,0,-.511,0,.194,.735,.174)
   disc(keeper,orange,0,-.861,0,.139,.459)
   const loop=group(g)
   ring(loop,steel,0,0,0,.372,.269,.094).rotation.y=PI/2
   rodY(loop,dark,0,.782,0,.065,.897)
   return {move(t){
     const [a,b,c]=release(t)
     keeper.rotation.z=-a*.847;tongue.rotation.z=b*v*deg
     const X=xy(...P,.848+1.851*c,b*v*deg)
     place(loop,[X[0]-.148*sin(b*v*deg),X[1]+.148*cos(b*v*deg)],b*v*deg)
   },labels:[tag('吊环',loop,0,.32,.099,-1),tag('锁杆',keeper,0,-.638,.129)],metric:'先退出锁杆，再翻转横舌'}
 },{detachedAt:(t)=>release(t)[2]>.79,angle:32})
export default [steering,capstan,hook]
