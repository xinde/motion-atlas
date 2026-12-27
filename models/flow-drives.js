import {T,PI,TAU,V,sin,cos,asin,acos,tan,atan2,abs,mod,hypot,sqrt,min,max,clamp,mix,smooth,xy,dist,angle,crossing,face,place,round,deg,model,range,pick,group,arm,post,bench,box,ball,strut,rodY,rodX,ring,sector,turned,slotted,pin,pulley,bore,disc,path,plate,polygon,hole,tube,mesh,slotPath,bolt,tag,brass,orange,dark,bright,steel,iron,paint,glass,water,teal,red,black} from '../lib/solid.js'
import {flow,visual,pool,socket,bubbles,vapor} from '../lib/flow.js'
import {cord} from '../lib/bands.js'
import {wheel,vanes,cascade} from '../lib/runner.js'

const scroll=model([437,497],'水轮','蜗壳叶轮','径向流动 ⇄ 旋转',
 '从切向送水，水流推动叶片后从中心排出。反过来给叶轮输入动力，也能从中心吸气、沿蜗壳送风。',
 '蜗壳沿圆周逐渐改变过流面积。水轮工况下，蓝色流点沿逐渐变窄的通道走向中心。换成鼓风机，气流进入中央后由叶片甩向外缘，汇入越来越宽的通道。',
 [pick('工况',['水轮机','鼓风机']),range('径向叶片',6,15,1,8,' 片'),range('蜗壳扩张量',.511,.991,.003,.829)],(g,[fan,n,d])=>{
   const h=-2.648
   bench(g,h,6.471,3.442,-.373)
   post(g,0,0,h,-1.099,.684)
   const spiral=(u,b)=>xy(0,0,1.58+d*u+b,PI/2+TAU*u)
   const trace=Array.from({length:120},(_,i)=>spiral(i/119,0))
   const outline=[...trace,...trace.map((p,i)=>spiral(i/119,.163)).reverse()]
   polygon(g,steel,outline,0,.87)
   polygon(g,paint,[...trace,[-3.372,1.58+d],[-3.372,1.58]],-.485,.107,[[0,0,bore]])
   for(const i of [0,d])box(g,steel,-1.661,1.658+i,0,3.391,.157,.871)
   for(const i of [-1,1])box(g,dark,i*.674,h+.421,-.548,.339,.842,.433)
   for(let i=0;i<9;i++)bolt(g,...spiral((i+.5)/9,.079),.447,.068)
   const p=group(g)
   ring(p,dark,0,0,-.341,1.493,bore,.095)
   ring(p,brass,0,0,.05,.231,bore,.841)
   vanes(p,.711,1.472,n,fan?-.254:0,0,.593,orange,.086)
   if(!fan)cascade(p,.236,.73,4,.526,0,.493,brass)
   const points=[[-3.265,1.638+.5*d,0],[-.751,1.638+.5*d,0]]
   for(let i=0;i<11;i++)points.push([...spiral(1-i/13,-d*(1-i/13)/2),.041])
   points.push([-.615,.701,.314],[-.373,.258,.789],[-.344,.263,1.449])
   const stream=flow(g,fan?points.reverse():points,{count:42,r:.066,m:fan?vapor:bubbles})
   return {move(t){p.rotation.z=fan?t:-t;stream(2*t)},
     labels:[tag(fan?'出风口':'进水口',g,-3,1.647+d,.44,-1),tag('叶轮',p,.94,.311,.309)]}
 },{aliases:{437:'蜗壳水轮机',497:'离心鼓风机'},presets:{497:[1,11,.94]},keywords:'风扇 叶轮 风机'})

