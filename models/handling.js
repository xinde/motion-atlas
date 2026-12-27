import {T,PI,TAU,V,sin,cos,asin,acos,tan,atan2,abs,mod,hypot,sqrt,min,max,clamp,mix,smooth,xy,dist,angle,crossing,face,place,round,deg,model,range,pick,group,arm,post,bench,box,ball,strut,rodY,rodX,ring,sector,turned,slotted,pin,pulley,bore,disc,path,plate,polygon,hole,tube,mesh,slotPath,bolt,tag,brass,orange,dark,bright,steel,iron,paint,glass,water,teal,red,black} from '../lib/solid.js'
import {connecting} from '../lib/linkage.js'
import {cord} from '../lib/bands.js'
import {bandY} from '../lib/pumps.js'
import {visual} from '../lib/flow.js'

function cycle(t){
   const u=(1-cos(t))*.5
   return [smooth(clamp(u/.356,0,1)),smooth(clamp((u-.356)/.644,0,1))]
}
const lewis=model(493,'起重','楔式吊石器','竖直提拉 → 横向胀紧',
 '中楔下宽上窄。它向上移动时，两块侧楔被推向槽壁。楔块抵住槽壁后，吊具和石块一起上升。',
 '从剖面观察，中楔和侧楔接触面的斜率相同。这里根据楔角和上提行程计算侧移，省略了实际夹持所需的摩擦、材料强度和承载条件。',
 [range('楔面斜角',6,13,1,10,'°'),range('提拉行程',.218,.5,.003,.41)],(g,[v,d])=>{
   const h=-2.263,k=tan(v*deg),r=.813
   bench(g,h,5.781,3.791)
   const stone=group(g)
   polygon(stone,iron,[[-2.145,h+.016],[2.145,h+.016],[2.145,0],[r,0],[r,-1.973],[-r,-1.973],[-r,0],[-2.145,0]],0,1.785,[],.014)
   box(stone,paint,0,-.976,-.976,2*r,1.967,.198)
   const wedge=group(g)
   const width=y=>.168+k*(.396-y)
   polygon(wedge,orange,[[-width(.396),.396],[width(.396),.396],[width(-1.356),-1.356],[-width(-1.356),-1.356]],0,1.298,[],.009)
   box(wedge,orange,0,.521,0,.316,.365,.517)
   ring(wedge,brass,0,1.102,0,.551,.349,.573)
   ring(wedge,steel,0,1.729,0,.291,.209,.126).rotation.y=PI/2
   rodY(wedge,dark,0,2.378,0,.072,.795)
   const jaws=[-1,1].map(i=>polygon(g,steel,[[r-.025,-1.269],[r-.025,-.053],[width(-.053)+.028,-.053],[width(-1.269)+.028,-1.269]].map(([x,y])=>[x*i,y]),0,1.492,[],.007))
   return {move(t){
      const [tight,lift]=cycle(t),a=(1-tight)*d,Y=lift*.888
      stone.position.y=Y;wedge.position.y=Y-a
      jaws.forEach((o,j)=>o.position.set((1-2*j)*k*a,Y,0))
   },labels:[tag('中楔',wedge,0,-.696,.667,-1),tag('侧楔',jaws[1],.676,-.253,.763)],metric:'每边胀开 '+round(k*d,3)}
 },{angle:54,detachedAt:t=>cycle(t)[1]>0})

