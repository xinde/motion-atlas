import {T,PI,TAU,hole,plate,sin,cos,asin,acos,atan2,abs,sqrt,hypot,min,max,mod,floor,round,deg,xy,angle,dist,face,place,crossing,group,model,pick,range,bench,post,pulley,bore,arm,pin,slotted,ring,disc,rodX,rodY,box,guide,tag,orange,steel,dark,paint,iron,bright,brass,bolt} from '../lib/solid.js'
import {crankDisk,connecting,rail,Xguide,Yguide} from '../lib/linkage.js'
import {groovedDisk} from '../lib/cam.js'
import {gear,meshAngle} from '../lib/gears.js'
function pad(g,h,x,w,z=1.069){
  const slide=group(g)
  box(slide,orange,0,0,z,.622,.444,.393)
  pin(slide,0,0,z-.625,z-.202,.1,-1)
  box(g,iron,x,-.341,z,w,.217,.647)
  for(const i of [-1,1])box(g,dark,x+(w*.5-.194)*i,(h-.433)/2,z,.304,-h-.433,.62)
  return slide
}

const lost=model(166,'连杆','空行程连杆','连续旋转 → 两端停歇',
 '长圆孔比曲柄销宽出一段。曲柄反转推力时，销先在孔里走空程，滑块要等到另一侧接触才移动。',
 '把槽内余量调大，观察两端停留时间怎样增加。曲柄回转半径不变时，有效行程会相应缩短。假设滑块在失去驱动时由摩擦保持原位。',
 [range('曲柄半径',.651,1.19,.001,.936),range('槽内余量',.075,.993,.003,.624)],(g,[r,s])=>{
   const h=-1.846,A=[-2.086,0],L=3.912
   bench(g,h,8.243,3.186)
   const wheel=crankDisk(g,A,r,h,-.173,.994)
   const rod=slotted(g,steel,L+s,.569,.216,.19,L,L+s,.122)
   const slide=pad(g,h,A[0]+L+s/2,3.48)
   return {move(t){
     wheel.rotation.z=t
     const p=xy(...A,r,t)
     const x=mod(t)<=PI?min(A[0]+r+L,p[0]+sqrt((L+s)**2-p[1]**2)):max(A[0]-r+L+s,p[0]+sqrt(L**2-p[1]**2))
     place(slide,[x,0]);face(rod,[x,0],p)
   },labels:[tag('空程槽',rod,L+s*.5,0,.123,-1),tag('滑块',slide,0,0,1.282)],metric:'有效行程 '+round(2*r-s,3)}
 },{keywords:'间隙 砖机 空走 失动'})

const oneStroke=model(175,'连杆','一程一转曲柄','直线往复 ⇄ 倍频旋转',
 '滑道偏在曲柄一侧。每次连杆到达水平极限，就转到另一边，一次完整往复对应两圈曲柄。',
 '连杆长度等于偏置与曲柄半径之和，最远位置恰好能水平伸直。模型在这个特殊位置连续切换两条装配支路，实际经过时需要惯性或额外导向。',
 [range('曲柄半径',.427,.864,.001,.614),range('导轨偏距',1.84,2.783,.001,2.32)],(g,[r,d])=>{
    const x=-d*.5,L=r+d,H=2*sqrt(r*(d+r))+r+.435,h=-H-.173
    bench(g,h,d+3.91,3.308)
    const disk=crankDisk(g,[x,0],r,h,-.192,.982)
    const rod=connecting(g,steel,L,.586)
    const slide=group(g)
    box(slide,orange,0,0,0,.328,.568,.361)
    pin(slide,0,0,.175,.793)
    for(const side of [-1,1])box(g,iron,-x+side*.283,0,0,.206,2*H+.381,.423)
    return {move(t){
      const a=2*t,p=xy(x,0,r,a)
      const q=[-x,p[1]+2*sqrt(r*(d+r*sin(t)**2))*cos(t)]
      disk.rotation.z=a;place(slide,q);face(rod,p,q)
    },labels:[tag('曲柄',disk,r,0,1.066,-1),tag('滑座',slide,0,0,.874)],metric:'每次往复 · 曲柄 2 圈'}
 })

const radius=model(178,'连杆','偏心环槽曲柄','等速回转 → 变速往复',
 '长槽曲柄扫过一个固定圆环。销轴同时受两条槽约束，因而到驱动轴的距离不断变化。',
 '固定环槽的圆心在驱动轴上方。拨销是曲柄射线与槽圆的交点，靠近下方时，实际曲柄半径变短，水平滑块随之改变速度。',
 [range('偏心量',.279,.767,.001,.584),range('圆槽半径',1.284,1.593,.003,1.401)],
 (g,[e,R])=>{
    const x=-2.096,y=-e,h=-3.708,L=4.236
    bench(g,h,9.257,4.222)
    post(g,x,y,h,-1.081,.756)
    box(g,paint,x,-.937,-.664,.315,2.27,.179)
    ring(g,iron,x,0,0,R+.387,R+.124,.343)
    
    // Place the spindle opening at the actual eccentric shaft.
    
    const s=new T.Shape()
    s.absarc(0,0,R-.141,0,TAU)
    hole(s,0,y,.132)
    plate(g,dark,s,x,0,0,.34,.014)
    const back=new T.Shape();back.absarc(0,0,R+.283,0,TAU);hole(back,0,y,.131)
    plate(g,steel,back,x,0,-.274,.192,.009)
    const main=slotted(g,orange,R+e+.137,.44,.214,.173,R-e-.078,R+e+.055,.124)
    const bolt=pin(g,0,0,-.164,1.097)
    const link=connecting(g,steel,L,.918)
    const slider=pad(g,h,x+L,4.163,1.433)
    return {move(t){
      const r=e*sin(t)+sqrt(R*R-(e*cos(t))**2),p=xy(x,y,r,t),q=[p[0]+sqrt(L*L-p[1]**2),0]
      place(main,[x,y],t);place(bolt,p);face(link,p,q);place(slider,q)
    },labels:[tag('固定圆槽',g,x-R,0,.183,-1),tag('滑销',bolt,0,0,1.159)],metric:'半径变化量 '+round(2*e)}
 })

