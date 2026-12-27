import {T,PI,TAU,V,sin,cos,asin,acos,tan,atan2,abs,mod,hypot,sqrt,min,max,clamp,mix,smooth,xy,dist,angle,crossing,face,place,round,deg,model,range,pick,group,arm,post,bench,box,ball,strut,rodY,rodX,ring,sector,turned,slotted,pin,pulley,bore,disc,path,plate,polygon,hole,tube,mesh,slotPath,bolt,tag,brass,orange,dark,bright,steel,iron,paint,glass,water,teal,red,black} from '../lib/solid.js'
import {flow,pool,socket,visual,pipe,bubbles} from '../lib/flow.js'
import {barrel,bandY} from '../lib/pumps.js'
import {connecting} from '../lib/linkage.js'

const sluice=model(463,'水力','双扇自动冲沙闸','水位升高 → 闸门联动',
 '水位升高，上扇闸门向下游倾倒，底端同时把下扇闸门推向上游。靠近河床的开口由此增大。',
 '上下门轴错开少许。为看清接触处，用上扇底端的圆头沿下扇平面滑动，反求下扇转角。水位只是动作信号，未模拟水压与阻力的平衡。',
 [range('最大倾角',19,49,1,41,'°'),range('下门臂长',.671,1.073,.003,.857)],(g,[v,L])=>{
   const y=.956,A=[0,y],B=[-.28,y-.924-L],h=B[1]-.774
   bench(g,h,6.479,4.469)
   for(const P of [A,B])post(g,...P,h,...(P===A?[-1.846,1.241]:[-1.413,1.244]))
   const upper=group(g,...A),lower=group(g,...B)
   for(const [item,m,above,below] of [[upper,orange,1.544,.924],[lower,iron,L+.395,.731]]){
     ring(item,dark,0,0,0,.181,bore,2.275)
     for(const [s,l] of [[1,above],[-1,below]])box(item,m,0,(l+.126)/2*s,0,.212,l-.118,2.126,.017)
   }
   disc(upper,brass,0,-.924,0,.167,2.234)
   const high=visual(box(g,water,-1.841,0,0,2.412,1,2.239,.013))
   const lowerStream=flow(g,[[-2.927,h+.117,.276],[-.941,h+.117,.276],[.971,h+.109,.276],[2.876,h+.107,.276]],{count:18,fill:.067})
   const curve=flow(g,u=>[-2.872+5.818*u,h+high.scale.y-.084-1.848*smooth(clamp((u-.563)/.433,0,1)),.043],{count:19})
   return {move(t){
     const f=.5-.5*cos(t)
     const a=v*deg*smooth(clamp((f-.268)/.724,0,1))
     upper.rotation.z=-a
     const end=xy(...A,.924,-PI/2-a)
     lower.rotation.z=angle(B,end)-acos(.28/dist(B,end))
     high.scale.y=2.183+f*1.826;high.position.y=h+high.scale.y/2
     curve(t*2,f>.644);lowerStream(t*3,a>.443)
   },labels:[tag('上扇闸门',upper,0,.92,1.114),tag('接触圆头',upper,0,-.924,1.148,-1)]}
 },{angle:144})

