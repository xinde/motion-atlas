import {T,PI,TAU,sin,cos,asin,acos,abs,mod,max,round,floor,model,pick,range,group,bench,post,pin,ring,box,disc,rodY,tag,iron,orange,steel,brass,dark,bright,paint,bore} from '../lib/solid.js'
import {gear,meshAngle,rack} from '../lib/gears.js'
import {ratchet,ratchetPawl} from '../lib/ratchet.js'

const common=model(116,'齿轮','双齿条单向轮','水平往复 → 单向旋转',
  '上下两条齿条各自带动一个空套小轮。两个单向接合件轮流传力，输出轴只朝一个方向转。',
  '切到侧视，注意齿条的两个啮合平面。为看清空转与接合，让两组棘爪分列轴向两端，同一时刻只有一组承受驱动。棘轮每半程走过整数个齿距。',
  [range('每程齿数',2,7,1,5,' 齿'),range('小轮齿数',14,22,2,18,' 齿')],(g,[k,n])=>{
    const R=.891,m=2*R/n,p=PI*m,h=-2.035,W=3.172
    bench(g,h,8.519,4.171)
    post(g,0,0,h,-1.677,1.637)
    const frame=group(g)
    const gears=[-1,1].map(i=>{
      const z=i*.327
      const wheel=gear(g,0,0,z,n,m,iron,{d:.306})
      const row=rack(frame,0,i*R,z,14,m,steel,.344,.236)
      if(i>0)row.rotation.z=PI
      box(frame,iron,0,i*(R+.39),z,W*2,.209,.34)
      box(frame,dark,i*W,0,0,.173,R*2+.907,.99)
      const c=group(g,0,0,1.061*i)
      // Rear assembly faces the opposite way, retaining the same shaft direction.
      const click=ratchet(c,0,0,0,.603,n,brass,.205)
      const pawl=ratchetPawl(c,click,0,orange,.028)
      const bar=box(pawl,iron,.521,0,.249,.643,.149,.103)
      ring(pawl,iron,0,0,.248,.221,bore,.104,.007)
      return {wheel,click,pawl,i}
    })
    for(const x of [-1.427,1.427]){
      disc(g,iron,x,-R-.708,-.326,.211,.461)
      box(g,dark,x,h+.21,-.326,.432,.42,.421)
    }
    const out=group(g,0,0,1.463)
    ring(out,dark,0,0,0,.266,bore,.127)
    disc(out,orange,.191,0,.076,.042,.035)
    return {move(t){
      const u=mod(t+PI/2),D=k*p/2,v=2*D*(2*floor((t+PI/2)/TAU)+(u<=PI?(1-cos(u))/2:(3+cos(u))/2))/R
      frame.position.x=-D*cos(u);out.rotation.z=v
      for(const {wheel,pawl,click,i} of gears){
        const a=-i*frame.position.x/R
        wheel.rotation.z=i*PI/2+a;click.rotation.z=v;pawl.set(a-i*D/R,v)
      }
    },labels:[tag('输出棘轮',gears[1].click,0,0,.132,-1),tag('滑框',frame,W,.162,.51)],metric:'单程移动 '+round(k*p,3)}
  })

