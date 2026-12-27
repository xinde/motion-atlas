import {T,PI,TAU,V,sin,cos,asin,acos,tan,atan2,abs,mod,hypot,sqrt,min,max,clamp,mix,smooth,xy,dist,angle,crossing,face,place,round,deg,model,range,pick,group,arm,post,bench,box,ball,strut,rodY,rodX,ring,sector,turned,slotted,pin,pulley,bore,disc,path,plate,polygon,hole,tube,mesh,slotPath,bolt,tag,brass,orange,dark,bright,steel,iron,paint,glass,water,teal,red,black} from '../lib/solid.js'
import {flow,socket,pipe,visual} from '../lib/flow.js'
import {barrel,diaphragm,bandY} from '../lib/pumps.js'
import {gear,meshAngle} from '../lib/gears.js'
import {cord} from '../lib/bands.js'
import {connecting} from '../lib/linkage.js'

const liquid=model([498,501],'量具','液柱压力计','压力差 → 液面高差',
 '两臂相通，左侧液面下降多少，等截面的右侧就上升多少。两侧上方的压力差可以从液面高差读出。',
 '普通压力计的一臂连待测介质，另一臂接大气。气压计的长管上端封闭，短管口受大气压力。模型用蓝色液体表示液柱，刻线表示相对高度，未给出绝对压强。',
 [pick('参照端',['大气侧开口','封闭长管']),range('波动幅度',.279,.957,.003,.681),range('两管间距',.811,1.546,.003,1.192)],(g,[vacuum,A,D])=>{
   const h=-3.068,R=D/2,Y=-1.786
   bench(g,h,4.667)
   box(g,dark,0,-.102,-.475,2.928,5.932,.223)
   for(const i of [-1,1])box(g,steel,i*1.408,-.131,-.331,.094,5.842,.158)
   for(let i=-6;i<=12;i++){
     const k=i%5===0
     box(g,k?brass:steel,R+.348,i*.191,-.353,k?.334:.147,k?.034:.021,.091,.004)
   }
   const path=Array.from({length:49},(_,i)=>[...xy(0,Y,R,PI+PI*i/48),0])
   pipe(g,path,.138)
   visual(pipe(g,path,.093,water))
   const columns=[]
   for(const i of [-1,1]){
     const t=i<0&&vacuum?.601:2.503
     bandY(g,glass,i*R,(Y+t)/2,0,.138,.11,t-Y)
     socket(g,i*R,t,0,.148)
     for(const y of [Y+.246,t-.289]){
       box(g,steel,i*R,y,-.229,.099,.092,.258)
       bandY(g,iron,i*R,y,0,.177,.139,.089)
     }
     columns.push(visual(rodY(g,water,i*R,0,0,.102,1)))
   }
   if(vacuum)rodY(g,iron,R,2.581,0,.154,.103)
   else pipe(g,[[-R,2.513,0],[-R-.096,2.724,0],[-R-.991,2.729,0]],.117,steel)
   return {move(t){
     const d=vacuum?.986+A*.412*sin(t):A*sin(t)
     for(const [j,o] of columns.entries()){
       const a=(2*j-1)*d+(vacuum?.174:.392)
       o.position.y=(Y+a)/2;o.scale.y=a-Y
     }
   },labels:[tag(vacuum?'开口端':'测压端',g,-R,vacuum?.609:2.55,.141,-1),tag(vacuum?'封闭端':'开口端',g,R,2.526,.152)],metric:'两臂等截面'}
 },{aliases:{498:'U 形管压力计',501:'液柱气压计'},presets:{501:[1,.483,.889]},keywords:'水银 气压表 压差计'})

