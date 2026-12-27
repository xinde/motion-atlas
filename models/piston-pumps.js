import {T,PI,TAU,V,sin,cos,asin,acos,tan,atan2,abs,mod,hypot,sqrt,min,max,clamp,mix,smooth,xy,dist,angle,crossing,face,place,round,deg,model,range,pick,group,arm,post,bench,box,ball,strut,rodY,rodX,ring,sector,turned,slotted,pin,pulley,bore,disc,path,plate,polygon,hole,tube,mesh,slotPath,bolt,tag,brass,orange,dark,bright,steel,iron,paint,glass,water,teal,red,black} from '../lib/solid.js'
import {barrel,checkValve,bandY,bellows,diaphragm} from '../lib/pumps.js'
import {flow,pipe,socket,visual} from '../lib/flow.js'
import {connecting} from '../lib/linkage.js'

function foundation(g,h,width=5.011){
  bench(g,h,width,3.274)
  box(g,paint,0,h+.073,0,width-.419,.149,1.697)
}
function intake(g,x,y,h){
   rodY(g,glass,x,(y+h)/2,0,.191,y-h)
   socket(g,x,h+.217,0,.199)
   return flow(g,[[x,h+.159,0],[x,y-.14,0],[x,y+.334,0]],{count:8,r:.051})
}
function tank(g,x,y,r){
  const p=group(g,x,y,0)
  bandY(p,glass,0,0,0,r,r-.051,1.447)
  for(const i of [-1,1])bandY(p,steel,0,i*.719,0,r+.044,.192,.134)
  const fluid=visual(rodY(p,water,0,0,0,r-.062,1))
  fluid.lift=a=>{fluid.scale.y=a;fluid.position.y=-.646+a*.5}
  return fluid
}
const lift=model([448,449],'水泵','提水活塞泵','活塞升降 → 逐次提水',
 '上行时底阀打开、活塞阀合上，活塞托着上方的水升起。下行时两阀交换状态，水穿过活塞进入上腔。',
 '从剖面观察两只金色阀片，它们随活塞方向交替启闭。封闭型的杆从缸盖穿过，出水管另加一只止回阀。蓝色流点用来标记水的去向。',
 [pick('出水结构',['开口出水','封闭止回']),range('总行程',.766,1.732,.003,1.468),range('活塞半径',.493,.706,.003,.607)],(g,[covered,L,r])=>{
   const h=-2.719,Y=-.287,a=L/2,B=Y-a-.632,U=Y+a+.731
   foundation(g,h)
   const body=barrel(g,0,(U+B)/2,0,r,U-B)
   const foot=checkValve(g,0,B,0,.184,r+.112)
   const inlet=intake(g,0,B,h)
   const p=group(g)
   const shuttle=checkValve(p,0,0,0,.139,r-.018,.145)
   bandY(p,orange,0,-.114,0,r-.021,.184,.132)
   for(const i of [-1,1])rodY(p,steel,i*.281,.176,0,.049,.419)
   box(p,brass,0,.397,0,.679,.109,.128,.023)
   rodY(p,bright,0,1.815,0,.076,2.833)
   rodY(p,dark,0,3.209,0,.162,.152)
   if(covered)bandY(g,dark,0,U+.047,0,r+.128,.099,.138)
   const x=1.746,y=U-.216
   const spout=[[r,y,0],[x-.267,y,0],[x,y+.074,0],[x,y+.264,0],[x,y+.734,0],[x,y+1.179,0]]
   const path=covered?spout:[[r,y,0],[1.53,y,0],[1.944,y-.164,0]]
   pipe(g,path,.194)
   socket(g,...path.at(-1),.201,covered?'y':'x')
   const outlet=covered?checkValve(g,x,y+.663,0):null
   const stream=flow(g,path,{count:9})
   const passing=flow(p,[[.089,-.456,0],[.074,.031,0],[.103,.319,0]],{count:5,r:.046})
   return {move(t){
     const v=Math.tanh(5*cos(t)),up=max(0,v),down=max(-v,0)
     p.position.y=Y+a*sin(t)
     foot.lift(up);shuttle.lift(down);outlet?.lift(up)
     inlet(3*t,up>.024);stream(3*t,up>.024);passing(3*t,down>.024)
   },labels:[tag('活塞阀',shuttle,.061,.066,.141,-1),tag('底阀',foot,.134,.041,.146,1,1)],metric:'每次几何排量 '+round(PI*r*r*L)}
 },{aliases:{448:'开口提水泵',449:'封闭提水泵'},presets:{449:[1,1.468,.607]},angle:208})

