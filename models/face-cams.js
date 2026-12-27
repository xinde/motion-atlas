import {T,PI,TAU,deg,cos,sin,sqrt,atan2,acos,asin,abs,hypot,min,max,mod,floor,xy,group,place,face,arm,ring,rodY,rodX,box,plate,hole,path,disc,bolt,sector,bench,post,pin,bore,pulley,slotted,guide,tag,model,range,pick,round,orange,steel,iron,dark,bright,brass,paint} from '../lib/solid.js'
import {groovedDisk,cam,polar,rollerHeight,roller} from '../lib/cam.js'
import {scroll} from '../lib/helix.js'
const rotate=(p,t)=>[p[0]*cos(t)-p[1]*sin(t),p[0]*sin(t)+p[1]*cos(t)]

const heart=model([96,97],'凸轮','心形凸轮','匀速旋转 → 往复推移',
  '随着心形轮廓的半径增大，滚子向外移动。过了最远点，滚子沿另一侧回到起点。',
  '沿径向均匀改变半径，可以让往程与回程的大部分区间保持近似匀速。尖角处做了圆滑过渡。槽式结构从内外两侧约束滚子，外缘结构则需靠外力保持接触。',
  [pick('约束',['外缘','闭合槽']),range('升程',.47,1.23,.01,1.06)],
  (g,[k,h])=>{
    const x=-1.016,b=-2.432,R=.719,q=.129
    const law=a=>R+h*(acos(.971*cos(a))-acos(.971))/(PI-2*acos(.971))
    const pts=polar(law,384)
    bench(g,b,6.945,3.115)
    post(g,x,0,b,-.827,.326)
    const disk=k?groovedDisk(g,x,0,0,R+h+.365,pts,q+.013):cam(g,x,0,0,pts)
    const slide=group(g),roll=roller(slide,0,0,.042,q)
    pin(slide,0,0,-.092,.614,.056)
    box(slide,steel,1.331,0,.456,2.881,.218,.166)
    box(slide,orange,2.829,0,.456,.109,.382,.317)
    guide(g,1.817,0,.456,.54,.248,.191)
    box(g,paint,1.817,b/2-.104,.456,.516,-b-.208,.51)
    return {move(t){
      disk.rotation.z=t
      slide.position.x=x+(k?law(t):rollerHeight(pts,t+PI/2,0,q))
      roll.rotation.z=k?-t:-t*(R+.5*h)/q
    },labels:[tag('心形轮',disk,-.997,0,.221,-1),tag('滚子',slide,0,0,.698)],metric:'名义升程 '+round(h)}
  },{aliases:{96:'心形外凸轮',97:'心形槽凸轮'},presets:{97:[1,1.06]},angle:127})

const swing=model([98,281],'凸轮','闭槽摇杆机构','连续旋转 → 变速摆动',
 '滚销在闭合曲槽里运动。让曲槽跟着圆盘转，或让曲槽跟着摇杆摆，观察两种约束。',
 '先规定摇杆的摆角随输入相位如何变化，再把销的位置换算到开槽件的局部坐标中，便得到封闭的槽线。这两种结构把销与槽分别安装在相反的零件上。',
 [pick('开槽件',['摇杆','圆盘']),range('摆动半角',5,13,1,9,'°'),range('每圈摆动',1,2,1,1,' 次')],
 (g,[mode,a,n])=>{
   const x=-.658,q=.093,y=0,D=2.216,R=.981,h=-2.489
   bench(g,h,6.748,3.282)
   const theta=t=>deg*a*sin(t*n)/n
   const from=t=>mode?[1.189+1.832*sin(theta(t)),2.014-1.832*cos(theta(t))]:xy(0,0,R,t)
   const transform=(p,u)=>{const [x,y]=rotate([p[0]-D,p[1]],u);return [x+D,y]}
   const points=Array.from({length:480},(_,i)=>{
     const u=i*TAU/480
     return mode?rotate(from(-u),u):transform(from(u),-theta(u))
   })
   post(g,x,0,h,-1.211,mode?.313:-.417)
   if(mode)post(g,x+1.189,2.014,h,-1.237,.911)
   else post(g,x+D,0,h,-.944,.961)
   const slotted=groovedDisk(g,x,0,mode?0:.164,mode?2.01:1.652,points,q+.016,.269)
   const drive=group(g,x,0,0)
   let lever
   if(mode){
      lever=arm(g,steel,3.324,.566,.197,.176,{holes:[[0,0,bore],[1.832,0,.076]]})
      lever.position.set(x+1.189,2.014,.566)
      pin(lever,1.832,0,-.685,.148,.066)
      ring(lever,brass,1.832,0,-.566,q,.071,.218,.004)
      disc(lever,orange,3.302,0,0,.198,.289)
   }else{
      const cap=slotted.children[2];slotted.remove(cap);cap.geometry.dispose()
      // A narrow bridge retains the captive island while leaving the path visible.
      box(slotted,steel,.798,0,.219,1.567,.146,.154,.022)
      disc(slotted,brass,1.521,0,.314,.058,.037)
      pulley(drive,0,0,-.721,1.332,orange,.311,5)
      pin(drive,R,0,-.568,.282,.076,0)
      ring(drive,brass,R,0,.133,q,.081,.282,.003)
      lever=arm(slotted,steel,D-1.183,.552,.208,.185,{holes:[[D-1.183,0,bore]]})
      lever.position.x=1.183
      box(slotted,iron,1.36,0,.213,.237,.224,.331)
      ring(slotted,dark,0,0,.165,.166,bore,.062,.009)
   }
   return {move(t){
      if(mode){slotted.rotation.z=t;lever.rotation.z=theta(t)-PI/2}
      else{drive.rotation.z=t;const p=transform([0,0],theta(t));place(slotted,[x+p[0],p[1]],theta(t))}
   },labels:[tag('闭合槽',slotted,-.821,.911,.137,-1),tag('摇杆',lever,mode?2.97:.681,0,.124)],metric:'总摆角 '+round(a*2/n)+'°'}
 },{aliases:{98:'槽形摆臂',281:'盘形槽凸轮摇杆'},presets:{281:[1,10,1]},angle:66})

