import {T,hole,plate,PI,TAU,cos,sin,sqrt,asin,atan2,acos,max,min,abs,hypot,xy,clamp,mod,mix,place,face,angle,dist,deg,group,bench,post,pin,model,range,pick,round,tag,arm,slotted,pulley,ring,disc,box,sector,bolt,coil,rodY,bore,iron,steel,brass,dark,orange,bright,paint} from '../lib/solid.js'
import {gear} from '../lib/gears.js'
import {ratchet,ratchetPawl} from '../lib/ratchet.js'
import {screw} from '../lib/helix.js'
import {lateral} from '../lib/bevel.js'
import {bearing} from '../lib/transmission.js'

const counter=model([65,70,71],'间歇','拨销分度计数器','连续旋转 → 逐格计数',
 '主动盘每转一周，拨销推过一根圆柱销。止动件在两次拨动之间限制计数盘的位置。',
 '观察拨销进入和退出工作区的时刻。图 65 用止动臂，图 70 和 71 将止动轮缘布置在销列的不同位置。示例在接合前后加了短暂的退销行程，便于分辨接触点。',
 [range('计数盘销数',9,12,1,12,' 个'),pick('止动方式',['止动臂','外挡圈','内挡圈'])],(g,[n,k])=>{
    const R=1.231,r=1.694,D=r+R-.069,x=-D*.5,X=D*.5,y=0,h=-2.27,a=PI/n
    const beta=asin(D*sin(a)/r)-a,e=.209
    function contact(t){
      const b=r*sin(t),c=D-r*cos(t),d=hypot(b,c)
      return PI-atan2(b,c)-acos(clamp((d*d+R*R-e*e)/(2*d*R),-1,1))
    }
    bench(g,h,7.491,3.521)
    post(g,x,0,h,-1.344,-.331)
    post(g,X,0,h,-1.28,.654)
    const A=group(g,x,0,-.641),plateA=new T.Shape()
    plateA.absarc(0,0,r+.218,0,TAU)
    hole(plateA,0,0,.141);hole(plateA,r,0,.168)
    for(let i=0;i<6;i++)hole(plateA,1.008*cos(i*PI/3),1.008*sin(i*PI/3),.358)
    plate(A,orange,plateA,0,0,0,.36,.016)
    const B=pulley(g,X,0,.417,R+.209,steel,.297)
    const peg=group(A,r,0,0)
    disc(peg,bright,0,0,0,.133,.513)
    for(let i=0;i<n;i++){
      const p=xy(0,0,R,TAU*i/n)
      disc(B,brass,...p,-.361,.068,.516)
      disc(B,dark,...p,-.623,.064,.013,18)
    }
    const atRest=Array.from({length:n},(_,i)=>{
      const a=contact(-beta)+TAU*i/n
      return hypot(D+R*cos(a),R*sin(a))
    }).sort((a,b)=>a-b)
    const lock=k===2?atRest[0]+.091:atRest[0]-.092
    if(k){
      sector(A,dark,0,0,.407,lock+.013,lock-.013,1.392,TAU-1.392,.467,.003)
    }
    const L=arm(g,iron,1.24,.921,.163,.127,{bush:false})
    place(L,[-.374,-1.951],.68)
    if(k===0){
      post(g,-.374,-1.951,h,.479,1.053,.104,.198,.218)
      pin(L,1.24,0,-.147,.106,.09)
    }else g.remove(L)
    return {move(t){
       const u=mod(t+PI)-PI,N=floorTurn(t+PI),ab=abs(u),live=ab<=beta
       const w=live?u:Math.sign(u)*(beta+max(0,ab-beta-.154)*(PI-beta)/(PI-beta-.154))
       A.rotation.z=w
       peg.position.z=.099+.362*clamp(1-(ab-beta)/.154,0,1)
       B.rotation.z=contact(clamp(w,-beta,beta))-N*2*a
       L.rotation.z=.701-.594*clamp((beta+.53-ab)*4,0,1)
    },labels:[tag('拨销',peg,0,0,.271,-1),tag('计数盘',B,0,0,.364)],metric:'每圈计数 1 格 · '+round(360/n,2)+'°'}
 },{aliases:{65:'拨杆止动计数器',70:'外挡圈计数器',71:'内挡圈计数器'},presets:{70:[11,1],71:[10,2]},angle:353})
const floorTurn=t=>Math.floor(t/TAU)

