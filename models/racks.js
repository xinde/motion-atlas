import {PI,TAU,deg,sin,cos,asin,min,max,clamp,mod,abs,round,range,pick,model,group,bench,post,pin,bore,arm,place,guide,coil,box,ring,disc,rodY,bolt,tag,orange,bright,brass,iron,steel,dark,paint} from '../lib/solid.js'
import {gear,rack,meshAngle} from '../lib/gears.js'

const spring=model([81,351],'齿轮','缺齿轮回程齿条','连续旋转 → 提升与释放',
 '有齿的一段把齿条推起。进入缺齿区，齿条在弹簧或自重作用下迅速复位。',
 '切换弹簧回程与落锤，比较回落速度的变化。齿条受驱动时沿节圆滚动，释放时用规定的复位曲线演示，不考虑冲击变形。',
 [range('连续轮齿',3,7,1,5,' 齿'),pick('复位方式',['弹簧','自重']),range('回程占比',12,31,1,19,'%')],(g,[k,drop,d])=>{
   const n=18,m=.094,r=n*m/2,p=m*PI,y=-.126,x=-.237,H=(k+2)*p/2,h=y-H-2.223
   bench(g,h,5.185,2.896)
   post(g,x+r,y,h,-.866,.32)
   const w=gear(g,x+r,y,0,n,m,orange,{window:0,cut:j=>j<k})
   const carriage=group(g,x,0,0)
   const row=rack(carriage,0,0,0,12,m,steel,.361,.238)
   row.rotation.z=-PI/2
   const X=-.491
   box(carriage,iron,X+.237,0,0,.172,3.645,.304)
   box(g,dark,-1.664,(h+2.931)/2,-.441,.296,2.931-h,.385)
   box(g,iron,-1.349,.128,-.429,.734,.342,.389)
   box(g,dark,-.917,.128,-.315,.422,.316,.314)
   box(carriage,steel,-.502,.081,0,.308,3.526,.31)
   for(const s of [-1,1])box(g,iron,-.517,.128,s*.239,.186,.312,.105)
   bolt(g,-1.667,.128,-.222,.103)
   box(carriage,brass,-.366,-1.752,0,.462,.16,.502)
   let elastic
   if(drop){
     box(carriage,iron,-.489,-1.937,0,.827,.307,.53)
     box(g,paint,x-.489,h+.061,0,.998,.122,.763)
   }else{
     rodY(carriage,bright,-.614,2.306,.469,.064,4.472)
     disc(carriage,brass,-.613,.135,.469,.148,.081).rotation.x=PI/2
     box(carriage,iron,-.599,.139,.262,.155,.113,.551)
     elastic=coil(g,brass,[X-.36,1,.469],[X-.36,3,.469],.129,.007,9)
     box(g,iron,-1.225,2.838,-.417,1.038,.176,.314)
     box(g,dark,X-.567,2.838,.028,.238,.144,.892)
     ring(g,dark,X-.36,2.838,.469,.203,.079,.133,.01).rotation.x=PI/2
   }
   const shift=(k%2?0:.5)*p
   return {move(t){
     const u=mod(t),active=(k+2)*TAU/n,f=clamp((u-active-.327)/(TAU*d/100),0,1)
     const s=u<=active?u*r-H:H-2*H*(drop?f*f:.5-.5*cos(PI*f))
     carriage.position.y=y+s;row.position.y=shift
     w.rotation.z=PI+1.5*TAU/n-t
     if(elastic)elastic.join([X-.36,carriage.position.y+.231,.469],[X-.36,2.721,.469])
   },labels:[tag('缺齿轮',w,0,0,.36),tag(drop?'落锤':'齿条',carriage,-.351,drop?-1.942:-.28,.26,-1)],metric:'提升距离 '+round(2*H)}
 },{aliases:{81:'弹簧回程齿条',351:'缺齿提升落锤'},presets:{351:[5,1,17]}})

const double=model([114,199,115],'齿轮','双面齿条框','齿轮转动 → 齿框往复',
 '一对齿条刚性连接。缺齿轮交替驱动上下两侧，或者用两只相互啮合的齿轮共同推动齿框。',
 '切换到双轮，两只轮等大、方向相反，因此上下两条齿条需要同向同速。选缺齿轮时，工作齿只留在半圈以内。图 199 的灯笼轮用圆柱销替代凸齿，交接时保留避让间隙。',
 [pick('传动方式',['缺齿轮','半周销齿','双轮']),pick('分度圆',['16 齿','20 齿','24 齿'])],(g,[mode,size])=>{
    const n=16+size*4,R=mode===2?.814:1.018,m=2*R/n,p=m*PI
    const height=mode===2?2*R:R,h=-height-1.121,W=mode===2?5.513:6.458
    bench(g,h,8.127,3.118)
    const carriage=group(g),N=mode===2?n:2*Math.ceil(n*.375)
    const L=N*p
    for(const i of [-1,1]){
      const row=rack(carriage,i>0&&mode===2?-p/2:0,i*height,0,N,m,steel,.435,.231)
      if(i>0)row.rotation.z=PI
      box(carriage,iron,0,i*(height+.353),0,W,.193,.412)
      box(carriage,iron,i*W/2,0,0,.248,2*height+.715,.412)
      box(g,dark,i*1.261,h+.207,0,.559,.414,.638)
      disc(g,brass,i*1.261,h+.483,0,.183,.563)
      bolt(g,i*1.261,h+.483,.289,.066)
    }
    const wheels=[]
    for(const i of mode===2?[-1,1]:[0]){
      post(g,0,i*R,h,-.877,.419)
      const cut=j=>mode===2||min(j,n-j)<n/4-1
      if(mode===1){
        const w=group(g)
        for(const z of [-.32,.32])ring(w,z<0?iron:orange,0,0,z,R+.077,bore,.125,.013)
        for(let j=0;j<n;j++)if(cut(j))disc(w,brass,R*cos(j*TAU/n),R*sin(j*TAU/n),0,m*.373,.547)
        for(let j=0;j<n;j++)if(cut(j))disc(w,dark,R*cos(j*TAU/n),R*sin(j*TAU/n),.397,.043,.032,16)
        wheels.push(w)
      }else wheels.push(gear(g,0,i*R,0,n,m,i===1?iron:orange,{cut,window:0}))
    }
    return {move(t){
      const u=mode===2?1.321*sin(t):asin(sin(t))
      wheels[0].rotation.z=-PI/2+(mode===2?u:t)
      if(mode===2)wheels[1].rotation.z=meshAngle(wheels[0].rotation.z,n,n,PI/2)
      carriage.position.x=u*R
    },labels:[tag('齿框',carriage,-1.724,height+.281,.218,-1),tag('主动轮',wheels[0],0,0,.448)],metric:'行程 '+round(R*(mode===2?2.642:PI))}
 },{aliases:{114:'缺齿轮双齿条',199:'灯笼轮双齿条',115:'双轮双齿条框'},presets:{199:[1,1],115:[2,0]}})