const reaction=model([438,474],'水轮','反作用式转子','切向喷流 → 反向旋转',
 '弯管末端沿切向喷出介质，喷管和中心转子便向相反方向转动。水力反击器和汽转球利用了同一原理。',
 '沿旋转轴观察喷流方向。水力工况从漏斗进水，立轴经横臂向外喷水。汽转球把介质沿轴线引到球内，喷流经弯嘴离开。转速为演示值，喷流轨迹用于指示方向。',
 [pick('装配',['立轴喷水','卧轴汽转球']),range('喷臂数量',2,6,1,4,' 支'),range('喷臂半径',1.43,2.09,.01,1.8)],(g,[steam,n,R])=>{
   const h=steam?-3.439:-1.435
   bench(g,h,6.241,steam?3.989:5.729)
   const frame=group(g),p=group(frame)
   const streams=[]
   if(steam){
     const boiler=turned(g,iron,0,h,0,[[0,.958],[.151,1.036],[.378,1.221],[.633,1.199],[.899,.968],[.959,.556]],.084)
     boiler.rotation.x=-PI/2
     ring(g,brass,0,h+.884,0,1.045,.497,.136).rotation.x=-PI/2
     for(const i of [-1,1]){
       tube(g,bright,[[0,h+.932,i*.462],[0,-2.137,i*1.414],[0,-.304,i*1.414],[0,0,i*1.24],[0,0,i*.979]],.084)
       disc(g,dark,0,0,i*1.014,.134,.316)
     }
     ball(p,orange,0,0,0,.848)
     ring(p,brass,0,0,0,.879,.821,.141)
     for(const i of [-1,1])ring(p,dark,0,0,i*.853,.256,.147,.266)
   }else{
     frame.rotation.x=-PI/2
     pool(g,0,h+.461,0,5.907,5.421,.366)
     rodY(g,dark,0,h+.513,0,.356,1.026)
     disc(frame,bright,0,0,-.188,.109,.676)
     turned(p,orange,0,0,.721,[[-1.098,.221],[-.836,.248],[-.397,.248],[-.241,.195],[.874,.195],[1.178,.251],[1.674,.742]],.143)
     ring(frame,dark,0,0,1.546,.362,.225,.212)
     box(g,iron,-1.491,1.543,0,2.41,.189,.317)
     box(g,dark,-2.721,(h+1.635)/2,0,.245,1.635-h,.267)
     streams.push(flow(g,[[.743,3.126,0],[.158,2.612,0],[0,1.819,0]],{fill:.09,count:9}))
   }
   for(let i=0;i<n;i++){
     const a=group(p)
     a.rotation.z=TAU*i/n
     tube(a,steel,[[steam?.825:.207,0,0],[R-.192,0,0],[R,-.084,0],[R,-.407,0]],.086)
     socket(a,R,-.377,0,.101)
     streams.push(flow(a,u=>[R+u*.112,-.442-1.097*u,steam?0:-u*u],{m:steam?vapor:bubbles,count:8,r:.056}))
   }
   return {move(t){p.rotation.z=t;streams.forEach(j=>j(4*t))},
     labels:[tag(steam?'汽转球':'进水漏斗',p,0,0,steam?.86:2.331,-1),tag('弯喷管',p,R,-.379,.066)]}
 },{presets:{474:[1,2,1.77]},aliases:{438:'巴克反作用水磨',474:'希罗汽转球'},keywords:'蒸汽 反冲 反力 喷水'})

const fall=model(439,'水泵','触底泄水吊桶','连续水流 → 配重往复',
 '吊桶注水后下降，底部阀杆触及台座时阀门打开。吊桶排空后，另一边的配重把它重新拉起。',
 '观察吊桶降至最低点前后的阀杆。它先被底座顶住，吊桶继续下降一小段，水便从底孔泄出。往返时长和注排水过程按一个循环演示。',
 [range('升降距离',1.325,2.342,.003,2.009),range('桶半径',.358,.607,.003,.502)],(g,[H,r])=>{
   const h=-2.722,y0=h+.549,R=.992,Y=2.128
   bench(g,h,5.569,3.489)
   post(g,0,Y,h,-1.267,.381)
   const wheel=pulley(g,0,Y,0,R-.054,iron,.617,6)
   const line=cord(g,dark,.036,156)
   const b=group(g,R,y0),fixed=group(g,-R)
   ring(b,steel,0,0,0,r+.039,.128,.099).rotation.x=PI/2
   ring(b,glass,0,.42,0,r+.037,r,.81).rotation.x=PI/2
   ring(b,orange,0,.813,0,r+.062,r,.092).rotation.x=PI/2
   for(const i of [-1,1])strut(b,iron,[0,.836,i*r],[0,1.133,i*.042],.037)
   box(b,brass,0,1.162,0,.142,.094,.193,.024)
   const wet=visual(rodY(b,water,0,.409,0,r-.009,1))
   const valve=group(b)
   rodY(valve,bright,0,-.124,0,.061,.456)
   rodY(valve,brass,0,.089,0,.155,.062)
   rodY(valve,brass,0,-.334,0,.088,.058)
   rodY(fixed,dark,0,-.362,0,.362,.721)
   rodY(fixed,brass,0,-.224,0,.375,.136)
   box(g,iron,R,h+.197,0,.424,.394,.412)
   const jet=flow(g,u=>[R+.209+.786*(1-u)**3,1.578+u*(b.position.y+.728-1.578),.157],{count:15})
   tube(g,iron,[[2.33,h,0],[2.33,.134,0],[2.316,1.537,.113],[2,1.567,.156]],.124)
   const leak=flow(b,u=>[.12+.251*u,-.037-.489*u,.061],{count:6,r:.043})
   return {move(t){
     const u=mod(t)/TAU,drop=smooth(clamp((u-.146)/.332,0,1))-smooth(clamp((u-.639)/.361,0,1))
     b.position.y=y0+H*(1-drop)
     fixed.position.y=y0+H*drop+.932
     valve.position.y=max(0,h+.761-b.position.y)
     const w=.008+.735*(smooth(clamp(u/.364,0,1))-smooth(clamp((u-.465)/.166,0,1)))
     wet.position.y=.053+w/2;wet.scale.y=w
     wheel.rotation.z=-H*drop/R
     line.wrap([[-R,fixed.position.y,0],[0,Y,-R+.045],[R,b.position.y+1.209,0]],0)
     jet(3*t,u<.436);leak(4*t,valve.position.y>.058&&w>.016)
   },labels:[tag('配重',fixed,0,-.285,.411,-1),tag('触底阀',valve,0,-.261,.141,1,1)]}
 },{angle:97})