const force=model([450,451],'水泵','单作用压水泵','活塞下行 → 压水',
 '实心活塞抬起时从底部吸水，下降时把水压进侧面的管路。出水阀阻止水倒流。',
 '在出水端装上空气室，下降行程会把一部分水暂存在里面，上行时压缩空气继续推动水流。可以在同一个相位切换配置，比较出口的流点。',
 [pick('出口缓冲',['直接排水','接空气室']),range('活塞行程',.944,1.91,.003,1.568),range('缸径',.792,1.311,.003,1.14)],(g,[c,L,D])=>{
    const x=-.957,r=D/2,h=-2.877,Y=-.475,B=Y-L/2-.654,U=Y+L/2+.327
    foundation(g,h,5.567)
    barrel(g,x,(B+U)/2,0,r,U-B)
    const lower=checkValve(g,x,B,0,.181,r+.091)
    const inlet=intake(g,x,B,h)
    bandY(g,steel,x,U+.047,0,r+.085,.1,.115)
    const p=group(g,x)
    rodY(p,orange,0,0,0,r-.025,.274)
    rodY(p,steel,0,0,0,r-.012,.119)
    rodY(p,bright,0,1.255,0,.084,2.509)
    rodX(p,dark,0,2.49,0,.104,.82)
    const X=1.018,y=B+.271
    const start=[[x+r,y,0],[X-.346,y,0],[X,y+.11,0],[X,y+.852,0],[X,-.471,0]]
    const end=[[X,1.072,0],[X,1.689,0],[X+.775,1.692,0]]
    pipe(g,start,.166)
    const valve=checkValve(g,X,y+.561,0,.122,.235)
    let chamber
    if(c)chamber=tank(g,X,.321,.489)
    else rodY(g,glass,X,.315,0,.172,1.636)
    pipe(g,end,.171);socket(g,...end.at(-1),.183,'x')
    const out=flow(g,start),spout=flow(g,c?end:[start.at(-1),[X,.321,0],...end])
    return {move(t){
      const v=Math.tanh(5*cos(t))
      p.position.y=Y+L/2*sin(t)
      lower.lift(max(v,0));valve.lift(max(-v,0))
      inlet(3*t,v>.054);out(3*t,v<-.054);spout(3*t,c||v<-.054)
      chamber?.lift(.648-.225*sin(t))
    },labels:[tag('压水活塞',p,0,.044,r,-1),tag('出水阀',valve,0,.065,.181)],metric:'每次几何排量 '+round(PI*D*D*L/4)}
 },{aliases:{450:'双阀压水泵',451:'空气室压水泵'},presets:{451:[1,1.568,1.14]},angle:140})

const double=model(452,'水泵','双作用活塞泵','双向行程 → 交替排水',
 '活塞把缸体分成上下两腔。一侧吸入的同时，另一侧排出。活塞换向，四个止回阀一起交换开闭状态。',
 '看左右两列阀片。左边两只都允许水进入气缸，右边两只都让水流向出口。活塞杆占据上腔的一部分面积，两个半程排量略有差别。',
 [range('活塞行程',1.103,1.949,.003,1.673),range('缸体半径',.457,.763,.003,.625)],(g,[L,r])=>{
   const h=-2.834,D=L/2+.702
   foundation(g,h,5.731)
   barrel(g,0,0,0,r,2*D)
   bandY(g,iron,0,D+.061,0,r+.132,.117,.131)
   rodY(g,iron,0,-D-.063,0,r+.132,.123)
   box(g,dark,0,(-D+h)/2,0,.721,-D-h,.747)
   const p=group(g)
   rodY(p,orange,0,0,0,r-.017,.313)
   rodY(p,bright,0,1.544,0,.091,3.079)
   rodX(p,dark,0,3.019,0,.101,.659)
   const valves=[]
   for(const s of [-1,1]){
     const x=1.774*s
     for(const i of [-1,1]){
       const y=(D-.268)*i
       const path=[[s*r,y,0],[s*1.076,y,0],[s*1.244,y+s*.324,0],[s*1.36,y+s*.512,0],[x,y+s*.513,0]]
       pipe(g,path,.153)
       const v=checkValve(g,s*1.224,y+s*.247,0,.119,.243,.125)
       valves.push({v,dir:-i*s,flow:flow(g,s>0?path:path.reverse(),{r:.041})})
     }
     const y0=s<0?h+.093:-D+.777,y1=s>0?D+.927:D-.764
     rodY(g,glass,x,(y1+y0)/2,0,.166,y1-y0)
     socket(g,x,s<0?y0+.116:y1,0,.177)
   }
   return {move(t){
     const v=Math.tanh(5*cos(t))
     p.position.y=L/2*sin(t)
     for(const a of valves){a.v.lift(max(0,-a.dir*v));a.flow(t*3,a.dir*v<-.08)}
   },labels:[tag('进水侧',g,-1.773,.167,.163,-1),tag('出水侧',g,1.774,.115,.163)],metric:'一周期两次排水'}
 })