const fountain=model(464,'水力','希罗喷泉','水位差 → 空气传压喷水',
 '上盘的水沿右管流到底瓶，压缩空气。空气经另一根管子进入中瓶，把水挤进中央喷管。',
 '右侧下水管与左侧通气管承担不同作用。中瓶水位逐渐下降，能量来自水的重力势能。中瓶排空后喷泉停止，演示末段回到加水状态以便重复观察。',
 [range('初始储水量',42,83,1,68,'%'),range('容器半径',.869,1.391,.003,1.166)],(g,[v,r])=>{
   const h=-2.638
   bench(g,h,4.831,3.814)
   const layers=[]
   for(const Y of [-1.746,.022]){
     bandY(g,glass,0,Y,0,r,r-.031,1.469)
     for(const i of [-1,1]){
       rodY(g,steel,0,Y+i*.729,0,r+.063,.107)
       bandY(g,dark,0,Y+i*.674,0,r+.076,r,.096)
     }
     layers.push(visual(rodY(g,water,0,Y,0,r-.047,1)))
   }
   rodY(g,dark,0,h+.079,0,r+.161,.158)
   for(const i of [-1,1])rodY(g,iron,i*r,.058,-.539,.099,3.282)
   rodY(g,brass,0,1.516,0,r+.197,.101)
   bandY(g,steel,0,1.714,0,r+.216,r+.144,.439)
   visual(rodY(g,water,0,1.687,0,r+.14,.219))
   const x=.664*r
   const fill=[[x,1.675,0],[r+.481,1.395,0],[r+.499,-1.662,0],[.879*r,-1.995,0]]
   const air=[[-x,-1.224,0],[-r-.268,-.947,0],[-r-.219,.392,0],[-x,.534,0]]
   const duct=[[0,-.479,0],[0,.467,0],[0,2.177,0]]
   const streams=[fill,air,duct].map((pts,j)=>{
     pipe(g,pts,.118,glass)
     return flow(g,pts,{count:11,r:.046,fill:j===1?0:.061})
   })
   socket(g,0,2.179,0,.123)
   const sprays=Array.from({length:7},(_,i)=>flow(g,u=>[u*.824*cos(TAU*i/7),2.21+3.214*u*(1-u)-.463*u,.824*u*sin(TAU*i/7)],{count:10,r:.032}))
   return {move(t){
     const q=mod(t)/TAU,u=clamp(q/.851,0,1)-smooth(clamp((q-.89)/.11,0,1))
     layers.forEach((o,i)=>{
       o.scale.y=.099+v*.0128*(i?1-u:u)
       o.position.y=(i?-.634:-2.407)+o.scale.y/2
     })
     for(const f of [...streams,...sprays])f(t*3,q<.851)
   },labels:[tag('储水瓶',g,-r,.334,.191,-1),tag('下水管',g,r+.498,.119,.084)]}
 },{angle:135})

const press=model([466,467],'水力','液压增力装置','小活塞长行程 → 大活塞短行程',
 '小活塞压下，等体积的液体推动面积更大的活塞。输出力变大，输出端走过的距离相应缩短。',
 '两端压强相等时，理想增力倍数等于面积比，也就是直径比的平方。切换到千斤顶，固定的是柱塞，带托爪的外套向上移动。动画展示一次压送和回流，忽略液体压缩与摩擦。',
 [pick('装配',['液压机','移动套筒千斤顶']),range('活塞直径比',1.5,3.5,.1,2.2,'×'),range('压入行程',.876,1.656,.003,1.467)],(g,[jack,k,d])=>{
   const h=-2.419,x=-1.643,X=1.117,r=.219,R=k*r,B=h+.297,Y=B+.386
   bench(g,h,6.641,3.604)
   barrel(g,x,Y+d/2,0,r,d+.563)
   rodY(g,dark,x,h+.204,0,r+.182,.408)
   const plunger=group(g,x)
   rodY(plunger,orange,0,0,0,r-.014,.209)
   rodY(plunger,steel,0,1.147,0,.09,2.289)
   rodX(plunger,dark,0,2.263,0,.111,.923)
   const channel=[[x,B+.201,0],[x+.561,B+.201,0],[X-.237,B+.201,0],[X,B+.201,0]]
   pipe(g,channel,.115);const stream=flow(g,channel,{fill:.075,count:11,r:.043})
   const q=group(g,X)
   rodY(g,dark,X,h+.158,0,R+.228,.316)
   if(jack){
     rodY(g,steel,X,B+.891,0,R,1.743)
     barrel(q,0,B+1.144,0,R+.023,1.59)
     rodY(q,orange,0,B+2.097,0,R+.186,.319)
     box(q,brass,R+.344,B+.498,0,.618,.217,.664)
     box(q,brass,R+.627,B+.572,0,.148,.311,.701)
   }else{
     barrel(g,X,B+.817,0,R,1.628)
     rodY(q,brass,0,Y+.021,0,R-.011,.223)
     rodY(q,steel,0,Y+.922,0,R*.739,1.701)
     rodY(q,orange,0,Y+1.822,0,R+.209,.189)
     for(const i of [-1,1])rodY(g,iron,X+i*1.24,-.388,0,.104,4.035)
     box(g,dark,X,1.673,0,2.786,.293,1.456)
   }
   const yellow=visual(rodY(g,water,x,Y,0,r-.017,1))
   return {move(t){
     const u=.5-.5*cos(t)
     plunger.position.y=Y+d*(1-u)
     q.position.y=d*u/(k*k)
     yellow.position.y=B+.202+d*(1-u)/2;yellow.scale.y=.165+d*(1-u)
     stream(4*TAU*u)
   },labels:[tag('小柱塞',plunger,0,.27,.139,-1),tag(jack?'移动外套':'压台',q,0,jack?B+2.09:Y+1.876,R+.179)],metric:'理想增力 '+round(k*k)+' 倍 · 输出行程 '+round(d/(k*k),3)}
 },{aliases:{466:'液压机',467:'液压千斤顶'},presets:{467:[1,1.7,1.488]},keywords:'千斤顶 帕斯卡 液压压机'})