const tongs=model(494,'起重','剪式吊石钳','提起吊环 → 两钳闭合',
 '提环拉直两根短连杆，迫使上臂靠拢。两侧弧形钳臂同时收拢，内侧的钳口抵住石块。',
 '两只钳臂共用中心转轴，前后错层。先张开再缓慢收拢，观察钳口靠近石块时上方两根连杆的夹角。提起与放下为给定的动作顺序，不计算实际夹持力。',
 [range('工件半宽',.785,1.352,.003,1.079),range('单边张角',9,23,1,17,'°')],(g,[W,v])=>{
   const h=-2.256,L=1.759
   bench(g,h,6.123,3.611)
   const block=box(g,iron,0,(h-.381)/2,0,2*W,-.381-h,1.729,.089)
   const frame=group(g)
   pin(frame,0,0,-.654,.677)
   const bail=group(frame)
   ring(bail,steel,0,.311,0,.296,.184,.311)
   pin(bail,0,0,-.79,.794)
   ring(bail,dark,0,0,0,.169,bore,.394)
   const parts=[-1,1].map(i=>{
     const z=i*.277,b=group(frame,0,0,z)
     ring(b,orange,0,0,0,.216,bore,.233)
     const A=[-i*.805,.673]
     const top=connecting(b,orange,dist([0,0],A),0)
     face(top,[0,0],A)
     const d=W+.139
     tube(b,orange,[[i*.16,0,0],[i*W*.723,-.045,0],[i*(W+.221),-.351,0],[i*(W+.317),-.916,0],[i*(W+.194),-1.244,0]],.138,true)
     disc(b,brass,i*d,-1.274,0,.132,.471)
     pin(b,...A,-.054,.534,.104)
     if(i<0){
       const p=b.children.at(-1)
       p.rotation.y=PI
     }
     const link=connecting(frame,steel,L,i*.651)
     return {i,b,link,A}
   })
   return {move(t){
     const [tight,lift]=cycle(t),a=(1-tight)*v*deg
     frame.position.y=lift*.823
     block.position.y=(h-.381)/2+frame.position.y
     for(const {i,b,link,A} of parts){
       const P=xy(0,0,hypot(...A),atan2(A[1],A[0])+i*a)
       const B=[0,P[1]+sqrt(L*L-P[0]*P[0])]
       b.rotation.z=i*a;bail.position.y=B[1];face(link,P,B)
     }
   },labels:[tag('吊环',bail,0,.487,.151,-1),tag('钳口',parts[1].b,W+.138,-1.274,.254,1,1)]}
 },{angle:67,detachedAt:t=>cycle(t)[1]>0})

const spinning=model(496,'加工','牵伸加捻机构','差速牵伸 → 加捻卷绕',
 '前排辊比后排辊转得快，纤维束在两排之间被拉细，再由旋转的锭翼加捻，卷到下方筒管上。',
 '两排辊直径相等，表面速度之比由转速比决定。橙色锭翼绕着筒管转动，纤维经过导眼后卷到筒管。这里的纤维路径示意走向，不求解张力或卷径增长。',
 [range('牵伸倍数',1.1,3.1,.1,1.8,'×'),range('锭翼相对转速',1.5,5,.25,3,'×')],(g,[k,q])=>{
   const h=-2.823,Y=1.598,R=.459,x0=-2.254,x1=.874,X=x1+R+.071
   bench(g,h,7.024,4.049)
   const rollers=[]
   for(const [j,x] of [x0,x1].entries())for(const i of [-1,1]){
      const y=Y+i*(R+.071)
      post(g,x,y,h,j===0?-1.446:-1.69,.658)
      const roller=pulley(g,x,y,0,R,i>0?iron:steel,1.08,3)
      rollers.push([roller,i*(j?k:1)])
   }
   const feed=[[-3.097,Y,0],[x0,Y,0],[x1-.339,Y,0]]
   for(let i=0;i<=12;i++)feed.push([...xy(x1,Y-R-.071,R+.071,PI/2*(1-i/12)),0])
   feed.push([X,.471,0],[X,.196,0])
   tube(g,brass,feed,.047,true)
   rodY(g,dark,X,h+.187,0,.619,.374)
   rodY(g,steel,X,-1.357,0,.085,2.309)
   const bobbin=group(g,X,-1.328)
   bandY(bobbin,brass,0,0,0,.372,.102,1.614)
   for(const s of [-1,1])bandY(bobbin,iron,0,s*.828,0,.503,.104,.102)
   const flyer=group(g,X)
   bandY(flyer,orange,0,-2.305,0,.327,.106,.169)
   for(const i of [-1,1]){
      tube(flyer,orange,[[i*.262,-2.313,0],[i*.743,-2.309,0],[i*.806,-2.153,0],[i*.813,-.117,0],[i*.693,.058,0],[i*.091,.125,0]],.075,true)
   }
   bandY(flyer,dark,0,.141,0,.173,.059,.119)
   const yarn=cord(flyer,brass,.026,90)
   return {move(t){
     rollers.forEach(([o,a])=>o.rotation.z=a*t)
     flyer.rotation.y=q*t;bobbin.rotation.y=(q-.658)*t
     const y=-1.317+.536*sin(2*t)
     const pts=[[0,.079,0],[0,-.092,.071],[.261,-.171,.151],[.661,-.229,.151],[.665,y,.09],[.397,y,.073]]
     yarn.setPath(u=>{
       const j=min(4,Math.floor(5*u))
       return pts[j].map((v,i)=>mix(v,pts[j+1][i],u*5-j))
     })
   },labels:[tag('后辊',rollers[1][0],0,0,.61,-1),tag('锭翼',flyer,.816,-1.673,0)],metric:'前后辊速比 '+round(k)+' ∶ 1'}
 })
export default [lewis,tongs,spinning]
