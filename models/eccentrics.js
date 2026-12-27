import {T,PI,TAU,cos,sin,sqrt,atan2,asin,deg,mod,floor,max,min,hypot,xy,group,place,face,bench,post,arm,pin,ring,plate,hole,disc,box,rodY,rodX,guide,bore,round,model,range,pick,tag,steel,orange,iron,bright,brass,paint,dark} from '../lib/solid.js'
import {polar,cam,support,lifterStand,roller} from '../lib/cam.js'

const eccentric=model([89,90],'凸轮','偏心轮与滑框','偏心旋转 → 直线往复',
 '偏心轮转动时，圆环抱住轮缘跟随轮心运动。把圆环换成长框，可以消除推杆的摆动。',
 '图 89 用连杆吸收偏心轮心的上下运动。图 90 把接触移到框架的两侧，框架只能水平移动，因此得到近似简谐的输出。两种结构的行程都等于偏心距的两倍。',
 [pick('从动件',['环形抱箍','长滑框']),range('偏心距',.13,.569,.001,.428),range('轮半径',.88,1.19,.01,1.02)],
 (g,[k,e,r])=>{
    const x=-1.792,L=4.241,h=-2.299
    bench(g,h,8.298,2.982)
    post(g,x,0,h,-.881,.355)
    const rotor=group(g,x),s=new T.Shape()
    s.absarc(e,0,r-.017,0,TAU);hole(s,0,0,bore+.017)
    plate(rotor,orange,s,0,0,0,.492,.017)
    ring(rotor,dark,0,0,.278,.241,bore,.06)
    disc(rotor,brass,e+r*.633,0,.254,.059,.022)
    const link=group(g),end=group(g)
    if(k){
      const H=r+e+.11
      for(const i of [-1,1]){
        box(link,steel,i*(r+.113),0,0,.199,H*2,.376)
        box(link,dark,0,i*H,0,2*r+.461,.184,.384)
      }
      box(link,steel,(r+L+.114)/2,0,0,L-r-.114,.228,.222)
    }else{
      ring(link,steel,0,0,0,r+.238,r+.018,.382,.018)
      ring(link,brass,0,0,.201,r+.101,r+.016,.033,.006)
      const stick=arm(link,steel,L-r-.243,.011,.216,.32,{holes:[[L-r-.243,0,bore]]})
      stick.position.x=r+.243
    }
    pin(end,0,0,-.57,.296)
    box(end,iron,.538,0,-.421,1.41,.368,.288)
    box(g,paint,2.771,(h-.317)/2,-.421,1.616,-h-.317,.623)
    box(g,steel,2.735,-.27,-.465,2.436,.141,.474)
    return {move(t){
      const cx=x+e*cos(t),cy=k?0:e*sin(t),Q=[cx+sqrt(L*L-cy*cy),0]
      rotor.rotation.z=t;face(link,[cx,cy],Q);place(end,Q)
    },labels:[tag('偏心轮',rotor,e+.467,0,.268,-1),tag(k?'滑框':'抱箍',link,r+.138,0,.223)],metric:'往复行程 '+round(2*e,3)}
  },{presets:{90:[1,.428,1.02]},aliases:{89:'偏心轮与抱箍',90:'偏心轮与长滑框'},keywords:'偏心盘 偏心套 阀动机构'})

const reuleaux=model([91,135],'凸轮','等宽三角凸轮','连续转动 → 直线往复',
 '三段圆弧围成的三角形夹在两块平板之间。改变转轴位置，观察滑框的行程和停留。',
 '勒洛三角形在任一对平行支撑线之间的距离都一样。轴线偏离图形中心，滑框便随接触点上下起伏。两图合用等宽轮廓，用不同偏心量演示，图 91 的修形作了简化。',
 [range('偏心比例',0,65,1,32,'%'),range('等宽尺寸',1.58,2.238,.001,1.876)],(g,[v,W])=>{
    const r=W/sqrt(3),e=r*v/100,h=-2.421
    bench(g,h,6.035,2.798)
    post(g,0,0,h,-.827,.341)
    const pts=[]
    for(let i=0;i<3;i++){
      const phi=TAU*i/3
      const c=[r*cos(phi)-e,r*sin(phi)]
      for(let j=0;j<78;j++)pts.push(xy(...c,W,phi+PI*5/6+j*PI/(78*3)))
    }
    const rotor=cam(g,0,0,0,pts)
    rotor.children[2].position.x=-.316
    const frame=group(g)
    const half=W/2,L=r+2*e+.435
    for(const s of [-1,1]){
      box(frame,dark,0,s*(half+.113),0,L*2,.216,.528)
      box(frame,iron,s*L,0,0,.173,W+.44,.445)
    }
    rodY(frame,bright,0,half+1.464,0,.106,2.492)
    rodY(frame,orange,0,half+2.693,0,.236,.103)
    const head=half+1.493
    lifterStand(g,0,head,h,0,-L-.349)
    return {move(t){
      rotor.rotation.z=t
      frame.position.y=support(pts,PI/2-t)-half
    },labels:[tag('等宽凸轮',rotor,-.537,0,.214,-1),tag('滑框',frame,L,0,.25)],metric:'平行板间距 '+round(W+.01,3)}
 },{presets:{135:[0,1.876]},aliases:{91:'偏轴三角凸轮',135:'勒洛三角凸轮'},keywords:'莱洛三角形 Reuleaux 正回程'})

