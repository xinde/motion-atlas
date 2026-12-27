import {T,PI,TAU,V,sin,cos,asin,acos,tan,atan2,abs,mod,hypot,sqrt,min,max,clamp,mix,smooth,xy,dist,angle,crossing,face,place,round,deg,model,range,pick,group,arm,post,bench,box,ball,strut,rodY,rodX,ring,sector,turned,slotted,pin,pulley,bore,disc,path,plate,polygon,hole,tube,mesh,slotPath,bolt,tag,brass,orange,dark,bright,steel,iron,paint,glass,water,teal,red,black} from '../lib/solid.js'
import {band} from '../lib/bands.js'
import {centerline,lobed} from '../lib/pitch.js'
import {socket,flow,vapor} from '../lib/flow.js'

function housing(g,R,h=-2.31,z=-.515,dy=0){
  ring(g,iron,0,0,0,R+.167,R,.813)
  ring(g,bright,0,0,.418,R+.143,R+.048,.048,.008)
  const rear=new T.Shape();rear.absarc(0,0,R+.072,0,TAU);hole(rear,0,dy,.134)
  plate(g,paint,rear,0,0,z,.14,.012)
  for(const s of [-1,1]){
    box(g,dark,s*.923,(h-R+.078)/2,0,.381,-R-h+.078,.651)
    for(let i=0;i<5;i++){
      const a=(i+.5)*PI/5
      bolt(g,s*(R+.094)*cos(a),s*(R+.094)*sin(a),.451,.057)
    }
  }
}
function apertures(g,R,y,z=-.454){
  return [-1,1].map(i=>{
    const p=group(g,i*R,y,z)
    disc(p,black,0,0,0,.146,.046)
    ring(p,i>0?teal:brass,0,0,.027,.18,.125,.015,.007)
    return p
  })
}

const eccentric=model(425,'活塞','偏心圆盘转子机','偏心旋转 → 腔体容积变化',
 '偏心圆盘与缸壁的最近点绕轴移动。上方可升降的挡板把圆盘两边的空间隔成进气腔和排气腔。',
 '挡板底端装有随动滚子。它的高度由滚子中心与圆盘中心的固定距离算出。偏心距越大，挡板越需要向上让位，其总行程为偏心距的两倍。',
 [range('偏心距',.266,.564,.002,.466),range('滚子半径',.091,.196,.003,.136)],(g,[e,r])=>{
   const R=1.85,h=-2.388,Ri=R-e-.017
   bench(g,h,5.499,3.11)
   post(g,0,0,h,-.992,.514)
   ring(g,paint,0,0,-.482,R+.171,bore,.113)
   sector(g,steel,0,0,0,R+.151,R+.014,PI/2+.131,PI*2.5-.131,.814)
   for(const i of [-1,1]){
     box(g,dark,i*.274,2.209,0,.135,.725,.779)
     box(g,iron,i*.761,h+.316,0,.468,.624,.598)
   }
   apertures(g,.503,1.529)
   const rotor=group(g),s=new T.Shape()
   s.absarc(e,0,Ri-.013,0,TAU);hole(s,0,0,.132)
   plate(rotor,orange,s,0,0,0,.714,.013)
   ring(rotor,dark,0,0,.387,.265,bore,.074)
   bolt(rotor,e+.178,0,.397,.124)
   const valve=group(g)
   box(valve,iron,0,.92+r,0,.291,1.838,.668,.022)
   disc(valve,brass,0,0,0,r,.646)
   disc(valve,dark,0,0,.346,r*.415,.068)
   box(valve,brass,0,1.83+r,0,.389,.116,.762)
   return {move(t){
     rotor.rotation.z=t
     valve.position.y=e*sin(t)+sqrt((Ri+r+.008)**2-(e*cos(t))**2)
   },labels:[tag('偏心盘',rotor,e+.556,-.391,.359,-1),tag('升降挡板',valve,0,.338,.353)],metric:'挡板行程 '+round(2*e)}
 })