const shaped=model([146,354],'连杆','闭槽横头机构','旋转运动 → 直线往复',
 '曲柄销在封闭的槽里循环移动，槽形决定滑框上升和下降时的速度。',
 '把滑框的预期位移从圆形销轨迹中减去，就是销相对滑框的轨迹。沿它开槽，可以定制往复规律。图 354 接近等速往复，转折点经过圆滑处理。',
 [pick('位移规律',['正弦','近似等速']),range('曲柄半径',.891,1.521,.005,1.221)],
 (g,[k,r])=>{
    const h=-3.836,y=-.297
    bench(g,h,6.286,3.657)
    const wheel=crankDisk(g,[0,y],r,h,-.378,.891)
    const travel=t=>r*.614*(k?asin(.938*sin(t))/asin(.938):sin(t))
    const pts=Array.from({length:370},(_,i)=>{
      const t=TAU*i/370
      return [r*cos(t),r*sin(t)-travel(t)]
    })
    const slide=group(g)
    // Both lips sit in front of the pin's shoulder, the retaining plate
    // covers the gap from the opposite face only.
    const ringPart=groovedDisk(slide,0,0,.362,r+.351,pts,.119,.243)
    const back=ringPart.children[2];ringPart.remove(back);back.geometry.dispose()
    for(const i of [0,1])ringPart.children[i].scale.y=1
    box(slide,steel,0,0,.756,.177,2*(r+.345),.171)
    box(slide,steel,0,0,.554,.178,.378,.172)
    for(const i of [-1,1])box(slide,iron,0,(r+.232)*i,.573,.223,.166,.223)
    for(const i of [-1,1]){
      rodY(slide,bright,i*(r+.682),0,.381,.092,4.691)
      box(slide,iron,i*(r+.437),0,.378,.514,.219,.224)
      Yguide(g,i*(r+.682),-1.725,h,.381,i)
    }
    return {move(t){wheel.rotation.z=t;slide.position.y=y+travel(t)},
      labels:[tag('槽框',slide,-r,.251,.495,-1),tag('曲柄销',wheel,r,0,1.034)],metric:'行程 '+round(1.228*r)}
  },{aliases:{146:'闭槽滑框',354:'匀速槽形横头'},presets:{354:[1,1.311]}})

const duplex=model([168,169],'连杆','复合曲柄机构','短曲柄回转 → 变力臂传动',
 '中央定长曲柄驱动一根长杆，右端在直线上滑动，左端绕着主轴走近似椭圆的轨迹。',
 '图 168 将长杆左端的销嵌入主曲柄槽。图 169 改用短连杆连接主曲柄，形成不同的传动角。沿主轴方向观察两种约束的区别。',
 [pick('左端连接',['滑槽','连杆']),range('短曲柄半径',.513,.834,.003,.678)],
 (g,[k,r])=>{
    const h=-2.31,d=2.509,L=d*2
    bench(g,h,8.963,3.628)
    post(g,0,0,h,-1.162,.357);post(g,-d,0,h,-1.147,.317)
    const short=connecting(g,orange,r,0)
    pin(short,r,0,-.117,.87)
    const beam=connecting(g,steel,L,.676,.179,{holes:[[0,0,bore],[d,0,bore],[L,0,bore]],flat:true})
    pin(beam,0,0,-.85,.106);pin(beam,L,0,-.786,.106)
    const main=k?connecting(g,iron,1.082,0):slotted(g,iron,1.953,0,.21,.172,.38,1.867,.122)
    const end=k?connecting(g,brass,1.016,.348):null
    if(k)pin(main,1.082,0,-.1,.458)
    const carriage=group(g)
    box(carriage,orange,0,0,-.386,.563,.393,.54)
    box(g,iron,d,-.305,-.386,2.967,.196,.73)
    for(const i of [-1,1])box(g,paint,d+i*1.23,-1.344,-.386,.346,1.933,.533)
    return {move(t){
       const q=xy(0,0,r,t),dx=sqrt(d*d-q[1]**2)
       const p=[q[0]-dx,2*q[1]],s=[q[0]+dx,0],P=[-d,0]
       short.rotation.z=t;face(beam,p,s);place(carriage,s)
       const v=k?crossing(P,p,1.082,1.016):p
       face(main,P,v)
       if(end)face(end,v,p)
    },labels:[tag('主曲柄',main,.746,0,.115,-1),tag('短曲柄',short,r,0,.946)]}
 },{aliases:{168:'复合滑槽曲柄',169:'复合连杆曲柄'},presets:{169:[1,.678]}})
export default [lost,oneStroke,radius,shaped,duplex]

