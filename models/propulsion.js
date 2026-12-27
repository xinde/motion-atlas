import {T,PI,TAU,V,sin,cos,asin,acos,tan,atan2,abs,mod,hypot,sqrt,min,max,clamp,mix,smooth,xy,dist,angle,crossing,face,place,round,deg,model,range,pick,group,arm,post,bench,box,ball,strut,rodY,rodX,ring,sector,turned,slotted,pin,pulley,bore,disc,path,plate,polygon,hole,tube,mesh,slotPath,bolt,tag,brass,orange,dark,bright,steel,iron,paint,glass,water,teal,red,black} from '../lib/solid.js'
import {flow,pool,vapor} from '../lib/flow.js'
import {sweep,screw} from '../lib/helix.js'
import {lateral} from '../lib/bevel.js'
import {connecting} from '../lib/linkage.js'
import {wheel} from '../lib/runner.js'

const helical=model(484,'风轮','螺旋翼转鼓','轴向来流 → 旋转',
 '在圆筒外绕上一圈连续的螺旋翼，沿轴向流动的空气或水便能给转鼓施加切向力。',
 '从侧面看，螺旋翼向前推进的快慢由螺距决定。切换旋向，同一方向的来流会推动转鼓朝相反方向旋转。流点仅表示来流方向。',
 [range('螺旋圈数',1,3,.25,1.25,' 圈'),range('翼尖半径',.897,1.704,.003,1.437),pick('旋向',['右旋','左旋'])],(g,[n,R,k])=>{
   const h=-2.146,s=k?-1:1
   bench(g,h,6.811,3.677)
   const A=lateral(g)
   pin(A,0,0,-3.028,3.028)
   for(const i of [-1,1]){
     ring(A,steel,0,0,i*2.633,.316,.122,.413)
     box(g,iron,i*2.633,(h-.185)/2,0,.403,-h-.185,.511)
   }
   const p=screw(A,orange,0,0,0,.517,R,4.358/n,4.468,{h:bore,hand:s,width:.017,top:.008})
   const streams=Array.from({length:4},(_,i)=>flow(A,u=>[...xy(0,0,R+.151,TAU*i/4+PI/4),-2.766+5.532*u],{m:vapor,count:9}))
   return {move(t){p.rotation.z=-s*t;streams.forEach(f=>f(t))},
     labels:[tag('转鼓',p,.17,.419,-2.224,-1),tag('螺旋翼',p,R-.116,0,0)],metric:'螺距 '+round(4.358/n)}
 })

const mill=model(485,'风轮','水平轴风车','迎风 → 横轴转动',
 '风沿轮轴吹来，带有安装角的翼面受到切向推力。所有叶片的安装方向相同，力矩汇集到同一根轴上。',
 '旋转到侧视角能看到翼面并不与轮面重合。改变安装角后比较风轮的正面投影。塔架与尾舵保持静止，模型只展示风轮与主轴之间的关系。',
 [range('风翼数量',3,7,1,4,' 片'),range('安装角',9,43,1,27,'°')],(g,[n,a])=>{
   const h=-2.976
   bench(g,h,5.891,4.547)
   post(g,0,0,h,-.446,1.031,.104,.411,.769)
   disc(g,steel,0,0,-1.576,.09,1.521)
   const tail=polygon(g,brass,[[-.521,-.609],[.783,-.241],[.783,.241],[-.521,.609]],0,.112)
   tail.position.z=-1.875;tail.rotation.y=-PI/2
   const p=group(g,0,0,.761)
   ring(p,dark,0,0,0,.383,bore,.416)
   for(let j=0;j<n;j++){
     const q=group(p);q.rotation.z=j*TAU/n
     q.rotateX(a*deg)
     rodX(q,steel,1.316,0,0,.064,2.118)
     polygon(q,j===0?orange:iron,[[.718,-.187],[2.447,-.498],[2.447,.481],[.718,.139]],0,.09)
     for(let i=0;i<5;i++){
       const x=.926+i*.337
       box(q,brass,x,0,.053,.04,.272+x*.239,.029,.008)
     }
   }
   return {move(t){p.rotation.z=t},
     labels:[tag('风翼',p,1.741,0,.118),tag('尾舵',tail,-.304,.276,.069,-1)]}
 },{angle:21})

const shutters=model(486,'风轮','变向翼立轴风车','风翼收展 → 立轴旋转',
 '每块风翼既跟着立轴公转，又能在端部转向。做功半圈把宽面迎向风，回程半圈转成窄边。',
 '切到俯视图观察。风从左向右，处在轮盘下半边的叶片展宽，回到上半边时顺流。叶片在交界处平滑转向，展示原图的减阻思路。',
 [range('风翼数量',4,8,1,6,' 片'),range('风翼宽度',.621,1.245,.003,1.08)],(g,[n,W])=>{
   const h=-1.887,R=1.998
   bench(g,h,6.142,5.833)
   const G=group(g)
   G.rotation.x=-PI/2
   pin(G,0,0,h+.159,1.43)
   rodY(g,dark,0,-1.464,0,.468,.813)
   const p=group(G)
   for(const z of [-.849,.849])wheel(p,R+.094,n,z,.182,iron,.124)
   const blades=[]
   for(let i=0;i<n;i++){
     const a=i*TAU/n
     pin(p,...xy(0,0,R,a),-.919,.974,.057)
     const b=group(p,...xy(0,0,R,a))
     for(const s of [-1,1])box(b,i===0?brass:orange,s*(W/4+.046),0,0,W/2-.084,.067,1.457,.022)
     ring(b,dark,0,0,0,.099,.065,1.53,.007)
     blades.push({b,a})
   }
   const air=Array.from({length:5},(_,j)=>flow(G,[[-3.207,(j-2)*1.136,.089],[3.287,(j-2)*1.136,.091]],{m:vapor,count:10,r:.043}))
   return {move(t){
     p.rotation.z=t
     for(const {b,a} of blades)b.rotation.z=PI/4*(1-Math.tanh(5*sin(a+t)))-a-t
     air.forEach(s=>s(t*2))
   },labels:[tag('风翼',blades[0].b,W*.354,.019,.394),tag('立轴',G,0,0,1.529,-1)]}
 },{angle:302})

