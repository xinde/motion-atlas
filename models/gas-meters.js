import {T,PI,TAU,V,sin,cos,asin,acos,tan,atan2,abs,mod,hypot,sqrt,min,max,clamp,mix,smooth,xy,dist,angle,crossing,face,place,round,deg,model,range,pick,group,arm,post,bench,box,ball,strut,rodY,rodX,ring,sector,turned,slotted,pin,pulley,bore,disc,path,plate,polygon,hole,tube,mesh,slotPath,bolt,tag,brass,orange,dark,bright,steel,iron,paint,glass,water,teal,red,black} from '../lib/solid.js'
import {flow,visual,pipe,pool,vapor} from '../lib/flow.js'
import {checkValve,bandY,barrel,bellows} from '../lib/pumps.js'
import {sleeve} from '../lib/cylinder.js'
import {cord} from '../lib/bands.js'
import {connecting} from '../lib/linkage.js'
import {vanes} from '../lib/runner.js'

const gasometer=model([479,480],'气动','湿式储气柜','进出气 → 钟罩升降',
 '下面开口的钟罩浸在水槽里。进气时罩子升高，放气时下降。水面封住罩子下端，让容积可以改变。',
 '配重式用两根越过滑轮的绳子平衡一部分罩重。导管式改用同轴套管限制方向。切到正面看进出气管口，它们始终高于水面、低于钟罩顶部。',
 [pick('结构',['双侧配重','中央导向管']),range('升降行程',.71,1.505,.003,1.283),range('钟罩半径',.854,1.292,.003,1.163)],(g,[tubeGuide,H,r])=>{
   const h=-2.696,R=r+.333
   bench(g,h,6.678,4.328)
   barrel(g,0,-1.423,0,R,2.291)
   rodY(g,dark,0,h+.095,0,R+.152,.189)
   visual(rodY(g,water,0,-1.486,0,R-.017,2.037))
   const b=group(g)
   sleeve(b,0,-1.175,0,r,r+.071,2.35,steel,1.794)
   bandY(b,orange,0,-2.309,0,r+.103,r,.115)
   bandY(b,orange,0,0,0,r+.144,tubeGuide?.242:.093,.168)
   const jets=[]
   for(const i of [-1,1]){
     rodY(g,i<0?brass:iron,i*.533,-1.361,0,.111,2.386)
     jets.push(flow(g,[[i*.533,-.171,0],[i*.533,.063,.11],[i*.496,.167,.259]],{m:vapor,r:.05,count:5}))
   }
   const balances=[]
   if(tubeGuide){
     rodY(g,bright,0,.015,0,.152,5.19)
     bandY(b,dark,0,.117,0,.263,.166,1.133)
     rodY(g,iron,0,2.615,0,.411,.149)
   }else for(const i of [-1,1]){
     const x=i*(r+.496),Y=2.617,R=.358
     post(g,x,Y,h,-1.857,.316)
     const pulleyWheel=pulley(g,x,Y,0,R-.043,iron,.402,0)
     const line=cord(g,dark,.034,96)
     const weight=group(g,x+i*R)
     rodY(weight,dark,0,-.221,0,.229,.439)
     rodY(weight,brass,0,-.253,0,.252,.176)
     box(b,brass,x-i*R,0,0,.184,.131,.203)
     balances.push(y=>{
       weight.position.y=2.079-y
       pulleyWheel.rotation.z=-i*y/R
       line.wrap([[x-i*R,y+.086,0],[x,Y,-i*(R-.043)],[x+i*R,weight.position.y,0]],0)
     })
   }
   return {move(t){
      const y=.224+H*(1+sin(t))/2
      b.position.y=y
      balances.forEach(f=>f(y));jets[0](2*t,cos(t)>0);jets[1](-2*t,cos(t)<0)
   },labels:[tag('钟罩',b,-r+.13,-.431,.56,-1),tag('水槽',g,R,-1.211,.252)],metric:'容积变化约 '+round(PI*r*r*H)}
 },{aliases:{479:'配重式储气柜',480:'导管式储气柜'},presets:{480:[1,1.283,1.163]}})

const wet=model(481,'气动','湿式气体流量计','分室进气 → 转数计量',
 '转鼓有若干个容积相同的气室。气体轮流顶开各室内的水，气室转过上方后再重新进水。',
 '水面略高于轴心，使各室轮流形成水封。观察进气口附近的弯叶，再调整气室数量。完整转过一周，各室都完成一次充气和排气。',
 [range('气室数量',3,6,1,4,' 室'),range('水面高于轴心',.066,.339,.003,.192)],(g,[n,level])=>{
    const R=1.882,h=-2.513
    bench(g,h,5.38,3.605)
    post(g,0,0,h,-1.323,.836)
    ring(g,iron,0,0,0,R+.282,R+.116,1.348)
    ring(g,dark,0,0,-.663,R+.139,bore,.111)
    disc(g,glass,0,0,.671,R+.11,.054)
    for(const i of [-1,1])box(g,paint,i*.886,h+.36,0,.271,.72,.674)
    const drum=group(g)
    ring(drum,steel,0,0,-.462,R,bore,.156)
    const slices=vanes(drum,.249,R,n,-1.18,.036,.894,orange,.068)
    ring(drum,bright,0,0,.481,R,R-.054,.082)
    ring(drum,brass,0,0,.02,.217,bore,1.026)
    const s=new T.Shape(),a=asin(level/(R+.064))
    s.absarc(0,0,R+.064,PI-a,TAU+a);s.closePath()
    visual(plate(g,water,s,0,0,0,1.164,.009))
    const air=flow(g,[[0,level,0],[-.08,.46,.027],[-.264,.931,.041],[-.341,1.662,.116]],{count:10,m:vapor})
    return {move(t){drum.rotation.z=t;air(t*n)},
      labels:[tag('转鼓',drum,1.416,.323,.546),tag('水封',g,-1.188,level,.648,-1)]}
 })

