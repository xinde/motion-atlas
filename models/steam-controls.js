import {T,PI,TAU,V,sin,cos,asin,acos,tan,atan2,abs,mod,hypot,sqrt,min,max,clamp,mix,smooth,xy,dist,angle,crossing,face,place,round,deg,model,range,pick,group,arm,post,bench,box,ball,strut,rodY,rodX,ring,sector,turned,slotted,pin,pulley,bore,disc,path,plate,polygon,hole,tube,mesh,slotPath,bolt,tag,brass,orange,dark,bright,steel,iron,paint,glass,water,teal,red,black} from '../lib/solid.js'
import {flow,pipe,visual,pool,socket,bubbles,vapor} from '../lib/flow.js'
import {barrel,bandY,checkValve,diaphragm} from '../lib/pumps.js'
import {connecting} from '../lib/linkage.js'
import {sleeve} from '../lib/cylinder.js'

const airPump=model(473,'气动','水封倒筒气泵','筒体升降 → 吸气排气',
 '内筒倒扣在水里，上升时吸气，下降时把空气从顶部排出。筒口始终在水面以下，水起到活动密封的作用。',
 '观察上下两只止回阀。倒筒上行，筒内可用空间增大，进气管口上方的阀打开。下行时底阀关闭，顶部阀打开排气。原图的吊杆用上方摇梁表示。',
 [range('升降行程',.733,1.378,.003,1.153),range('内筒半径',.742,1.066,.003,.946)],(g,[L,r])=>{
   const h=-2.515,R=r+.361
   bench(g,h,5.949,4.057)
   barrel(g,0,-1.253,0,R,2.283)
   rodY(g,dark,0,h+.074,0,R+.177,.152)
   visual(rodY(g,water,0,-1.381,0,R-.011,1.934))
   const b=group(g)
   sleeve(b,0,-1.116,0,r,r+.094,2.208,orange,1.897)
   bandY(b,brass,0,-2.14,0,r+.124,r,.128)
   const outlet=checkValve(b,.352,.043,0,.114,.239)
   const lid=new T.Shape();lid.absarc(0,0,r+.127,0,TAU)
   hole(lid,.352,0,.182)
   plate(b,steel,lid,0,0,0,.139,.016).rotation.x=-PI/2
   bandY(g,iron,-.286,-1.221,0,.176,.118,2.343)
   const intake=checkValve(g,-.286,-.035,0,.129,.232)
   const P=[-1.898,2.456],D=1.899,len=1.011
   post(g,...P,h,-.892,.247)
   const rocker=arm(g,iron,D,0,.169,.161,{bush:false})
   const tail=arm(g,dark,.911,0,.187,.165,{holes:[[0,0,bore]],flat:true})
   disc(tail,brass,.91,0,.172,.155,.377)
   const link=connecting(g,brass,len,.319)
   rodY(b,iron,0,.212,0,.075,.287)
   pin(b,0,.424,-.081,.492)
   pin(rocker,D,0,.074,.49)
   const incoming=flow(g,[[-.286,-1.719,.184],[-.286,-.075,.164],[-.286,.156,0]],{m:vapor})
   const exhaust=flow(b,[[.368,-.123,0],[.382,.136,0],[.697,.823,0]],{m:vapor})
   return {move(t){
      const a=asin(L*sin(t)/(2*D)),A=xy(...P,D,a)
      place(rocker,P,a);place(tail,P,a+PI)
      const Y=A[1]-sqrt(len*len-A[0]**2)
      face(link,A,[0,Y]);b.position.y=Y-.424
      const v=Math.tanh(6*cos(t))
      intake.lift(max(v,0));outlet.lift(max(-v,0))
      incoming(t*3,v>.031);exhaust(t*3,v<-.032)
   },labels:[tag('倒筒',b,r*.906,-1.02,.554),tag('进气阀',intake,0,0,.157,-1)]}
 })

const jetPump=model([475,476],'气动','射流引水泵','高速喷流 → 卷吸排水',
 '喷嘴朝排出管喷气，把周围的水卷入混合流。吸水管中的流体不断补进来，泵体内部没有往复零件。',
 '金色点代表动力气流，蓝色点代表被引入的水。切换单管和双管，可以看到两种汇流路径。流点沿预定路径移动，不代表实际流量或真空度。',
 [pick('吸入口',['单管侧喷','双管汇流']),range('喷嘴半径',.083,.185,.003,.125),range('喷流相对速度',1,4,.1,2.2,'×')],(g,[dual,r,v])=>{
   const h=-2.761
   bench(g,h,5.814,3.476)
   pool(g,0,h+.788,0,5.509,2.918,.696)
   const body=turned(g,glass,0,0,0,[[-.953,dual?.766:.369],[-.724,.835],[-.282,.849],[.169,.642],[.67,.347],[1.043,.29],[1.693,.417],[2.446,.477]],.265)
   body.rotation.x=-PI/2
   socket(g,0,2.357,0,.48);socket(g,0,.921,0,.324,'y',dark)
   const paths=[]
   for(const i of dual?[-1,1]:[0]){
     const x=i*1.142
     const points=[[x,-2.429,0],[x,-1.633,0],[x*.869,-1.243,0],[i*.483,-.877,0],[i*.301,-.388,0],[i*.201,.331,.065],[0,1.166,.015],[.108*i,2.369,0]]
     paths.push(flow(g,points,{r:.057,fill:.086,count:22}))
     pipe(g,points.slice(0,4),.257)
     socket(g,x,-2.286,0,.269)
   }
   const steam=dual?[[2.161,.584,0],[1.829,.028,.44],[1.328,-.427,.654],[0,-.436,.264],[0,-.048,0]]:[[2.326,-.411,.191],[1.233,-.411,.175],[.243,-.411,.076],[0,-.278,0],[0,-.048,0]]
   tube(g,orange,steam,r+.072,true)
   box(g,dark,dual?2.121:2.236,dual?-1.114:-1.511,.094,.244,dual?3.294:2.393,.329)
   const jet=flow(g,[[0,-.149,0],[0,1.147,0],[0,2.446,0]],{r:r*.731,count:15,m:vapor})
   return {move(t){paths.forEach(f=>f(t));jet(v*t)},
    labels:[tag('动力喷嘴',g,.292,-.375,.213),tag('吸水管',g,dual?-1.142:0,-1.619,.279,-1)]}
 },{aliases:{475:'单管喷射排水泵',476:'双管蒸汽虹吸泵'},presets:{476:[1,.125,2.2]},keywords:'蒸汽喷射 引射器 虹吸'})

