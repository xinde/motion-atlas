import {T,PI,TAU,deg,cos,sin,tan,sqrt,atan2,acos,abs,hypot,max,min,mod,floor,xy,place,angle,dist,group,bench,model,range,pick,round,post,pin,bore,disc,ring,path,hole,plate,rodY,rodX,turned,box,pulley,tag,steel,iron,orange,dark,bright,brass,paint} from '../lib/solid.js'
import {centerline} from '../lib/pitch.js'
import {gear} from '../lib/gears.js'
import {bevel,lateral,gearbox} from '../lib/bevel.js'
import {bearing} from '../lib/transmission.js'

const spiral=model([191,209],'齿轮','渐开螺线轮','转角增加 → 速比渐变',
 '沿着一周逐渐变大的半径滚动，两只非圆轮的传动比也随接触点改变。',
 '这对扇形节线按互补半径生成，沿节线以相同的弧长间距布齿。图 209 只在局部保留轮齿。为展示轮径变化，本例留出端部换向余量，到达接缝前折返，省略原图的叉形引导件。',
 [range('速比变化',1.36,2.59,.003,2.08),pick('表面',['全段轮齿','局部轮齿'])],
 (g,[ratio,partial])=>{
    const b=Math.log(ratio),D=3.058,k=b/(ratio-1)
    const ra=u=>{const q=k*Math.exp(b*(1-u/TAU));return D*q/(1+q)}
    const rb=u=>D/(1+k+b*u/TAU)
    const h=-2.523,N=42
    bench(g,h,7.988)
    const [A,B]=[ra,rb].map((fn,j)=>{
      const x=(j-.5)*D
      post(g,x,0,h,-.758,.348)
      const wheel=group(g,x,0,0),line=centerline(fn),a=[]
      const pitch=line.L/N,m=pitch/PI
      for(let i=0;i<N;i++){
        const region=j?i:N-1-i
        const hasTeeth=!partial||region<12
        const seq=hasTeeth?[[0,-1.05],[.202,-1.05],[.396,.665],[.591,.665],[.798,-1.05]]:(region<15?[[0,-1.141],[.5,-1.141]]:[[0,-.07],[.5,-.07]])
        for(const [f,z] of seq){
          const s=(i+f+(j?.5:0))*pitch
          if(s>=line.L-.00001)continue
          const u=line.turn(s),p=line.at(u)
          a.push(xy(p.x,p.y,z*m,p.normal))
        }
      }
      const s=path(a)
      hole(s,0,0,bore)
      for(let i=0;i<5;i++){
        const v=TAU*(i+.5)/5,R=fn(v)
        hole(s,R*.558*cos(v),R*.558*sin(v),R*.173)
      }
      plate(wheel,j?iron:orange,s,0,0,0,.387,0)
      ring(wheel,dark,0,0,.231,.341,bore,.079)
      return wheel
    })
    return {move(t){
       const u=.5-.378*cos(t),phi=(Math.exp(b*u)-1)/(ratio-1)
       A.rotation.z=TAU*u;B.rotation.z=PI-TAU*phi
    },labels:[tag('输入轮',A,0,0,.407,-1),tag('从动轮',B,0,0,.407)],metric:'设计速比范围 '+round(k)+' ~ '+round(k*ratio)}
 },{aliases:{191:'螺线变速轮',209:'局部齿滚动轮'},presets:{209:[1.96,1]},angle:86})

const bevelPair=model(200,'齿轮','斜置锥轮双速输出','单轮输入 → 两档反转',
 '输入轴略微倾斜，同一只锥齿轮便能同时啮合两只直径不同的锥齿轮。',
 '上、下两只齿轮有共同轴线，但可以各自转动。轴线倾角由两个节锥的几何关系计算。改变下轮齿数，可以看到倾角和两个输出速度如何联动。',
 [range('上轮齿数',16,22,2,18,' 齿'),range('下轮齿数',24,30,2,26,' 齿')],
 (g,[a,b])=>{
    const n=22,m=.102,beta=acos((b-a)/(2*n)),h=-2.757
    bench(g,h,7.032,3.938)
    const root=gearbox(g,-.816),down=lateral(root,1,PI),shaft=lateral(root,1,beta)
    const upper=bevel(root,a,n,m,iron,beta),lower=bevel(down,b,n,m,steel,PI-beta),input=bevel(shaft,n,a,m,orange,beta)
    pin(root,0,0,h,2.216);pin(shaft,0,0,.487,3.423)
    ring(root,dark,0,0,-2.103,.312,bore,1.253).rotation.z=.1
    box(g,paint,3.006,-.776,-.764,.269,3.947,.326)
    box(g,iron,3.003,1.331,-.204,.272,.317,1.312)
    const supportX=-.816+2.883*sin(beta)
    box(g,steel,(3.003+supportX)/2,1.331,0,3.003-supportX,.236,.316)
    ring(shaft,iron,0,0,2.883,.271,bore,.442)
    box(g,iron,supportX,(1.54+2.883*cos(beta))*.5,0,.197,1.12-2.883*cos(beta),.315)
    return {move(t){input.rotation.z=t;upper.rotation.z=PI/a+(PI-t)*n/a;lower.rotation.z=PI+PI/b-t*n/b},
      labels:[tag('上轮',upper,0,0,upper.userData.d+.181,-1),tag('输入轮',input,0,0,input.userData.d+.21)],metric:'输出转速 '+round(n/a,2)+'× / '+round(-n/b,2)+'×'}
 })

