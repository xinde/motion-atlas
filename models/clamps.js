import {T,abs,PI,TAU,sin,cos,asin,acos,atan2,hypot,sqrt,min,max,xy,place,range,pick,model,round,group,arm,pin,bore,box,ring,disc,rodY,rodX,plate,hole,polygon,bolt,slotted,post,bench,tag,bright,orange,dark,steel,iron,brass,paint,teal,mat} from '../lib/solid.js'
import {crankDisk,connecting} from '../lib/linkage.js'
import {gearbox} from '../lib/bevel.js'
import {screw,nut} from '../lib/helix.js'
const timber=mat(0xc48a52,.196,.573)

const grips=model([174,180],'夹持','偏心工作台夹具','工件进给 → 偏心夹紧',
 '推入板材，偏心夹头转到开口更小的位置。换成单侧夹头，可以和固定靠山一起使用。',
 '偏心轮绕固定销旋转时，离轴心较远的一侧逐渐靠近板材。这里将原图的异形夹爪简化为偏心圆轮，用设定的相位展示推入和松开，忽略自锁所需的摩擦条件。',
 [pick('夹持方式',['双偏心','单侧靠山']),range('工件厚度',.449,1.152,.001,.836),range('偏心距',.131,.389,.003,.248)],
 (g,[k,w,e])=>{
    const r=.84,h=-2.796
    bench(g,h,7.27,2.861)
    box(g,paint,.31,-.198,-.596,2.281,5.191,.277)
    box(g,steel,1.786,0,-.469,4.433,w-.184,.173)
    const work=group(g)
    box(work,timber,0,0,0,4.318,w,.746,.042)
    const cams=[-1,1].map(i=>{
      if(i<0&&k){
        box(g,steel,0,-w/2-.211,0,3.541,.403,.932,.04)
        return null
      }
      const y=i*(r+w/2+e+.007)
      pin(g,0,y,-.717,.518)
      const p=group(g,0,y,0),s=new T.Shape()
      s.absarc(e,0,r-.019,0,TAU);hole(s,0,0,bore+.019)
      plate(p,i<0?steel:orange,s,0,0,0,.707,.019)
      ring(p,iron,0,0,.409,.218,bore,.123,.013)
      disc(p,brass,e+.574,0,.374,.082,.041)
      return p
    })
    return {move(t){
      const u=.5-.5*cos(t)
      work.position.x=3.354-u*3.501
      cams.forEach((p,j)=>{if(p)p.rotation.z=(j?-1:1)*u*PI/2})
    },labels:[tag('偏心夹头',cams[1],.464,0,.366,-1),tag('工件',work,1.134,0,.381,1,1)],metric:'夹紧间隙 '+round(w+.014,3)}
 },{aliases:{174:'双侧偏心夹',180:'单侧台夹'},presets:{180:[1,.84,.248]}})

const disengage=model([176,177],'离合','转槽式曲柄离合','转动导槽 → 传动与脱开',
 '把开口槽转过九十度。销进入径向槽时带着曲柄走，槽沿切向时销从开口通过。',
 '从正面看，两根曲柄同轴。模型把原图中的槽环画成两条平行槽边，避免遮住销的轨迹。切换到脱开后，输出臂停下，输入曲柄仍可整周旋转。',
 [pick('槽口方向',['径向接合','切向脱开']),range('销轴半径',1.54,2.2,.01,1.82)],
 (g,[k,r])=>{
    const h=-r-.806
    bench(g,h,6.245,3.467)
    post(g,0,0,h,-.969,1.021)
    const drive=arm(g,orange,r,-.41,.217,.164)
    pin(drive,r,0,-.112,.708,.091)
    const out=arm(g,iron,r,.728,.239,.212,{holes:[[0,0,bore]],flat:true})
    const head=group(out,r,0,-.734)
    head.rotation.z=k?PI/2:0
    disc(head,dark,0,0,.533,.519,.149)
    for(const i of [-1,1])box(head,steel,0,i*.379,.139,.86,.204,.658,.044)
    return {move(t){drive.rotation.z=t;out.rotation.z=k?PI/2:t},
     labels:[tag('输入臂',drive,.923,0,.102,-1),tag('槽环',head,0,.38,.479)],metric:k?'输出静止':'同相同速'}
 },{presets:{177:[1,1.82]},aliases:{176:'曲柄离合接通',177:'曲柄离合脱开'},angle:63})