const main=model(468,'水力','铰接式输水管','铰链转动 → 管线俯仰',
 '相邻的两段硬管装在各自的刚性框架里。框架绕水平铰轴转动，球形接头允许两段管线改变夹角。',
 '把模型转到侧面，观察两侧短销轴与管道中心线的交点。两枚轴销都停在球腔以外，流道保持连通。球面密封用剖开的承座表示。',
 [range('允许弯角',9,39,1,27,'°'),range('管道半径',.241,.439,.003,.352)],(g,[v,r])=>{
   const h=-2.645,L=3.171
   bench(g,h,7.379,3.997)
   const fixed=group(g),flex=group(g)
   for(const i of [-1,1]){
     const p=i===1?fixed:flex
     const pipe=ring(p,i>0?steel:orange,i*(L+(i>0?.654:.463))/2,0,0,r+.112,r,L-(i>0?.654:.463))
     pipe.rotation.y=PI/2
     for(const x of [.86,L-.351]){
       ring(p,dark,i*x,0,0,r+.197,r+.091,.164).rotation.y=PI/2
       for(const s of [-1,1])disc(p,iron,i*x,0,s*(.751+r)/2,.096,.748-r)
     }
     for(const s of [-1,1]){
       const j=arm(p,i>0?iron:brass,L-.073,s*(i>0?1.011:.774),.207,.168,{holes:[[0,0,bore]],flat:true})
       j.rotation.z=i>0?0:PI
       for(const x of [.86,L-.351])pin(p,x*i,0,s>0?.52:-abs(j.position.z)-.085,s>0?j.position.z+.085:-.52,.072,s)
     }
   }
   for(const s of [-1,1]){
     pin(g,0,0,s<0?-1.19:.638,s<0?-.638:1.19,.104,s)
     sector(g,steel,0,0,s*.513,.643,.511,-PI*.559,PI*.559,.171)
   }
   const half=sqrt(.636**2-(r+.023)**2)
   const section=Array.from({length:32},(_,i)=>{
     const a=half*(i/15.5-1)
     return [a,sqrt(.636**2-a*a)]
   })
   turned(flex,teal,0,0,0,section,r).rotation.y=PI/2
   ring(fixed,brass,.694,0,0,r+.16,r,.128).rotation.y=PI/2
   box(g,paint,2.137,(h-r-.08)/2,0,.369,-r-.08-h,.624)
   const jet=flow(g,u=>{
     const x=L*(2*u-1),a=flex.rotation.z
     return x<0?[x*cos(a),x*sin(a),0]:[x,0,0]
   },{count:21,r:.063})
   return {move(t){flex.rotation.z=v*deg*sin(t);jet(t*2)},
      labels:[tag('铰轴',g,0,0,1.28,-1),tag('固定管',fixed,1.804,.344,.204)]}
 },{keywords:'柔性管 球铰 接头'})

export default [sluice,fountain,press,main]