const skew=model(204,'摩擦','交错轴摩擦轮','空间滚动 → 变向旋转',
 '两个腰部收窄的回转面沿着一条斜直线接触。观察轴线倾角如何改变轮廓。',
 '双曲面用一条直线绕偏斜轴旋转得到。中间的接触母线可以同时属于两个曲面。这里按腰圆半径计算速度比，不模拟轴向滑动和摩擦损失。',
 [range('轴线交角',12,53,1,33,'°'),range('腰圆半径',.674,1.151,.003,.941)],(g,[a,r])=>{
    const t=a*.5*deg,h=-2.592,L=1.421
    bench(g,h,6.352,5.431)
    const rolls=[-1,1].map(i=>{
      const root=group(g,i*(r+.006))
      root.rotation.x=i*t
      pin(root,0,0,-2.825,2.825)
      for(const j of [-1,1]){
        const z=j*2.589,y=-z*sin(i*t)
        ring(root,dark,0,0,z,.291,.116,.384)
        box(g,paint,i*r,h+(y-h-.198)/2,z*cos(t),.363,y-h-.198,.296)
      }
      const body=group(root)
      const pts=Array.from({length:72},(_,j)=>{
        const z=(j/71-.5)*2*L
        return [z,hypot(r,z*tan(t))]
      })
      turned(body,i<0?orange:iron,0,0,0,pts,bore,82)
      disc(body,brass,.485,0,L+.016,.083,.032)
      for(const j of [-1,1])ring(body,steel,0,0,j*(L+.074),r*.724,bore,.147)
      return body
    })
    return {move(t){rolls[0].rotation.z=t;rolls[1].rotation.z=-t},
      labels:[tag('主动轮',rolls[0],0,0,L+.166,-1),tag('从动轮',rolls[1],0,0,L+.166)]}
 })
const pinplate=model(208,'齿轮','多圈销齿变速盘','换接销圈 → 分档变速',
 '沿输出轴移动小齿轮，让它对准不同半径上的销钉。越向外，每圈经过的销钉越多。',
 '盘面上各排的圆周销距相同。小齿轮沿轴向换挡后，输出与输入的转速比由所选圈的销数除以小齿轮齿数决定。',
 [pick('接合位置',['内圈','中圈','外圈'],1),range('小轮齿数',10,15,1,12,' 齿')],
 (g,[k,n])=>{
   const R=[14,26,38],m=.113,r=n*m/2,h=-2.078
   bench(g,h,7.893,5.328)
   const diskRoot=gearbox(g,-.679,-.365)
   pin(diskRoot,0,0,h+.365,.182)
   ring(diskRoot,dark,0,0,-1.046,.371,bore,1.29)
   const disk=group(diskRoot)
   ring(disk,iron,0,0,-.253,2.41,bore,.236,.018)
   R.forEach((N,i)=>{
     for(let j=0;j<N;j++){
       const a=j*TAU/N
       disc(disk,k===i?orange:steel,N*m/2*cos(a),N*m/2*sin(a),-.034,.051,.234,18)
     }
   })
   const axis=lateral(diskRoot)
   const out=gear(axis,-r,0,R[k]*m/2,n,m,orange,{width:.173,d:.258,add:.739})
   pin(axis,-r,0,.226,4.318)
   bearing(g,3.167,r-.365,h)
   return {move(t){disk.rotation.z=t;out.rotation.z=PI/n+t*R[k]/n},labels:[tag('销盘',disk,-1.503,0,-.09,-1),tag('滑移齿轮',out,0,0,.217)],
    metric:'所选销数 '+R[k]+' · 速比 '+round(R[k]/n,3)}
 })

export default [spiral,bevelPair,skew,pinplate]