const lever=model(190,'夹持','丝杠杠杆压板','螺杆升降 → 反向压紧',
 '拧动右侧螺杆，让它顶起压板的一端。压板绕支点摆动，另一端便压向工件。',
 '增大支点到螺杆的距离，可以增大理论夹紧力，但压板工作端的位移也相应减小。模型按螺杆顶端与压板下表面相切解算角度。',
 [range('螺距',.164,.321,.001,.231),range('右侧力臂',1.625,2.339,.002,2.101)],
 (g,[p,L])=>{
    const h=-2.06,y=.726,x=-.407,X=L+x
    bench(g,h,7.899,3.24)
    post(g,x,y,h,-.687,.424)
    const bar=arm(g,steel,2.063+L,.138,.184,.257,{holes:[[1.694,0,bore]],flat:true,bush:false})
    const ax=gearbox(g,X,0,.138)
    const wheel=screw(ax,iron,0,0,0,.189,.293,p,2.857)
    nut(ax,orange,0,0,-.368,.189,.293,p,.69,{outer:.61,phase:-.368*TAU/p})
    box(g,dark,X,-1.212,-.986,.61,1.675,.346)
    box(g,dark,X,-.486,-.639,.51,.311,.796)
   disc(wheel,brass,0,0,1.457,.189,.073)
    rodX(wheel,steel,0,0,-1.459,.084,1.464)
    const angle=t=>{
      let a=-.782,b=.782
      for(let i=0;i<20;i++){
        const u=(a+b)/2
        if(L*sin(u)-(1.495+t-y)*cos(u)<.19+.189*abs(sin(u)))a=u;else b=u
      }
      return a
    }
    const phi=angle(.147)
    const Y=y-1.694*sin(phi)-.187
    box(g,timber,x-1.434,(Y+h)*.5,.138,1.222,Y-h,.841,.023)
    return {move(t){
      const v=.147-.5*p*(1+cos(t))
      wheel.position.z=v;wheel.rotation.z=v*TAU/p
      const a=angle(v)
      place(bar,xy(x,y,-1.694,a),a)
    },labels:[tag('压板',bar,.619,0,.141,-1),tag('调节螺杆',wheel,0,0,.782)],metric:'杠杆力臂比 '+round(L/1.694)}
 })

const wedge=model(381,'夹持','双楔木工夹','沿槽推进 → 两侧夹紧',
 '把两片楔块沿斜面推入，平行内侧面便会同时靠近木板。',
 '斜面把长距离的纵向进给变成短距离横向夹紧。斜率越小，单位行程内的开口变化越小。模型展示理想刚体约束，不估算摩擦与自锁。',
 [range('楔面斜率',.14,.328,.002,.244),range('板宽',.674,1.536,.002,1.12)],(g,[s,w])=>{
   const b=-2.812
   bench(g,b,6.741,3.427)
   box(g,dark,0,-.073,-.673,6.175,5.465,.323)
   box(g,timber,0,0,-.116,w,5.317,.718,.026)
   const rows=[-1,1].map(i=>{
     const p=group(g)
     p.scale.x=i
     const d=w/2+.472
     polygon(p,iron,[[d, -1.655],[2.744,-1.655],[2.744,2.124],[d+3.779*s,2.124]],0,.987,[],.01)
     for(const y of [-1.138,1.583])bolt(p,2.467,y,.508)
     const slide=group(p)
     polygon(slide,orange,[[0,0],[.403,0],[.403+1.676*s,1.676],[0,1.676]],0,.775,[],.011)
     box(slide,brass,.286,1.802,0,.531,.267,.826)
     return slide
   })
   return {move(t){
     const f=.794*(1+cos(t))
     rows.forEach(o=>place(o,[w/2+.026+f*s,-1.651+f]))
   },labels:[tag('楔块',rows[0],.211,1.403,.412,-1),tag('斜面',g,1.928,.187,.501)],metric:'开口变化 '+round(3.176*s)}
 })
export default [grips,disengage,lever,wedge]