function splitRing(g,x,y,z,R,w,m,a=0){
   const p=group(g,x,y,z),v=asin(w/R)
   for(const b of [0,PI])sector(p,m,0,0,0,R-.011,0,b+v,PI+b-v,.457,.007)
   p.rotation.z=a
   return p
}
const retract=model(426,'活塞','双挡块伸缩叶片机','径向伸缩 → 连续回转',
 '两片滑板在转子槽里伸缩，经过左右两处突起时缩回。转到较宽的腔体，叶片又同时伸出。',
 '外壳内缘用光滑的双峰曲线表示。每片滑板的行程随当前方位变化，叶片端面距缸壁留有小间隙，避免在过渡段刮碰。',
 [range('收缩深度',.333,.69,.003,.621),range('叶片宽度',.084,.156,.003,.126)],(g,[d,w])=>{
   const h=-2.439,R=1.984,r=R-d-.084
   bench(g,h,5.756)
   post(g,0,0,h,-.904,.442)
   ring(g,dark,0,0,-.5,2.094,bore,.112)
   const radius=u=>R-d*cos(u)**4
   const s=new T.Shape()
   s.absarc(0,0,R+.139,0,TAU)
   s.holes.push(path(Array.from({length:180},(_,i)=>xy(0,0,radius(i*TAU/180),i*TAU/180)),true))
   plate(g,iron,s,0,0,0,.694,.013)
   for(const x of [-.961,.961])box(g,paint,x,h+.263,0,.371,.526,.529)
   apertures(g,1.295,.914,-.442)
   const p=group(g)
   ring(p,dark,0,0,-.308,r,bore,.112)
   const slot=asin((w/2+.026)/.345)
   for(const b of [0,PI]){
     const a=asin((w/2+.026)/(r-.009))
     const q=new T.Shape()
     q.absarc(0,0,r-.009,b+a,b+PI-a)
     q.absarc(0,0,.345,b+PI-slot,b+slot,true);q.closePath()
     plate(p,steel,q,0,0,0,.429,.009)
   }
   ring(p,brass,0,0,0,.313,bore,.586)
   const blades=[-1,1].map(()=>box(p,orange,0,0,0,.907,w,.422,.029))
   return {move(t){
     p.rotation.z=t
     blades.forEach((o,i)=>o.position.x=(2*i-1)*(radius(t)-.517))
   },labels:[tag('固定挡块',g,-R+.077,0,.35,-1),tag('滑板',blades[1],.233,0,.228)],metric:'每转经过两处挡块'}
 })

const radial=model(427,'活塞','偏轴径向滑片机','偏轴回转 → 滑片伸缩',
 '转子轴低于缸心。两片滑板穿过转子上的活动密封块，板端始终指向外壳的圆心。',
 '注意两枚铜色导套的姿态。它们会跟着转子走，也能在各自的孔里转向。滑板端点沿缸壁走一整圈，两片滑板相对缸心的夹角持续变化。',
 [range('轴线偏置',.171,.399,.003,.348),range('密封块半径',.205,.295,.003,.244)],(g,[e,r])=>{
   const R=1.97,h=-2.478,D=R-e-.033,b=D-r-.049
   bench(g,h,5.77,3.27)
   housing(g,R,h,-.515,-e);post(g,0,-e,h,-1.039,.517)
   apertures(g,.673,1.581)
   const p=group(g,0,-e)
   const s=new T.Shape();s.absarc(0,0,D,0,TAU)
   hole(s,0,0,.128)
   for(const i of [-1,1])hole(s,i*b,0,r+.019)
   plate(p,steel,s,0,0,-.242,.318,.009)
   ring(p,dark,0,0,.074,.286,bore,.351)
   const guides=[-1,1].map(i=>{
     const q=group(g)
     const a=asin(.072/(r-.007))
     for(const angle of [0,PI]){
       const part=new T.Shape()
       part.absarc(0,0,r-.008,angle+a,angle+PI-a)
       part.closePath()
       plate(q,brass,part,0,0,.007,.69,.006)
     }
     const blade=box(g,orange,0,0,.141,1.227,.108,.354,.029)
     return {i,q,blade}
   })
   return {move(t){
     p.rotation.z=t
     for(const {i,q,blade} of guides){
       const P=xy(0,-e,i*b,t),u=atan2(P[1],P[0])
       place(q,P,u);place(blade,xy(0,0,R-.637,u),u)
     }
   },labels:[tag('偏轴',p,0,0,.602,-1),tag('转向密封块',guides[1].q,0,.136,.358)]}
 })