const pair=model([453,465],'水泵','摇梁双泵','摇摆 → 交替吸排',
 '摇梁两端分别拉动一个泵腔。左侧扩张吸入时，右侧压缩排水。半个周期后两者互换。',
 '切换风箱和活塞两种泵腔，观察同一个摇梁怎样分配行程。两根短连杆允许摇梁端点沿圆弧移动，同时让泵腔上盖沿竖直方向运动。',
 [pick('泵腔形式',['折叠风箱','双活塞']),range('摇梁半长',1.214,1.823,.003,1.574),range('摆角',8,16,1,13,'°')],(g,[kind,D,v])=>{
   const h=-2.327,Y=1.576,B=-1.198,L=1.464
   foundation(g,h,6.117)
   post(g,0,Y,h,-.981,.344)
   const rocker=arm(g,orange,2*D,.214,.186,.191,{holes:[[0,0,bore],[D,0,bore],[2*D,0,bore]],flat:true})
   const units=[-1,1].map((i,j)=>{
     const x=i*D,q=group(g,x)
     const piston=rodY(q,steel,0,0,0,.556,.139)
     for(const side of [-1,1])box(q,dark,0,.227,side*.245,.293,.375,.174)
     pin(q,0,.348,-.346,.346)
     pin(rocker,2*D*j,0,-.371,-.089,.104,-1)
     const link=connecting(g,brass,L,-.015)
     let bag
     if(kind)barrel(g,x,B+.839,0,.579,1.688)
     else bag=bellows(g,x,B,0,.515,6,iron)
     rodY(g,paint,x,B-.089,0,.621,.177)
     const valves=[]
     for(const s of [-1,1]){
       const X=x+s*.288
       rodY(g,glass,X,B-.594,0,.167,.963)
       const valve=checkValve(g,X,B-.526,0,.127,.216)
       if(s>0)valve.parent.rotation.z=PI
       valves.push({valve,s})
     }
     return {x,i,q,link,bag,valves}
   })
   return {move(t){
     const a=v*deg*sin(t)
     place(rocker,xy(0,Y,-D,a),a)
     for(const {x,i,q,link,bag,valves} of units){
       const P=xy(0,Y,x,a),y=P[1]-sqrt(L*L-(P[0]-x)**2)
       face(link,[x,y],P)
       q.position.y=y-.348
       if(bag)bag.scale.z=q.position.y-B-.0695
       for(const {s,valve} of valves)valve.lift(max(0,-i*s*Math.tanh(6*cos(t))))
     }
   },labels:[tag('摇梁',rocker,D+.511,0,.106),tag(kind?'活塞':'风箱盖',units[0].q,0,0,.551,-1)],metric:'单腔行程 '+round(2*D*sin(v*deg))}
 },{aliases:{453:'双风箱泵',465:'平衡双泵'},presets:{465:[1,1.754,15]}})

const membrane=model(454,'水泵','隔膜压水泵','柔性变形 → 吸水排水',
 '圆形隔膜的边缘固定，中心随推杆上下起伏。膜片把驱动件隔在水腔外，腔内体积改变时两只阀门交替打开。',
 '观察橙色膜片。中间被推杆带动，外圈始终留在夹紧环处。这里用光滑曲面近似弹性挠曲，展示泵腔变化，不计算膜片的应力。',
 [range('中心挠度',.165,.507,.003,.384),range('夹环半径',.915,1.452,.003,1.212)],(g,[a,r])=>{
   const h=-2.456
   foundation(g,h,5.965)
   const body=barrel(g,0,-.631,0,r,1.239)
   const skin=diaphragm(g,0,0,0,r,orange,.17)
   bandY(g,steel,0,0,0,r+.148,r+.001,.136)
   const p=group(g)
   disc(p,brass,0,0,0,.169,.145,56).rotation.x=-PI/2
   rodY(p,bright,0,.994,0,.086,2.037)
   rodX(p,dark,0,1.999,0,.139,.821)
   bandY(g,dark,0,1.028,0,.262,.098,.261)
   box(g,paint,0,.501,-r-.206,.254,1.308,.249)
   box(g,iron,0,1.046,-r*.5-.202,.195,.157,r+.081)
   const inlet=checkValve(g,0,-1.246,0,.167,r+.125)
   const stream=intake(g,0,-1.246,h)
   const pipepath=[[r,-.895,0],[1.842,-.896,0],[2.124,-.774,0],[2.13,-.443,0],[2.13,.947,0]]
   pipe(g,pipepath,.189)
   const jet=flow(g,pipepath,{count:12})
   const out=checkValve(g,2.132,-.253,0,.142,.263)
   return {move(t){
     const v=a*sin(t),w=Math.tanh(5*cos(t))
     p.position.y=v;skin.lift(v)
     inlet.lift(max(w,0));out.lift(max(-w,0))
     stream(3*t,w>.019);jet(3*t,w<-.019)
   },labels:[tag('柔性膜片',skin,-r*.873,.041,.448,-1),tag('排出阀',out,0,.071,.149)]}
 })
export default [lift,force,double,pair,membrane]