const tipping=model(440,'水泵','双斗翻转水表','定量积水 → 交替倾倒',
 '水先落进较高一侧的斗格。装到一定程度，重心移过支点，槽体翻向另一边，空斗随即移到进水口下。',
 '中央隔板高于两侧边缘。它随槽倾斜，把连续水流分到左右两个斗格。数一数每次倾倒，就能按单斗容积累计流量。这里只演示翻转节拍。',
 [range('倾角',13,26,1,19,'°'),range('半槽长',1.609,2.626,.003,2.17)],(g,[v,L])=>{
   const h=-1.949
   bench(g,h,6.57,3.767)
   pool(g,0,h+.443,0,6.261,2.272,.351)
   post(g,0,0,h,-1.393,1.121)
   post(g,0,0,h,.948,1.22)
   const p=group(g)
   ring(p,dark,0,0,0,.214,bore,1.447)
   box(p,iron,0,.223,0,L*2,.109,1.373)
   box(p,orange,0,.646,0,.107,.849,1.39)
   const fills=[]
   for(const i of [-1,1]){
     box(p,i===1?glass:steel,0,.501,i*.65,L*2,.481,.085)
     box(p,brass,i*(L-.037),.463,0,.084,.42,1.361)
     // Clip the free surface to the lower rim while the trough is tilting.
     const o=visual(box(p,water,0,0,0,1,1,1.165,0))
     const attr=o.geometry.attributes.position,initial=attr.clone()
     fills.push((a,w)=>{
       const slope=-tan(a),lo=i<0?-L+.086:.061,hi=i<0?-.061:L-.086
       const span=min(hi-lo,w/max(.0001,abs(slope)))
       const first=slope>0?hi-span:lo
       for(let j=0;j<attr.count;j++){
         const x=first+span*(initial.getX(j)+.5)
         const rise=max(.001,w+slope*(x-(slope>0?hi:lo)))
         attr.setXY(j,x,.281+(initial.getY(j)+.5)*rise)
       }
       attr.needsUpdate=true;o.geometry.computeVertexNormals()
       o.geometry.computeBoundingBox();o.geometry.computeBoundingSphere()
     })
   }
   const supply=flow(g,[[1.444,2.103,0],[.168,1.812,0],[0,1.421,0],[0,.476,0]],{count:14,fill:.066})
   tube(g,steel,[[2.925,h,0],[2.925,.428,0],[2.903,1.889,0],[2.549,2.196,0],[1.417,2.103,0]],.119)
   const spills=[-1,1].map(i=>flow(g,u=>{
     const a=p.rotation.z,X=i*L*cos(a)-.639*sin(a),Y=i*L*sin(a)+.639*cos(a)
     return [X+i*.487*u,Y+(h+.446-Y)*u*u,0]
   },{count:8,r:.054}))
   return {move(t){
     const f=Math.tanh(4*cos(t))
     p.rotation.z=v*deg*f
     fills.forEach((o,j)=>{
       const i=2*j-1,w=.021+.312*(1+i*sin(t))*.5
       o(p.rotation.z,w)
       spills[j](t*5,i*f<-.48&&i*sin(t)>.612)
     })
     supply(t*4)
   },labels:[tag('隔板',p,0,1.046,.667,-1),tag('翻斗',p,L-.203,.408,.704)]}
 })
export default [scroll,reaction,fall,tipping]
