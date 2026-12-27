import {T,PI,TAU,V,sin,cos,asin,acos,tan,atan2,abs,mod,hypot,sqrt,min,max,clamp,mix,smooth,xy,dist,angle,crossing,face,place,round,deg,model,range,pick,group,arm,post,bench,box,ball,strut,rodY,rodX,ring,sector,turned,slotted,pin,pulley,bore,disc,path,plate,polygon,hole,tube,mesh,slotPath,bolt,tag,brass,orange,dark,bright,steel,iron,paint,glass,water,teal,red,black} from '../lib/solid.js'
import {socket,flow,pipe} from '../lib/flow.js'

function drum(g,R){
  const h=-R-.614
  bench(g,h,6.083,3.747)
  post(g,0,0,h,-1.122,.681)
  ring(g,paint,0,0,-.542,R+.088,bore,.123)
  ring(g,steel,0,0,-.041,R+.145,R,.881)
  for(let j=0;j<12;j++){
    const a=(j+.5)*PI/6
    bolt(g,...xy(0,0,R+.076,a),.424,.057)
  }
  for(const i of [-1,1])box(g,dark,i*.913,h+.356,0,.329,.712,.539)
}
function passages(g,a,b,R){
   for(const u of [a,b]){
     const port=group(g)
     port.rotation.z=u
     disc(port,black,R-.196,0,-.468,.139,.037)
     ring(port,brass,R-.196,0,-.448,.186,.138,.028,.008)
   }
   const feed=flow(g,u=>[...xy(0,0,R-.186,mix(a,b,u)),.311],{count:24,r:.057})
   return feed
}
const flap=model(455,'水泵','铰接翻板回转泵','回转 → 翻板开合',
 '两片弧形翻板沿着外壳内壁推水。经过右下方的固定挡块前，翻板向内折起，让开挡块后再展开。',
 '翻板的支点固定在转鼓上，叶尖沿圆弧缩回。改变挡块宽度，会改变两片翻板保持闭合的角度范围。动作示意忽略水压引起的冲击和延迟。',
 [range('挡块角宽',17,39,1,27,'°'),range('转鼓半径',1.009,1.297,.003,1.156)],(g,[a,D])=>{
   const R=2.034,L=R-.191-D,u=-.684
   drum(g,R)
   const p=group(g)
   ring(p,iron,0,0,-.367,D+.149,bore,.168)
   ring(p,steel,0,0,-.134,D-.098,bore,.301)
   ring(p,dark,0,0,.143,.224,bore,.39)
   sector(g,paint,0,0,.007,R-.006,D+.295,u-a*deg/2,u+a*deg/2,.615)
   const jets=passages(g,4.648,.003,R)
   const blades=[0,PI].map(b=>{
     const q=group(p,...xy(0,0,D,b),.218)
     pin(p,...xy(0,0,D,b),-.316,.421)
     const v=arm(q,orange,L,0,.169,.268,{holes:[[0,0,bore]],bush:false,flat:true})
     box(v,brass,L-.072,0,0,.113,.273,.286)
     return {b,q}
   })
   return {move(t){
     p.rotation.z=-t
     blades.forEach(({b,q})=>{
       const d=mod(-t+b-u-.266+PI)-PI
       const swing=1-smooth(clamp((abs(d)-a*deg/2-.657)/.611,0,1))
       q.rotation.z=b-1.974*swing
     })
     jets(t*2)
   },labels:[tag('翻板',blades[0].q,L*.719,0,.143),tag('挡块',g,...xy(0,0,R-.167,u),.347,1,1)]}
 },{angle:132})

const heart=model(456,'水泵','心形凸轮滑片泵','凸轮约束 → 滑片推水',
 '转鼓带着滑片转动，滑片内端的滚子沿固定凸轮滚动。每当滚子进入凹段，伸出的滑片就让开底部隔块。',
 '凸轮轮廓根据滑片的目标伸出量和滚子半径求出。留意两只滑片在相对位置的不同伸出量。前盖已去掉，以便直接看到滚子如何跟随凹段。',
 [range('回缩行程',.317,.571,.002,.497),range('凹段宽度',4,10,1,7)],(g,[d,power])=>{
   const R=2.015,r=.105,L=.947,base=R-L-.032-d
   drum(g,R)
   const radius=a=>base+d*(1-((1-sin(a))*.5)**power)
   const target=Array.from({length:240},(_,j)=>{
     const a=TAU*j/240
     let result=radius(a)-r
     for(let k=-48;k<=48;k++){
       const q=k*.005,u=radius(a+q),x=u*cos(q),y=u*sin(q)
       if(abs(y)<r)result=min(result,x-sqrt(r*r-y*y))
     }
     return xy(0,0,result-.008,a)
   })
   polygon(g,iron,target,.442,.178,[[0,0,bore]],0)
   const body=group(g)
   ring(body,dark,0,0,-.359,1.393,bore,.136)
   sector(g,paint,0,0,-.035,R-.021,R-d*.609,-1.714,-1.428,.73)
   const jets=passages(g,-2.019,-PI*2.5+.479,R)
   const chambers=[0,PI].map(a=>{
     const q=group(body);q.rotation.z=a
     box(q,steel,1.223,.202,-.071,.478,.13,.445)
     box(q,steel,1.223,-.202,-.071,.478,.13,.445)
     const b=group(q)
     box(b,orange,L/2,0,.041,L,.229,.513,.019)
     disc(b,steel,0,0,.124,.115,.407)
     disc(b,bright,0,0,.396,.051,.216)
     ring(b,brass,0,0,.438,r,.061,.169,.007)
     return {a,b}
   })
   return {move(t){
     body.rotation.z=-t
     for(const {a,b} of chambers)b.position.x=radius(a-t)
     jets(t*2)
   },labels:[tag('固定凸轮',g,-.319,.385,.541,-1),tag('滑片',chambers[0].b,.547,0,.311)]}
 })
export default [flap,heart]
