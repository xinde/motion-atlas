import {T,PI,TAU,floor,cos,sin,acos,atan2,min,max,hypot,clamp,mod,smooth,xy,place,model,pick,range,round,group,bench,box,arm,pin,disc,ring,bolt,guide,polygon,tag,rodY,strut,orange,iron,dark,brass,paint,bright,steel,rope} from '../lib/solid.js'
import {cord} from '../lib/bands.js'
import {gantry,lineCord} from '../lib/hoist.js'
import {connecting} from '../lib/linkage.js'

function phase(t,begin,end){return clamp((t-begin)/(end-begin),0,1)}
const plummet=model(247,'间歇','测深铅锤脱扣','底部触发 → 释放重物',
 '探杆接触底面时先向上缩，锁舌随之退回。提起吊杆，沉锤便留在底部。',
 '观察重物下方的横向挡舌和竖直探针。探针碰底以后，锁扣释放，吊杆独自回升。进度条后段倒序复位，便于重复观察。',
 [range('下放行程',1.594,2.536,.003,2.086),range('锤体半径',.744,1.181,.001,.96)],(g,[L,R])=>{
    const h=-2.917,y=h+.86
    gantry(g,4.218,3.864,h,3.351)
    const p=group(g),mass=group(g)
    const sleeve=ring(mass,dark,0,0,0,R,.366,1.174,.031)
    sleeve.rotation.x=PI/2
    for(const i of [-1,1])ring(mass,iron,0,i*.451,0,R+.057,.371,.157,.012).rotation.x=PI/2
    const tip=group(p)
    rodY(tip,brass,0,-.727,0,.071,1.346)
    rodY(tip,orange,0,-1.383,0,.247,.118)
    ring(p,steel,0,.797,0,.211,.084,2.637).rotation.x=PI/2
    const stop=group(p)
    box(stop,orange,0,-.671,.152,.483,.133,.129)
    const rope=lineCord(g,.043)
    box(g,dark,0,3.851,-.544,.33,.254,1.394)
    return {move(t){
      const f=acos(cos(t))/PI,down=smooth(phase(f,0,.412)),press=smooth(phase(f,.412,.556)),unlock=smooth(phase(f,.556,.688)),up=smooth(phase(f,.688,1))
      const Y=y+L*(1-down)+.588-.26*press
      mass.position.y=Y-.595*phase(f,.688,.733)**2
      p.position.y=Y+up*L
      tip.position.y=.26*press
      stop.position.x=.272-.25*unlock
      rope.join([0,3.714,0],[0,p.position.y+2.107,0])
    },labels:[tag('测深锤',mass,R*.938,.203,0),tag('探针',tip,0,-1.413,.249,-1,1)]}
 },{angle:82})

const hooks=model(251,'间歇','打桩机脱钩','提升 → 自动释放',
 '两爪托住锤头上方的横销。到达上方限位位置后，抓钩张开，重锤沿导轨下落。',
 '重锤通过两只对称的钩子悬挂。观察被上端导向件压向中央的两根钩柄，下端便向外分离。下落按简化的位移曲线演示，省略冲击和回弹。',
 [range('提升高度',1.941,2.868,.003,2.436),range('抓钩臂长',.647,.851,.003,.746)],
 (g,[L,r])=>{
   const h=-3.271,Y=h+1.427,H=Y+L+r+1.717
   gantry(g,3.237,H,h,3.623)
   const mass=group(g)
   box(mass,dark,0,-.927,0,1.828,.973,1.143)
   box(mass,steel,0,-.489,0,1.838,.195,1.169)
   box(mass,orange,0,-.251,0,.326,.411,.279)
   box(mass,iron,0,0,0,1.024,.162,.421)
   for(const i of [-1,1]){
     box(g,iron,i*.93,(H+h)/2,.721,.179,H-h,.211)
     box(g,dark,i*1.191,H-.137,.693,.542,.222,.127)
     box(g,paint,i*1.448,(H+h)/2,0,.373,H-h,.536)
     box(g,dark,i*.948,H-.704,.182,.222,1.188,.29)
     box(g,iron,i*.948,H-.088,-.491,.223,.246,1.489)
   }
   const carrier=group(g)
   box(carrier,iron,0,0,-.357,1.523,.271,.21)
   const arms=[-1,1].map(i=>{
     const arm=connecting(carrier,orange,r*2,0,.127,{holes:[[r,0,.076]],flat:true})
     pin(carrier,i*.671,0,-.416,.287,.068)
     box(arm,brass,-.015,i*.157,0,.129,.181,.267)
     return arm
   })
   const wire=lineCord(g,.051)
   box(g,paint,0,H,-.687,.314,.247,1.276)
   return {move(t){
     const f=acos(cos(t))/PI,lift=smooth(phase(f,.034,.591)),open=smooth(phase(f,.591,.719))
     const u=.531*open
     carrier.position.y=Y+lift*L+r-.184
     const free=phase(f,.719,1)
     mass.position.y=Y+lift*L*(1-free*free)
     arms.forEach((p,j)=>{
       const i=2*j-1
       place(p,[i*(.671+r*sin(u)),-r*cos(u)],PI/2+i*u)
     })
     wire.join([0,H-.132,-.351],[0,carrier.position.y+.139,-.351])
   },labels:[tag('吊钩',arms[0],.19,0,.147,-1),tag('重锤',mass,.693,-.765,.576)],
     metric:'落程 '+round(L)}
 },{angle:109})