const jump=model([64,66,67],'间歇','越心跳动机构','蜗轮慢转 → 突跳停歇',
 '蜗轮缓慢带动套筒。压簧或配重越过临界位置，套筒便向前跳转，在原地等待拨销追上。',
 '缓慢转动相位，留意蜗轮与跳动件角度之差。图 64 用凸轮和弹力，66 与 67 分别利用摆臂配重和偏重块。为了看清蓄力与释放，进度条表示蜗轮转过的一周，跳转时长采用设定的比例。',
 [pick('越心件',['弹簧凸轮','摆臂配重','半圆配重']),range('跳转角度',64,147,1,104,'°'),range('释放时间',4,19,1,9,'%')],
 (g,[k,jump,d])=>{
    const R=1.423,n=26,m=2*R/n,r=.441,y=.172,h=-2.558
    bench(g,h,5.966,3.775)
    post(g,0,y,h,-1.327,1.116)
    const wheel=gear(g,0,y,-.458,n,m,iron,{helix:-.371*m/(2*r*R),width:.196,add:.711})
    const axis=lateral(g)
    const worm=screw(axis,brass,0,y-R-r,-.0,r-1.184*m,r+.657*m,m*PI,3.35,{phase:PI/2,h:bore,width:.222,top:.08})
    axis.position.z=-.458
    pin(axis,0,y-R-r,-2.746,2.746)
    for(const i of [-1,1]){
      const p=group(g,0,0,-.458);bearing(p,2.309*i,y-R-r,h)
    }
    const out=group(g,0,y,.553)
    const A=jump*deg,f=d*.01
    sector(out,dark,0,0,-.357,.711,.314,0,TAU-A-.341,.317,.009)
    disc(wheel,brass,.51*cos(.157),-.51*sin(.157),.517,.069,.614)
    ring(out,iron,0,0,-.105,.313,bore,.242)
    if(k===1){
      const a=arm(out,orange,1.359,0,.231,.18,{holes:[[0,0,bore]]})
      ballEnd(a)
    }else if(k===2){
      sector(out,orange,0,0,0,1.365,.226,-PI/2,PI/2,.239)
    }else{
      const s=new T.Shape();s.absarc(.396,0,.745,0,TAU);hole(s,0,0,.129);hole(s,.396,0,.129);plate(out,orange,s,0,0,0,.215,.008)
      const bar=arm(out,orange,.396,.291,.18,.118,{bush:false})
      pin(out,.396,0,-.138,.423)
    }
    const shoe=group(g,0,0,.553)
    const spring=coil(g,brass,[0,.74,.553],[0,1.859,.553],.092,.019)
    if(!k){
      box(g,dark,-1.864,-.161,.558,.251,4.779,.221)
      box(g,steel,-.875,2.101,.558,2.03,.229,.247)
      box(shoe,steel,0,.061,0,1.501,.122,.242)
    }else g.remove(spring)
    return {move(t){
      const u=mod(t)/TAU,p=(1-f-A/TAU),beta=u<=p?t:u<=p+f?t+A*(u-p)/f:t+TAU*(1-u)
      wheel.rotation.z=t+PI/2+PI/n
      worm.rotation.z=-t*n
      out.rotation.z=beta+PI/2+PI/n
      if(!k){
        shoe.position.y=y+.762+.396*sin(out.rotation.z)
        spring.join([0,shoe.position.y+.165,.553],[0,1.951,.553])
      }
    },labels:[tag('蜗杆',worm,0,0,0,-1,1),tag(k?'配重':'跳动凸轮',out,k?.876:.631,0,.137)],
    metric:'突跳角 '+jump+'° · 停歇 '+round(jump/3.6,1)+'%'}
 },{aliases:{64:'压簧凸轮跳动',66:'摆臂配重跳动',67:'偏重块跳动'},presets:{66:[1,116,7],67:[2,125,8]}})
function ballEnd(a){disc(a,brass,1.359,0,0,.331,.389)}

const drop=model([63,76],'间歇','拨钉跳齿计数器','拨钉经过 → 棘轮步进',
 '右盘上的拨钉依次抬起拨杆。拨钉离开后，回位机构使棘轮向前跳一齿。',
 '主动盘可以安装多根拨钉，计数轮每次只推进一个齿距。图 63 用弹簧快速释放，图 76 依靠自重回落。为展示传动次序，把弹性回弹和自由下落换成两种规定的回程曲线。',
 [range('拨钉数',1,4,1,3,' 根'),range('棘轮齿数',14,23,1,18,' 齿'),pick('回位',['弹簧','配重'])],(g,[k,n,mode])=>{
   const x=-1.595,X=1.606,h=-2.181,R=1.394,s=TAU/n
   bench(g,h,7.206,3.086)
   post(g,x,0,h,-.779,.751);post(g,X,0,h,-.899,-.011)
   const w=ratchet(g,x,0,0,R,n,iron)
   const wheel=pulley(g,X,0,-.338,1.221,orange,.402,4)
   for(let j=0;j<k;j++){
     const a=TAU*j/k
     disc(wheel,brass,1.029*cos(a),1.029*sin(a),.347,.108,.321)
   }
   const p=ratchetPawl(g,w,0,brass)
   const bar=arm(g,steel,2.406,.519,.188,.154,{bush:false})
   bar.position.x=x
   disc(bar,iron,R+.164,0,-.13,.08,.318)
   disc(bar,dark,2.406,0,-.134,.173,.232)
   const stand=group(g,x,0,.555)
   const back=arm(bar,iron,.917,.007,.164,.139,{bush:false})
   back.rotation.z=PI
   if(mode)disc(back,brass,.917,0,0,.266,.274)
   else{
     box(stand,paint,-.887,-1.762,-.028,.278,.83,.241)
   }
   const spring=mode?null:coil(g,brass,[x-.915,-1.31,.554],[x-.915,.103,.554],.104,.014,10)
   return {move(t){
     const u=mod(k*(t-PI))/TAU,whole=floorTurn(k*(t-PI)),end=mode?.423:.245
     const rise=u<.109?0:u<end?.5-.5*cos(PI*(u-.109)/(end-.109)):1
     const fall=u>.793?.5-.5*cos(PI*(u-.793)/.207):0
     const a=s*(rise-fall),out=s*(whole+rise)
     wheel.rotation.z=t
     p.set(a,out);w.rotation.z=out;bar.rotation.z=p.rotation.z
     if(spring)spring.join([x-.887,-1.312,.554],[x-.917*cos(bar.rotation.z),-.917*sin(bar.rotation.z)-.211,.554])
   },labels:[tag('拨钉盘',wheel,0,0,.36),tag('计数棘轮',w,0,0,.211,-1)],metric:'主动盘每转计 '+k+' 次'}
 },{angle:49,aliases:{63:'弹簧跳齿计数器',76:'重力拨杆计数器'},presets:{76:[1,18,1]}})
export default [jump,counter,drop]