const hose=model(428,'活塞','柔性衬套滚轮机','滚轮公转 → 柔性边界变形',
 '三根辐臂带着滚轮沿圆周移动。柔性衬套贴着滚轮外缘，把滚轮与外壳之间分成变化的空间。',
 '衬套用相邻滚轮的公切线和包角构成。圆周上相同位置到衬套的距离随着滚轮经过而改变。这个几何模型忽略了衬套张力和内部压力变化。',
 [range('滚轮数',3,6,1,3,' 个'),range('滚轮半径',.225,.396,.003,.345)],(g,[n,r])=>{
   const R=2,h=-2.533,D=R-r-.116
   bench(g,h,5.644)
   post(g,0,0,h,-.932,.569)
   housing(g,R,h,-.541)
   apertures(g,1.693,.362,-.469)
   const carrier=group(g)
   const wheels=[],route=[]
   for(let i=0;i<n;i++){
     const a=i*TAU/n,P=xy(0,0,D,a)
     const p=arm(carrier,orange,D,-.299,.182,.151,{flat:true})
     p.rotation.z=a
     pin(carrier,...P,-.412,.39)
     const q=group(carrier,...P)
     ring(q,steel,0,0,.069,r,bore,.481,.01)
     disc(q,brass,r*.73,0,.326,.041,.033,16)
     wheels.push(q)
     route.push([...P,r])
   }
   ring(carrier,iron,0,0,-.091,.279,bore,.629)
   band(carrier,route,.068,.476,.071)
   return {move(t){
     carrier.rotation.z=t
     for(const w of wheels)w.rotation.z=-(D/r+1)*t
   },labels:[tag('滚轮',wheels[0],0,0,.433),tag('弹性衬套',carrier,...xy(0,0,D*cos(PI/n)+r+.041,PI/n),.294,-1)]}
 })

const elliptical=model(429,'活塞','双椭圆转子机','双转子反转 → 逐腔输送',
 '上方进入的介质沿缸壁分成两路，由两只互相啮合的非圆转子带向下方。两轮瞬时转速不断变化。',
 '两条二叶节曲线保持固定轴距，齿沿弧长等分。用剖开的外壳观察齿槽经过进出口的位置，流点只表示绕行方向，未模拟实际密封与泄漏。',
 [range('轮廓偏差',6,16,1,13,'%'),pick('分齿数',['24 齿','32 齿'])],(g,[v,k])=>{
   const D=2.799,e=v/100,n=24+8*k,h=-2.389
   const curve=centerline(u=>D*.5*(1-e*e)/(1+e*cos(2*u)))
   const R=D/2*(1+e)+.781*curve.L/n/PI+.049
   bench(g,h,7.382)
   const rotors=[],jets=[]
   for(const i of [-1,1]){
     post(g,i*D/2,0,h,-.929,.365)
     const x=i*D/2
     rotors.push(lobed(g,x,0,0,curve,n,i<0?orange:steel,i<0?0:.5))
     const a=acos((D/2-.275)/R),b=i===1?PI:0
     sector(g,iron,x,0,0,R+.111,R,a+b,TAU-a+b,.654)
     sector(g,paint,x,0,-.411,R+.035,.128,acos(D/2/R)+b,TAU-acos(D/2/R)+b,.108)
     for(const u of [-1,1])box(g,dark,i*.324,u*(R+.121),0,.143,.936,.612)
     jets.push(flow(g,[[i*.113,R+.53,.065],[i*.137,1,.322],[x,R-.315,.377],[x+i*(R-.154),0,.377],[x,-R+.31,.389],[i*.113,-.928,.35],[i*.113,-R-.497,.065]],{count:13,r:.048}))
   }
   return {move(t){
     rotors[0].rotation.z=t
     rotors[1].rotation.z=PI/2-t+atan2(e*sin(2*t),1+e*cos(2*t))
     for(const jet of jets)jet(2*t)
   },labels:[tag('吸入端',g,0,R+.243,.361,-1),tag('从动转子',rotors[1],.361,0,.322)]}
 })
export default [eccentric,retract,radial,hose,elliptical]
