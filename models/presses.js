import {T,PI,TAU,sin,cos,sqrt,atan2,hypot,asin,min,max,xy,crossing,face,place,angle,dist,round,deg,group,bench,post,pin,arm,bore,box,ball,ring,disc,rodY,rodX,strut,sector,guide,bolt,pulley,steel,dark,brass,iron,orange,bright,paint,model,range,pick,tag} from '../lib/solid.js'
import {gear,annulus,meshAngle} from '../lib/gears.js'
import {gearbox} from '../lib/bevel.js'
import {connecting,Yguide} from '../lib/linkage.js'

const jaws=model(120,'夹持','内外齿夹钳','转动输入 → 双向夹紧',
 '两只小齿轮同轴转动。一只驱动外齿，另一只驱动内齿，使两片钳口同时向内或向外摆动。',
 '切到侧面比较两只小齿轮所处的平面。选用不同齿数，使两条传动路线的速比大小相等而方向相反。为看清啮合，模型保留了完整齿圈。',
 [range('输入摆角',27,105,1,72,'°'),range('钳臂长度',1.758,2.687,.001,2.318)],
 (g,[a,L])=>{
   const D=1.436,h=-2.741,y=-.178,n=12,N=48
   bench(g,h,5.621,4.31)
   post(g,0,y,h,-1.726,1.448)
   post(g,0,y-D,h,-1.169,.788)
   const big=gear(g,0,y,-.69,N,2*D/(N+n),steel)
   const outside=gear(g,0,y-D,-.69,n,2*D/(N+n),orange)
   const rim=annulus(g,0,y,.231,N,2*D/(N-n),dark)
   const inside=gear(g,0,y-D,.231,n,2*D/(N-n),orange)
   ring(g,bright,0,y-D,-.204,.171,bore,.466)
   ring(big,steel,0,0,.906,.162,bore,1.86)
   const bracket=arm(rim,iron,2.026,.393,.303,.167,{holes:[[0,0,.184]],bush:false,flat:true})
   bracket.rotation.z=0
   ring(rim,iron,0,0,.546,.27,.18,.261)
   box(rim,dark,2.042,0,.239,.157,.243,.236)
   const pair=[-1,1].map((sign,i)=>{
     const z=i?.947:1.237
     const root=group(g,0,y,z)
     const body=arm(root,i?iron:steel,L,0,.249,.151,{bush:false,holes:[[0,0,i?.18:bore],[L,0,bore]]})
     const tip=box(root,brass,L,.189*sign,0,.381,.477,.296)
     pin(root,L,0,-.094,.102)
     return root
   })
   return {move(t){
     const f=(1-cos(t))*.5*a*deg
     outside.rotation.z=inside.rotation.z=f
     big.rotation.z=PI/N-f*n/N;rim.rotation.z=PI/N+f*n/N
     pair[0].rotation.z=PI/2+.786-f*n/N
     pair[1].rotation.z=PI/2-.786+f*n/N
   },labels:[tag('左钳臂',pair[0],L,0,.145,-1),tag('同轴小轮',inside,0,0,.634,1,1)],metric:'单侧摆角 '+round(a*n/N)+'°'}
 })

const screwless=model(132,'夹持','斜杆转盘压机','短程回转 → 轴向压紧',
 '两根斜杆夹在圆盘之间。转动上盘，斜杆逐渐立起，把下盘向下推。',
 '两杆等长，下盘的导向件阻止它跟转。接近直立时，上盘继续旋转较大角度，下盘也只再移动一点。观察接近终点时的位移变化。',
 [range('最大偏转',46,113,1,92,'°'),range('铰点半径',.627,1.162,.005,.952)],
 (g,[a,r])=>{
    const L=2.529,y=1.391,h=-2.273
    bench(g,h,5.639,3.726)
    const upper=gearbox(g,0,y),top=group(upper),bottom=gearbox(g)
    disc(top,orange,0,0,.226,1.42,.322)
    rodY(top,orange,0,1.337,.251,.098,.731)
    ball(top,dark,0,1.689,.251,.143)
    disc(bottom,steel,0,0,-.239,1.45,.301)
    disc(bottom,dark,0,0,-.543,.818,.339)
    for(const i of [-1,1]){
      rodY(g,bright,i*1.942,.119,0,.112,4.782)
      ring(bottom,iron,i*1.942,0,-.276,.246,.132,.517).rotation.x=0
      box(bottom,dark,i*1.516,0,-.273,.612,.34,.209)
      if(i>0)disc(top,iron,0,0,.51,.262,.246)
      ball(top,i>0?steel:brass,i*r,0,-.056,.183)
      ball(bottom,iron,i*r,0,.062,.183)
    }
    box(g,paint,0,2.276,0,4.576,.495,.758)
    box(g,iron,0,-2.131,0,2.792,.281,1.716)
    const links=[1,-1].map(i=>strut(g,i===1?iron:brass,[0,0,0],[0,1,0],.077))
    const separation=u=>sqrt(L*L-4*r*r*sin(u/2)**2)
    return {move(t){
      const u=a*deg*(1+cos(t))/2+.035
      top.rotation.z=u
      bottom.position.y=y-separation(u)-.118
      for(let j=0;j<2;j++){
        const X=j?-r:r
        const ax=X*cos(u),az=-X*sin(u),d=.185/L,H=separation(u)
        links[j].join([ax+(X-ax)*d,y-.056-d*H,az*(1-d)],[X+(ax-X)*d,bottom.position.y+.062+d*H,az*d])
      }
    },labels:[tag('回转盘',top,0,1,.408,-1),tag('压盘',bottom,1,0,-.118,1,1)],metric:'压紧行程 '+round(L-separation(a*deg))}
 })