const prop=model(488,'船舶','螺旋桨','轴的旋转 → 轴向推进',
 '桨叶是一段带有螺距的扭曲翼面。靠近轴心的叶根倾角较大，靠近外缘的叶尖较平缓。',
 '从侧面观察桨叶随半径变化的安装角。这里让各半径处的几何螺距相同，跟随局部螺旋线生成有厚度的截面。几何螺距未计入水的滑移。',
 [range('桨叶数量',2,6,1,3,' 片'),range('几何螺距',1.791,4.998,.003,3.921),pick('旋向',['右旋','左旋'])],(g,[n,P,k])=>{
   const h=-2.518,hand=k?-1:1
   bench(g,h,5.628,4.737)
   post(g,0,0,h,-1.611,1.125)
   const p=group(g)
   turned(p,dark,0,0,0,[[-1.036,.266],[-.612,.437],[-.478,.456],[.467,.448],[.669,.389],[.815,.276],[.938,.132]],bore)
   for(let i=0;i<n;i++){
     const blade=sweep(p,i===0?orange:brass,u=>{
       const r=.417+1.711*u
       const arc=atan2(P/TAU,r),skew=.276*u*u
       const c=min(.717,.398*r*TAU/n)*sqrt(max(.002,1-(u-.452)**2/.304))
       return Array.from({length:28},(_,j)=>{
         const a=-j*TAU/28,y=c*cos(a),z=(.093-.036*u)*sin(a)*sqrt(1-.585*cos(a))
         const th=skew+(y*cos(arc)-z*sin(arc))/r
         return [r*cos(th),r*sin(th),hand*(y*sin(arc)+z*cos(arc))]
       })
     },54)
     blade.rotation.z=i*TAU/n
   }
   return {move(t){p.rotation.z=hand*t},
    labels:[tag('桨叶',p,1.614,.276,.101),tag('桨毂',p,0,0,.93,-1)],metric:'叶尖几何角 '+round(atan2(P,TAU*2.128)/deg,1)+'°'}
 },{keywords:'船桨 推进器 叶轮'})

const paddle=model(489,'船舶','平移桨板明轮','偏心联动 → 桨板竖直',
 '每根短曲柄的一端在主轮上，另一端接在偏心副轮上。两轮以相同角速度转动，桨板就能一直保持竖直。',
 '两根中心轴的偏置向量，等于每根短曲柄的方向和长度。转动时四个端点组成平行四边形。比较普通明轮，观察桨板入水时的迎水方向。',
 [range('桨板数',4,7,1,5,' 片'),range('轮心偏置',.426,.738,.003,.603)],(g,[n,e])=>{
   const R=1.783,h=-2.966,u=.658,Q=xy(0,0,e,u)
   bench(g,h,6.858,4.494)
   pool(g,0,-1.488,0,6.556,3.219,1.381)
   post(g,0,0,h,-1.511,1.253)
   const main=group(g),follower=group(g,...Q)
   ring(main,dark,0,0,-.798,.307,bore,.334)
   const eccentric=new T.Shape()
   eccentric.absarc(...Q,e+.175,0,TAU);hole(eccentric,0,0,.132)
   plate(g,dark,eccentric,0,0,1.027,.276,.013)
   ring(follower,brass,0,0,.972,e+.341,e+.193,.169)
   const items=[]
   for(let i=0;i<n;i++){
     const a=TAU*i/n,P=xy(0,0,R,a)
     const arm1=arm(main,steel,R,-.798,.165,.177,{bush:false,flat:true})
     arm1.rotation.z=a
     const d=e+.379
     const arm2=arm(follower,iron,R-d,.971,.166,.129,{holes:[[R-d,0,bore]],flat:true,bush:false})
     place(arm2,xy(0,0,d,a),a)
     const b=group(main,...P)
     for(const s of [-1,1])box(b,orange,0,s*.302,-.025,.142,.354,1.056)
     ring(b,dark,0,0,-.037,.151,bore,1.102,.007)
     place(connecting(b,brass,e,.678),[0,0],u)
     pin(b,0,0,-.93,.807)
     pin(b,...Q,.542,1.096)
     items.push({b,a})
   }
   const stream=flow(g,[[-3.213,-1.547,.793],[3.221,-1.543,.795]],{count:17})
   return {move(t){
     main.rotation.z=follower.rotation.z=t
     for(const {b} of items)b.rotation.z=-t
     stream(t*2)
   },labels:[tag('竖直桨板',items[0].b,0,.344,.512),tag('偏心轮',follower,-e-.226,0,1.096,-1)]}
 })
export default [helical,mill,shutters,prop,paddle]