const regulator=model(482,'调速','气压反馈调节器','气压变化 → 反向节流',
 '大罩感受压力，抬升时带动另一端的小阀罩下沉。阀口逐渐被液面遮住，使流量减小。',
 '两只罩子用摇梁连接。大罩上升时小罩下降，压力降低后动作反过来。液面用蓝色表示。调节杠杆比例，比较同一压力端行程对应的阀口位移。',
 [range('阀侧力臂',.857,1.574,.003,1.256),range('摇梁摆幅',9,19,1,14,'°')],(g,[D,v])=>{
   const h=-2.369,Y=1.889,L=1.014,W=1.635
   bench(g,h,6.847,3.993)
   post(g,0,Y,h,-1.583,.509)
   const beam=arm(g,orange,W+D,.265,.171,.149,{holes:[[0,0,bore],[W,0,bore],[W+D,0,bore]],flat:true,bush:false})
   const groups=[-W,D].map((x,j)=>{
      const r=j?.423:.891
      barrel(g,x,h+.951,0,r+.219,1.737)
      rodY(g,dark,x,h+.125,0,r+.336,.25)
      visual(rodY(g,water,x,-1.353,0,r+.207,1.601))
      rodY(g,steel,x,-1.346,0,.144,1.902)
      const top=group(g,x)
      const shell=sleeve(top,0,-.714,0,r-.128,r,1.428,j?brass:steel,j?.613:1.638)
      rodY(top,iron,0,0,0,r+.041,.113)
      rodY(top,steel,0,.253,0,.066,.402)
      ring(top,brass,0,.552,0,.173,bore,.193)
      pin(top,0,.552,-.147,.606)
      pin(beam,j?W+D:0,0,-.114,.345)
      const link=connecting(g,dark,L,.449)
      const jet=flow(g,[[x,-1.991,.249],[x,-.596,.237],[x,-.238,0]],{m:vapor,count:8})
      return {x,top,link,jet}
   })
   return {move(t){
     const a=v*deg*sin(t)
     place(beam,xy(0,Y,-W,a),a)
     for(const {x,top,link,jet} of groups){
       const A=xy(0,Y,x,a),B=[x,A[1]-sqrt(L*L-(x-A[0])**2)]
       top.position.y=B[1]-.552;face(link,B,A)
       jet(t*3,x<0||sin(t)>-.436)
     }
   },labels:[tag('感压罩',groups[0].top,-.416,-.325,.592,-1),tag('节流罩',groups[1].top,.196,-.687,.319)],metric:'位移比 '+round(D/W)}
 })

const dry=model(483,'气动','双膜盒干式气表','交替充排 → 往复计量',
 '两只伸缩气室面对面。一个膨胀，另一个就被压缩。中间隔板带动上方配气滑阀，切换进出气路。',
 '从正面看两端的固定压板。中间隔板每走一个全行程，都会排出一侧对应的气体。褶皱用等距波纹表示，不模拟膜材变形阻力。',
 [range('计量半程',.34,1.06,.003,.838),range('膜盒半径',.754,1.165,.003,.913)],(g,[a,r])=>{
   const h=-1.892,D=1.982
   bench(g,h,5.355,3.716)
   const slider=group(g)
   rodX(slider,orange,0,0,0,r+.134,.162)
   box(slider,steel,0,r+.513,0,.124,1.01,.196)
   box(slider,orange,0,r+1.027,0,.742,.226,.529)
   const bags=[-1,1].map(i=>{
     const bag=bellows(g,i*D,0,0,r,5,i<0?iron:brass)
     bag.rotation.set(0,-i*PI/2,0)
     rodX(g,dark,i*(D+.119),0,0,r+.087,.212)
     box(g,paint,i*(D+.123),(h-.483)/2,0,.208,-h+.589,.872)
     return bag
   })
   const y=r+1.036
   for(const i of [-1,1])box(g,iron,0,y,i*.391,3.438,.36,.184)
   for(const i of [-1,1]){
     const x=(D+.113)*i
     pipe(g,[[x,r-.058,0],[x,y-.228,0],[x-.129*i,y,0],[i*1.553,y,0]],.168,steel)
     box(g,dark,1.671*i,y,0,.204,.473,1.046)
   }
   return {move(t){
     const x=a*sin(t)
     slider.position.x=x
     bags[0].scale.z=D+x-.083;bags[1].scale.z=D-x-.083
   },labels:[tag('隔板',slider,0,r,.221,-1),tag('配气滑阀',slider,.178,y,.248)],metric:'隔板全行程 '+round(2*a)}
 })
export default [gasometer,wet,regulator,dry]