const sectorPress=model(133,'夹持','扇齿压机','手柄转动 → 压板升降',
 '手柄带动小齿轮，啮合的扇齿轮通过偏心铰点推动压板。',
 '调节铰点到扇齿轮轴心的距离，观察同样的手柄转角下压板移动多少。这里把框架一侧敞开，便于查看连杆。',
 [range('偏心距',.467,.998,.003,.737),range('手柄摆角',75,155,1,126,'°')],
 (g,[r,a])=>{
   const m=.101,n=14,N=30,D=m*(n+N)/2,P=[-.447,-1.049],U=xy(...P,D,.34),h=-2.996
   bench(g,h,6.338,3.57)
   for(const v of [P,U])post(g,...v,h,-.855,.682)
   const gearOut=gear(g,...P,0,N,m,iron,{window:0,cut:i=>min(i,N-i)<7})
   const input=gear(g,...U,0,n,m,orange,{window:0})
   const handle=connecting(input,steel,.884,.421,.161)
   pin(handle,.884,0,-.12,.839)
   pin(gearOut,r,0,.188,1.006)
   const rod=connecting(g,steel,3.227,.883)
   const plate=group(g)
   box(plate,orange,0,0,.274,2.74,.382,.787)
   pin(plate,0,0,.659,1.009)
   for(const i of [-1,1]){
     const x=P[0]+i*1.373
     rodY(g,bright,x,.042,1.621,.102,6.07)
     const q=ring(plate,iron,i*1.373,0,1.621,.209,bore,.456,.012)
     q.rotation.x=PI/2
     box(plate,iron,i*1.251,0,1.036,.173,.194,.884)
   }
   return {move(t){
     const u=a*deg*sin(t)*n/N
     gearOut.rotation.z=u;input.rotation.z=meshAngle(u,N,n,.34)
     const p=xy(...P,r,u),q=[P[0],p[1]+sqrt(3.227**2-(p[0]-P[0])**2)]
     face(rod,p,q);place(plate,q)
   },labels:[tag('扇齿轮',gearOut,.757,.273,.213,-1),tag('手柄',handle,.89,0,.757)]}
 })

const knee=model([140,164],'连杆','肘节增力机构','角位移 → 压杆推移',
 '两根短杆像膝盖一样弯曲。将它们推向共线，压杆接近行程末端时移动得越来越慢。',
 '肘节越接近伸直，相同的横向位移换来的轴向位移越小。图 140 从侧面推肘部，图 164 用手柄直接摆动上连杆。这里只展示位移关系，避开完全共线的奇异位置。',
 [range('短杆长度',1.169,1.619,.005,1.389),range('最小折角',4,29,1,8,'°'),pick('输入方式',['侧推','手柄'])],
 (g,[L,a,k])=>{
   const A=[-.656,1.949],Y=A[1]-2*L*cos(a*deg),h=Y-2.235
   bench(g,h,6.046,3.548)
   post(g,...A,h,-.878,.618)
   const top=connecting(g,orange,L,0,.203),bottom=connecting(g,steel,L,.298,.189)
   pin(top,L,0,-.132,.851)
   if(k){
      const lever=arm(top,iron,2.281,.436,.162,.142,{bush:false})
      lever.rotation.z=PI/2
      disc(lever,orange,2.281,0,.036,.19,.386)
   }
   const bar=connecting(g,iron,2.491,.745)
   const runner=group(g)
   if(k){g.remove(bar);g.remove(runner)}
   else{
     pin(runner,0,0,.512,.883)
     box(runner,orange,1.051,0,.417,2.379,.181,.184)
     guide(g,2.284,1.004,.417,.367,.233,.234)
     box(g,dark,2.284,(h+.807)/2,.417,.296,.807-h,.461)
   }
   const punch=group(g)
   rodY(punch,bright,0,-1.012,.704,.112,2.085)
   rodY(punch,dark,0,-2.058,.704,.231,.112)
   disc(punch,iron,0,0,.67,.221,.305)
   pin(punch,0,0,.151,.526,.105,-1)
   Yguide(g,A[0],Y-.572,h,.704,-1)
   return {move(t){
     const u=(a+(49-a)*(1+cos(t))*.5)*deg
     const P=xy(...A,L,-PI/2-u),B=[A[0],A[1]-2*L*cos(u)]
     face(top,A,P);face(bottom,P,B);place(punch,B)
     if(!k){
       const Q=[P[0]+sqrt(2.491**2-(1.004-P[1])**2),1.004]
       face(bar,P,Q);place(runner,Q)
     }
   },labels:[tag('肘节',top,L,0,.932,-1),tag('冲杆',punch,0,-.773,.823,1,1)],metric:'行程 '+round(2*L*(cos(a*deg)-cos(49*deg)))}
 },{aliases:{140:'侧推肘节冲压机',164:'手柄肘节压机'},presets:{164:[1.389,8,1]}})
export default [jaws,screwless,sectorPress,knee]