const sector=model(123,'齿轮','双扇齿换向轮系','齿条往复 → 连续旋转',
 '两侧各有一只半周齿轮，它们先后接过上下运动的齿条。后方的中间齿轮始终朝同一方向旋转。',
 '转到背面，能看到两只侧齿轮都与中心轮啮合。前面两段扇齿交替工作，把齿条两种方向的运动传给同一输出。模型按理想换向时序运动，省略端部引导挡块。',
 [range('半轮齿数',7,12,1,9,' 齿'),range('节圆半径',.913,1.139,.001,1.016)],(g,[s,R])=>{
   const n=s*2,m=R*2/n,X=R+1.23*m+.211,D=X*2/32,h=-1.514*PI*R
   bench(g,h,6.141,3.323)
   const center=gear(g,0,0,-.466,12,D,iron)
   post(g,0,0,h,-1.213,-.153)
   const carriers=group(g)
   const set=[-1,1].map(i=>{
     post(g,i*X,0,h,-1.214,.743)
     const b=gear(g,i*X,0,-.466,20,D,steel)
     ring(b,dark,0,0,.462,.185,bore,.564)
     const a=gear(g,i*X,0,.417,n,m,orange,{cut:j=>Math.min(j,n-j)<n/4-2.02,window:0})
     const q=rack(carriers,i*(X-R),0,.417,n,m,iron,.336,.183)
     q.rotation.z=-i*PI/2
     return {a,b}
   })
   box(carriers,brass,0,0,.417,.128,TAU*R,.238)
   return {move(t){
     carriers.position.y=R*asin(sin(t))
     center.rotation.z=PI/12-t*20/12
     for(const {a,b} of set)a.rotation.z=b.rotation.z=t
   },labels:[tag('扇齿',set[0].a,0,0,.341,-1),tag('双齿条',carriers,.238,1.731,.612)],metric:'往复行程 '+round(PI*R)}
 })

const split=model([269,391],'齿轮','交替啮合齿条','直线运动 → 分段转动',
 '两段齿条依次接触小齿轮的不同侧面。改变相对位置，换向的时刻也会改变。',
 '图 269 从同一滑框的一端移到另一端，前后齿段让小轮先正转再反转。图 391 改用摆入和摆出，选中另一排之后再开始返程，输出便保持同向。第二种用平移导轨代替配重和引导弯槽。',
 [pick('接替方式',['错开齿段','切换齿排']),range('齿距',.254,.38,.002,.304)],(g,[k,p])=>{
    const n=16,m=p/PI,r=n*m/2,h=-2.512
    bench(g,h,8.196,3.179)
    post(g,0,0,h,-.871,.341)
    const gearwheel=gear(g,0,0,0,n,m,orange)
    const frame=group(g)
    const rows=[-1,1].map(i=>{
      const q=rack(frame,k?0:-i*6*p,i*r,0,k?12:8,m,steel)
      if(i>0)q.rotation.z=PI
      box(frame,iron,0,i*(r+.986),0,20.52*p,.246,.436)
      if(!k)box(frame,dark,-i*6*p,i*(r+.676),0,p*8,.701,.337)
      else for(const j of [-1,1])box(q,brass,j*4*p,-.612,0,.147,.48,.206)
      box(frame,dark,i*10.254*p,0,0,.228,2*r+2.201,.424)
      return q
    })
    const H=-r-1.116
    box(g,dark,0,(H+h)/2,0,7.064,H-h,.735)
    return {move(t){
      if(!k){
        const x=p*5.9*sin(t)
        frame.position.x=x;gearwheel.rotation.z=-abs(x)/r
      }else{
        const u=mod(t,PI)/PI,v=mod(t)<PI?1:-1
        const f=max(0,Math.min(1,(u-.13)/.739)),x=v*(f-.5)*p*5
        const d=1-Math.min(1,u/.109,(1-u)/.109)
        frame.position.x=x
        rows.forEach((q,i)=>{
          const sign=2*i-1,u=(sign===-v?d:1)*.396
          q.position.y=sign*(r+u)
          const start=.247+1.22*m,end=.855-u
          for(const leg of q.children.slice(1)){leg.position.y=-(start+end)/2;leg.scale.y=(end-start)/.48}
        })
        gearwheel.rotation.z=(floor(t/PI)+f-.5)*p*5/r
      }
    },labels:[tag('齿轮',gearwheel,0,0,.376,-1),tag('滑框',frame,1.137,r+.626,.236)],metric:k?'往复输入 · 单向输出':'单程内改变转向'}
 },{presets:{391:[1,.304]},aliases:{269:'错齿双齿条',391:'导槽换向齿条'}})
export default [common,sector,split]