const scrollFeed=model([94,99],'凸轮','平面螺旋进给','螺旋导向 → 径向移动',
 '拨销既要沿着螺旋槽走，又只能沿直槽移动。每转一圈，它都会前进一个螺距。',
 '图 94 的径向槽用于设定曲柄的有效半径，图 99 用螺旋线推动钻床进给。这里用两条相邻的螺旋凸缘形成导槽。运动到行程末端时反转输入，沿原路返回。',
 [range('工作圈数',1,4,1,2,' 圈'),pick('径向导向',['多槽盘','单导杆'])],(g,[n,k])=>{
    const h=-2.551,r=.399,R=1.854,p=(R-r)/(n+1.16),rr=.671
    bench(g,h,5.368,3.26)
    post(g,0,0,h,-.907,.938)
    const disk=group(g)
    ring(disk,orange,0,0,-.257,R+.298,bore,.247)
    scroll(disk,brass,-.15,r,r+p*(n+1.047),p,.267,.034)
    const guide=group(g)
    const rails=k?1:6
    for(let i=0;i<rails;i++){
      const rail=slotted(guide,k?steel:iron,2.002,.365,.151,.181,.486,1.903,.091,[[0,0,bore]])
      rail.rotation.z=TAU*i/rails
    }
    const peg=group(g)
    pin(peg,0,0,-.093,.517,.077)
    ring(peg,steel,0,0,.025,p*.5-.045,.081,.181,.005)
    if(k)box(peg,steel,1.096,0,.679,2.358,.206,.149)
    if(k)disc(peg,dark,0,0,.59,.096,.191)
    return {move(t){
      const f=(1-cos(t))*.5
      disk.rotation.z=-TAU*n*f
      peg.position.x=r+p*(n*f+.5)
    },labels:[tag('导槽',disk,-1.032,.391,.117,-1),tag('拨销',peg,0,0,.592)],metric:'每圈进给 '+round(p,3)}
 },{presets:{99:[4,1]},aliases:{94:'可调曲柄盘',99:'钻床螺旋导向'}})

const latch=model(88,'间歇','偏心双挡块机构','匀速旋转 → 半圈分度',
 '两根相对的挡销轮流接受偏心拨轮驱动。每次接力后，挡盘停下，等下一圈的拨动。',
 '从正面看主动件与从动件两个不重合的轴心。这里按先推进半圈、再停歇半圈的相位关系生成拨轮包络，重点展示偏心和交替接触，未计算惯性过冲。',
 [range('轴心偏距',.224,.457,.001,.349),range('挡销半径',1.173,1.598,.001,1.378)],
 (g,[e,r])=>{
    const h=-2.394
    bench(g,h,5.511,3.36)
    post(g,0,0,h,-1.286,-.292)
    post(g,e,0,h,1.151,1.406)
    const wheel=pulley(g,0,0,-.646,r+.316,steel,.361,6)
    const R=.122
    for(const s of [-1,1])disc(wheel,brass,s*r,0,.681,R,1.098)
    const pts=polar(a=>{
      let rho=r+e+.03
      for(let j=0;j<=420;j++){
        const t=TAU*j/420,u=min(PI,t)
        for(const s of [-1,1]){
          const b=rotate([r*s*cos(u)-e,r*s*sin(u)],-t)
          const d=b[0]*cos(a)+b[1]*sin(a),v=b[1]*cos(a)-b[0]*sin(a)
          if(d>0&&abs(v)<R+.029)rho=min(rho,d-sqrt((R+.029)**2-v*v))
        }
      }
      return rho
    },330)
    const disk=cam(g,e,0,.231,pts,orange,.336)
    pin(g,e,0,-.034,1.085,.098,0)
    return {move(t){
      disk.rotation.z=t;wheel.rotation.z=PI*floor(t/TAU)+min(PI,mod(t))
    },labels:[tag('挡销',wheel,-r,0,1.244,-1),tag('偏心拨轮',disk,.641,0,.208)],metric:'每圈分度 180°'}
 },{angle:59})
export default [heart,swing,scrollFeed,latch]