const opposed=model([117,276],'凸轮','对置滚子凸轮','凸轮转动 → 双向推移',
 '两只滚子夹着凸轮，两侧的接触点一推一让，推动框架在导轨里往复移动。',
 '图 276 的三瓣轮在每一圈中让从动件往返三次。将两只滚子的中心约束在同一直径上，按滚子半径向内偏置节曲线生成凸轮，确保两侧滚子始终与轮廓相切。',
 [pick('节曲线',['单峰','三峰']),range('起伏幅度',.129,.374,.005,.274)],(g,[k,a])=>{
    const R=1.339,r=.197,n=k?3:1,h=-2.233
    bench(g,h,7.059,3.023)
    post(g,0,0,h,-1.082,.335)
    const pts=Array.from({length:384},(_,i)=>{
      const u=TAU*i/384,rho=R+a*cos(n*u),N=u-atan2(-n*a*sin(n*u),rho)
      return xy(...xy(0,0,rho,u),-r-.009,N)
    })
    const wheel=cam(g,0,0,0,pts)
    const frame=group(g)
    const rolls=[-1,1].map(i=>{
      const roll=roller(frame,i*R,0,0,r)
      pin(frame,i*R,0,-.756,.186,.071)
      rodX(frame,bright,i*(R+1.014),0,0,.113,1.564)
      const u=i*2.649
      box(g,paint,u,h/2-.123,0,.442,-h-.246,.657)
      ring(g,iron,u,0,0,.317,.123,.471,.009).rotation.y=PI/2
      return roll
    })
    for(const i of [-1,1]){
      box(frame,dark,i*1.879,0,-.322,.321,.287,.841)
      box(frame,steel,i*1.879,-.922,-.631,.222,2.061,.198)
    }
    box(frame,steel,0,-1.932,-.631,3.873,.209,.196)
    return {move(t){wheel.rotation.z=t;frame.position.x=a*cos(n*t)
      rolls.forEach((o,i)=>o.rotation.z=-((R-r)*t+(i?1:-1)*a*sin(n*t)/n)/r)
    },labels:[tag('凸轮',wheel,0,0,.417,-1),tag('滚子',rolls[1],0,0,.18)],metric:'每圈往复 '+n+' 次 · 行程 '+round(2*a,3)}
 },{aliases:{117:'双滚子夹持凸轮',276:'三叶等径凸轮'},presets:{276:[1,.304]}})

const studs=model(128,'凸轮','三拨轮往复框','连续旋转 → 交替推移',
 '三只拨轮轮流接触框架内侧的挡块，上方推向一侧，下方推回来。',
 '拨轮每隔 120° 重复一次位置。挡块只伸入各自的工作区，其余时间让拨轮通过。模型按滚子中心的水平投影求框架位移。',
 [range('拨轮半径',.83,1.294,.001,1.082),range('滚子尺寸',.109,.179,.005,.139)],(g,[r,R])=>{
    const h=-2.388,H=r+R+.168
    bench(g,h,7.978,3.035)
    post(g,0,0,h,-.814,.289)
    const hub=group(g),frame=group(g),tip=.893*r+R
    const camX=a=>r*sin(a)+sqrt(max(0,R*R-max(0,tip-r*cos(a))**2))-R
    const entry=Math.acos(.893)
    let peak=0
    for(let j=0;j<=100;j++)if(camX(j*entry/100)>camX(peak))peak=j*entry/100
    const stroke=camX(peak)
    for(let j=0;j<3;j++){
      const link=arm(hub,orange,r,-.129,.154,.125,{bush:false})
      link.rotation.z=j*TAU/3
      pin(link,r,0,-.125,.518,.077)
      disc(link,brass,r,0,.342,R,.229,36)
    }
    for(const i of [-1,1]){
      box(frame,iron,0,i*H,.206,4.501,.209,.269)
      box(frame,steel,i*2.216,0,.206,.226,2*H+.16,.314)
      box(frame,dark,i*(R+.08),i*(H+tip)/2,.206,.144,H-tip,.361)
      rodX(frame,bright,i*3.167,0,.211,.112,1.922)
      box(g,dark,i*3.209,h/2-.11,.211,.337,-h-.22,.492)
      ring(g,iron,i*3.209,0,.211,.277,.124,.318).rotation.y=PI/2
    }
    return {move(t){
      hub.rotation.z=-t
      const a=mod(t,PI/3)-PI/6,dir=mod(t,TAU/3)<PI/3?1:-1
      frame.position.x=dir*(a>peak?stroke:a< -entry?-stroke:max(-stroke,camX(a)))
    },labels:[tag('拨轮架',hub,.614,0,-.058,-1),tag('往复框',frame,1.338,H,.349)],metric:'往复次数 3 次 / 圈'}
 })
export default [eccentric,reuleaux,opposed,studs]