const trap=model(477,'配气','膜盒式疏水阀','感温膨胀 → 自动关阀',
 '蒸汽到达时，密封膜盒受热鼓起，推动阀芯关闭。凝结水聚集使膜盒冷却，阀芯下移排水。',
 '沿剖面看阀芯肩部和上方阀座之间的间隙。膜盒下表面抵在固定桥架上，膨胀时盒体向上移动。示例放大形变，用相位表示冷热交替。',
 [range('冷态阀隙',.115,.355,.003,.232),range('膜盒直径',1.111,1.747,.003,1.51)],(g,[gap,D])=>{
    const h=-2.367
    bench(g,h,4.221,3.26)
    barrel(g,0,0,0,1.114,2.221)
    bandY(g,iron,0,1.154,0,1.278,.342,.184)
    bandY(g,brass,0,.994,0,.627,.279,.146)
    bandY(g,dark,0,1.886,0,.459,.334,1.298)
    bandY(g,dark,0,-1.159,0,1.232,.27,.188)
    bandY(g,iron,0,-1.764,0,.366,.254,1.047)
    for(const i of [-1,1])box(g,paint,i*.788,(h-1.216)/2,0,.268,-1.201-h,.388)
    box(g,iron,0,-.931,0,2.25,.159,.326)
    const p=group(g)
    rodY(p,steel,0,.731,0,.408,.134)
    rodY(p,orange,0,.387,0,.193,1.647)
    rodY(p,brass,0,-.314,0,D/2,.351)
    const film=diaphragm(p,0,-.491,0,D/2,orange,.11)
    rodY(g,steel,0,-.837,0,.109,.103)
    const stream=flow(g,[[.277,1.781,0],[.282,.883,0],[.949,.527,0],[.934,-.822,.165],[.145,-1.131,.21],[0,-2.266,.132]],{count:17})
    return {move(t){
      const u=.5-.5*cos(t)
      p.position.y=.121-gap*u
      film.lift(-.786+.491-p.position.y);stream(t*3,u>.187)
    },labels:[tag('阀座',g,.554,.984,.258),tag('感温膜盒',p,-D*.365,-.314,.373,-1)]}
 })

const expanding=model(478,'配气','管胀式疏水阀','管长变化 → 出口开闭',
 '固定端不动，受热的长管朝塞头伸长，直到端口关闭。冷凝水使管子缩短，水便从球腔下方排走。',
 '用滑杆观察塞头与管口的间隙。右侧配重把塞头压向限位，改变限位位置会改变冷态开度。为了便于观察，热膨胀量经过放大。',
 [range('冷态间隙',.176,.563,.003,.398),range('热胀量',.239,.689,.003,.545)],(g,[gap,d])=>{
    const h=-1.828
    bench(g,h,7.756,3.53)
    const C=.646,x=-3.107
    ball(g,glass,C,0,0,1.091)
    rodY(g,iron,C,h+.473,0,.257,.946)
    for(const X of [x+.316,2.008]){
      box(g,dark,X,(h-.296)/2,0,.394,-.296-h,.472)
      ring(g,steel,X,0,0,.404,.26,.459).rotation.y=PI/2
    }
    const line=ring(g,orange,x,0,0,.227,.144,1)
    line.rotation.y=PI/2
    const rod=rodX(g,iron,1.407,0,0,.147,1)
    const plug=disc(g,brass,C,0,0,.299,.136)
    plug.rotation.y=PI/2
    post(g,2.576,.765,h,-.714,.516)
    const rocker=group(g,2.576,.765,.238)
    arm(rocker,steel,.794,0,.177,.136,{bush:false,holes:[[0,0,bore]]}).rotation.z=-PI/2
    arm(rocker,dark,.715,0,.186,.159,{holes:[[0,0,bore]]})
    ball(rocker,brass,.747,0,0,.235)
    const drain=flow(g,[[C-.327,0,0],[C,-.277,.072],[C,-1.521,.277]],{count:9})
    return {move(t){
      const dx=d*(1-cos(t))/2,end=C-gap+dx,X=max(C,end)
      line.scale.z=end-x;line.position.x=(x+end)*.5
      plug.position.x=X+.077
      rod.position.x=(X+2.651)/2;rod.scale.z=2.329-X
      rocker.rotation.z=asin((X-C)/.794)
      drain(3*t,end<C-.025)
    },labels:[tag('膨胀管',line,0,0,0,-1),tag('塞头',plug,0,.246,.067)]}
 })
export default [airPump,jetPump,trap,expanding]