const doubler=model(118,'齿轮','齿条倍程机构','直线推动 → 双倍行程',
 '小齿轮沿固定齿条滚动，同时推着上方的活动齿条。轮心移动一段，上齿条就移动两段。',
 '观察齿轮上下两个接触点。底部接触点相对机架静止，顶部接触点的速度是轮心速度的两倍。改变齿数不会改变倍程关系。',
 [range('输入半程',.39,1.34,.01,1.03),range('齿轮齿数',12,20,2,16,' 齿')],(g,[s,n])=>{
    const m=.127,r=n*m/2,h=-r-.829
    bench(g,h,7.483,3.126)
    const lower=rack(g,0,-r,0,16,m,iron),upper=rack(g,0,r,0,16,m,steel)
    upper.rotation.z=PI
    box(g,dark,0,h+.227,0,6.374,.448,.528)
    box(upper,dark,0,-.414,0,6.375,.104,.49)
    const pinion=gear(g,0,0,0,n,m,orange),carrier=group(g)
    const H=r+.623
    box(g,paint,0,(H+h)/2,-.922,.566,H-h,.297)
    box(g,iron,0,H,-.503,.463,.251,.809)
    disc(g,brass,0,H,.046,.15,.448)
    bolt(g,0,H,.289,.081)
    box(carrier,steel,-1.673,0,.491,3.614,.248,.21)
    pin(carrier,0,0,-.219,.386)
    disc(carrier,dark,0,0,.611,.141,.071)
    box(g,paint,-2.342,h/2-.167,.501,.319,-h-.333,.413)
    guide(g,-2.342,0,.491,.414,.279,.24)
    return {move(t){
      const a=s*sin(t)
      carrier.position.x=pinion.position.x=a
      pinion.rotation.z=-PI/2-a/r;upper.position.x=2*a
    },labels:[tag('输出齿条',upper,-1.656,-.284,.199),tag('输入杆',carrier,-1.33,0,.612,-1,1)],metric:'输入 '+round(2*s)+' · 输出 '+round(4*s)}
 })

const pump=model([127,283],'齿轮','双齿条气泵','手柄摆动 → 双活塞往复',
 '两条齿条夹着同一只齿轮。一边活塞上升，另一边就下降。',
 '转到正面观察两根活塞杆。左、右齿条的速度大小相同，方向相反。改变手柄摆角后，两边的行程同时改变。这里仅展示传动和活塞，不包含阀门。',
 [range('摆动半角',15,48,1,31,'°'),range('齿轮齿数',12,20,2,16,' 齿')],(g,[a,n])=>{
   const r=.791,m=r*2/n,h=-3.281,y=.883
   bench(g,h,5.882,3.156)
   post(g,0,y,h,-.874,.541)
   const w=gear(g,0,y,0,n,m,orange)
   const hand=arm(w,steel,2.057,.387,.173,.136,{holes:[[0,0,bore]],bush:false})
   disc(hand,orange,2.055,0,.11,.213,.342)
   const bars=[-1,1].map(i=>{
     const x=i*(r+.232),p=group(g)
     const q=rack(p,i*r,y,0,2*Math.floor(n/3),m,steel,.311,.164)
     q.rotation.z=i*PI/2
     rodY(p,bright,x,-.813,0,.091,2.019)
     rodY(p,orange,x,-1.94,0,.37,.346)
     rodY(p,dark,x,-1.891,0,.381,.071)
     for(const j of [-1,1])box(g,iron,x+j*.487,-2.053,0,.18,2.323,.586)
     box(g,paint,x,-3.146,0,1.126,.27,.796)
     return p
   })
   return {move(t){
     const u=a*deg*sin(t)
     w.rotation.z=u;bars[0].position.y=-r*u;bars[1].position.y=r*u
   },labels:[tag('摇柄',hand,2.061,0,.241),tag('活塞',bars[0],-r-.232,-1.94,.39,-1)],metric:'单缸行程 '+round(2*a*deg*r)}
 },{aliases:{127:'双齿条气泵',283:'手摇实验气泵'},presets:{283:[37,18]}})

export default [spring,double,doubler,pump]