const otis=model(278,'间歇','弹簧止落平台','吊绳失张 → 两侧锁止',
 '吊绳张紧时，两只爪缩在平台内。模拟吊绳失去张力，止动爪向两侧伸出，顶住齿条。',
 '原图通过板簧和两根肘杆把绳的张力传给两只止动爪。把相位停在触发位置，观察滑销和弹簧的相对变化。此例仅演示先后顺序，未模拟真实制动距离和载荷。',
 [pick('工况',['正常升降','触发止落'],1),range('升降幅度',.777,1.497,.01,1.207)],(g,[k,H])=>{
   const h=-2.949,n=12,p=.447
   gantry(g,4.761,3.108,h,3.493)
   for(const i of [-1,1]){
     const rack=group(g,2.118*i,h)
     rack.scale.x=-i
     const points=[[0,0],[.316,0]]
     for(let j=0;j<n;j++)points.push([.525,p*(j+1)],[.316,p*(j+1)])
     points.push([0,n*p]);polygon(rack,iron,points,0,.644)
   }
   const deck=group(g)
   box(deck,paint,0,-.407,0,2.772,.516,1.411)
   const arms=[-1,1].map(i=>{
     const a=group(deck)
     box(a,orange,0,0,0,.574,.202,.361)
     const rod=strut(deck,brass,[0,0,0],[1,0,0],.058)
     return {a,rod,i}
   })
   const pinHead=group(deck)
   rodY(pinHead,steel,0,.659,0,.095,.952)
   ring(deck,dark,0,.201,0,.214,.109,.521).rotation.x=PI/2
   box(pinHead,iron,0,.774,.123,.646,.079,.388)
   const wire=lineCord(g,.046),leaf=cord(deck,orange,.058,55)
   box(g,steel,0,3.047,-.612,.282,.223,1.194)
   return {move(t){
     const f=acos(cos(t))/PI,v=k?smooth(phase(f,.56,.735)):0,y=k?H*(2*smooth(phase(f,0,.514))-1):H*sin(t)
     const notch=h+p*floor((H-h-.141)/p)+.117
     deck.position.y=y+(notch-H)*smooth(phase(f,.423,.622))
     pinHead.position.y=.166-.295*v
     for(const {a,rod,i} of arms){
        const x=i*(1.237+.11*v)
        a.position.x=x
        rod.join([i*.272,.832-.295*v,.076],[x,.166,.076])
     }
     wire.join([0,2.937,0],[0,deck.position.y+1.141+pinHead.position.y,0])
     leaf.setPath(u=>[2.179*(u-.5),.1+(.531-.295*v)*sin(PI*u),.317])
   },labels:[tag('止动爪',arms[0].a,0,0,.194,-1),tag('吊销',pinHead,0,1,.083)]}
 },{angle:138})
export default [plummet,hooks,otis]