const dial=model([499,500],'量具','弹性元件压力表','微小挠曲 → 指针偏转',
 '压力让弹性元件变形。连杆把位移传到扇形齿轮，再经小齿轮放大为指针转动。',
 '弯管式从弧顶固定，受压后弯管趋向伸直，两端逐渐分开。膜片式改用夹紧边缘的圆膜片，由中心的挠度带动连杆。刻度只表示运动范围，变形已放大显示。',
 [pick('感压元件',['弯曲弹簧管','圆形膜片']),range('变形幅度',.099,.219,.003,.189),pick('齿数比',['3 倍','2.5 倍'])],(g,[mem,A,k])=>{
    const N=k?30:36,n=12,D=.984,m=D*2/(N+n),C=[0,-D],h=mem?-3.676:-2.651
    bench(g,h,5.449,3.965)
    ring(g,dark,0,0,-.502,2.382,.13,.199)
    ring(g,steel,0,0,-.293,2.424,2.191,.358)
    post(g,0,0,h,mem?-1.743:-1.244,1.393,.076)
    pin(g,...C,-.56,1.174,.092)
    for(let i=0;i<=42;i++){
      const a=PI/2+(i-21)*.063
      const tick=group(g);tick.rotation.z=a
      box(tick,i%7?bright:brass,1.593,0,-.338,i%7?.108:.224,.022,.076,.005)
    }
    const big=gear(g,...C,.923,N,m,iron,{cut:i=>abs(i-N/4)<5.9,d:.177,detail:false,window:0})
    const small=gear(g,0,0,.923,n,m,brass,{d:.177,h:.085,window:0})
    const pointer=group(g,0,0,1.201)
    ring(pointer,dark,0,0,0,.139,.084,.117)
    polygon(pointer,orange,[[.105,.082],[1.497,0],[.105,-.082]],0,.067,[],.006)
    const r=.542,L=mem?1.651:1.167
    const point=x=>mem?[0,-2.661+x]:xy(0,-x,1.851+x,PI/2-2.859*1.851/(1.851+x))
    const crankAngle=x=>angle(C,crossing(C,point(x),r,L,1))
    const start=crankAngle(0),diff=crankAngle(A)-start
    const line=mem?null:cord(g,brass,.103,150)
    let skin,boss
    if(mem){
      skin=diaphragm(g,0,-2.821,0,1.319,brass,.171)
      bandY(g,iron,0,-2.859,0,1.447,1.322,.14)
      barrel(g,0,h+.39,0,1.331,.798)
      boss=rodY(g,steel,0,-2.778,0,.164,.225)
    }else{
      box(g,steel,0,2.101,-.078,.411,.286,.383)
      rodY(g,iron,0,2.331,0,.155,.637)
    }
    const links=(mem?[1]:[1,-1]).map((i,j)=>{
      const z=.253+.337*j
      const crank=arm(g,steel,r,z+.146,.143,.118,{bush:false,holes:[[0,0,.102],[r,0,.085]],flat:true})
      pin(crank,r,0,-.231,.079,.071,0)
      const link=connecting(g,orange,L,z,.149,{holes:[[0,0,.086],[L,0,.085]],flat:true})
      const end=pin(g,0,0,mem?.174:.114,z+.097,.072)
      return {i,crank,link,end}
    })
    return {move(t){
      const d=A*(1-cos(t))/2,a=crankAngle(d)
      if(mem){
        skin.lift(d);boss.position.y=-2.778+d
      }else{
        const R=1.851+d
        line.setPath(u=>[...xy(0,-d,R,PI/2+(2*u-1)*2.859*1.851/R),0])
      }
      for(const {i,crank,link,end} of links){
        const b=i>0?a:PI-a,P=point(d);P[0]*=i
        place(crank,C,b);face(link,P,xy(...C,r,b));place(end,P)
      }
      big.rotation.z=a-start
      small.rotation.z=meshAngle(big.rotation.z,N,n,PI/2)
      pointer.rotation.z=PI/2-(a-start-diff/2)*N/n
    },labels:[tag('指针',pointer,1.013,0,.064),tag(mem?'膜片':'弹簧管',g,mem?-.939:-1.975,mem?-2.871:-.244,.088,-1)],metric:'满程偏转约 '+round(abs(diff)*N/n/deg,1)+'°'}
 },{presets:{500:[1,.204,0]},aliases:{499:'波登管压力表',500:'膜片式压力表'},keywords:'弹簧管 压力计 波登管'})
export default [liquid,dial]
