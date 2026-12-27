import {T,PI,TAU,pulley,xy,atan2,sin,cos,tan,sqrt,abs,acos,asin,clamp,mod,min,max,deg,round,group,model,range,pick,pin,bore,arm,face,place,guide,disc,ring,box,rodX,rodY,ball,strut,tag,bench,post,steel,dark,iron,bright,brass,orange,paint} from '../lib/solid.js'
import {sweep} from '../lib/helix.js'
import {gearbox,lateral} from '../lib/bevel.js'
import {lifterStand} from '../lib/cam.js'
import {bearing} from '../lib/transmission.js'

function bandFace(g,m,fn,start=0,end=TAU,n=180){
  return sweep(g,m,t=>{
    const a=start+(end-start)*t,c=cos(a),s=sin(a)
    return fn(a).map(([r,z])=>[r*c,r*s,z])
  },n)
}
const swash=model([95,272],'凸轮','斜盘推杆机构','空间旋转 → 轴向往复',
  '推杆顶住倾斜的盘面。斜盘每转一圈，推杆经历一次上升和下降。',
  '倾角增大或接触点离中心更远时，轴向行程都会增大。图 272 的推杆方向沿斜侧面布置。这里用倾斜的整套支承展示盘面与顶杆的空间关系。',
  [range('盘面倾角',5,27,1,18,'°'),range('接触半径',.49,1.354,.001,1.15),pick('轴线方向',['竖直','斜置'])],(g,[a,x,k])=>{
    bench(g,-2.51,6.143,3.884)
    const support=group(g,-.336,-.518,0)
    support.rotation.z=k?PI/3:0
    const axis=gearbox(support),wheel=group(axis)
    const slope=tan(a*deg)
    bandFace(wheel,orange,t=>{
      const h=slope*cos(t)
      return [[.117,.117*h-.131],[.117,.117*h],[1.668,1.668*h],[1.668,1.668*h-.131]]
    })
    ring(wheel,iron,0,0,-.132,.296,bore,.552)
    pin(axis,0,0,-1.991,.257)
    ring(axis,paint,0,0,-1.465,.379,.124,.941)
    const slide=group(support,x)
    ball(slide,brass,0,0,0,.153)
    rodY(slide,bright,0,1.36,0,.107,2.548)
    rodY(slide,iron,0,2.641,0,.217,.125)
    lifterStand(support,x,1.514,-1.988,0,2.003-x)
    if(k){
       box(g,dark,1.011,-1.837,0,.489,1.341,.54)
       box(g,iron,1.891,-.109,-.477,.282,4.786,.362)
    }
    return {move(t){wheel.rotation.z=t;slide.position.y=x*slope*cos(t)+.157/cos(a*deg)},
      labels:[tag('斜盘',wheel,-1.164,.103,.085,-1),tag('推杆',slide,0,1.838,.121)],metric:'理论行程 '+round(2*x*slope,3)}
  },{aliases:{95:'立轴斜盘',272:'斜面盘形凸轮'},presets:{272:[16,1.15,1]}})

const barrel=model([106,107,167,362],'凸轮','圆柱槽凸轮','圆柱旋转 → 轴向往复',
 '销头嵌入鼓轮外圆上的闭合槽。随着鼓轮转动，槽的左右起伏让推杆沿轴移动。',
 '改变每圈的起伏次数，比较相同转速下推杆换向的频率。图 167 将往复杆作为输入，反向带动槽鼓，几何约束相同。槽线在中段接近等速，在换向点做圆滑过渡，避免尖锐的折角。',
 [range('每圈往复',1,5,1,2,' 次'),range('往复幅度',.219,.971,.001,.71),pick('输出件',['推销','随动鼓'])],(g,[n,A,drum])=>{
    const h=-1.814,r=1.297,L=1.625
    bench(g,h,6.356,3.354)
    if(drum){
      box(g,iron,0,3.269,-.484,5.244,.222,.359)
      for(const i of [-1,1])box(g,dark,2.48*i,2.609,-.484,.17,1.371,.206)
    }
    const G=lateral(g),wheel=group(G),v=a=>A*asin(.985*sin(n*(a-PI/2)))/asin(.985)
    for(const x of [-2.639,2.639])bearing(g,x,0,h)
    pin(G,0,0,-3.076,3.076)
    ring(wheel,dark,0,0,0,r-.217,bore,L*2)
    const gap=.069+.033*n*A
    for(const i of [-1,1]){
      const section=(a)=>{
        const b=v(a)+gap*i
        const pts=[[r-.221,b],[r,b],[r,i*L],[r-.221,i*L]]
        return i>0?pts.reverse():pts
      }
      bandFace(wheel,i>0?iron:steel,section,0,TAU,420)
      ring(wheel,dark,0,0,i*(L+.071),.486,bore,.15)
      disc(wheel,orange,.742,0,i*(L+.015),.081,.041,24)
      box(g,iron,i*2.489,1.071,-.492,.327,2.494,.243)
      ring(g,paint,i*2.489,2.112,0,.284,.107,.312).rotation.y=PI/2
      box(g,paint,i*2.489,2.112,-.34,.312,.298,.231)
    }
    if(!drum)rodX(g,bright,0,2.112,0,.094,5.413)
    const slide=group(g)
    ring(slide,orange,0,2.112,0,.246,.102,.539,.02).rotation.y=PI/2
    if(drum){
      rodX(slide,bright,0,2.112,0,.083,7.649)
      const hub=pulley(slide,-.913,2.112,0,.576,steel,.61,5,.104);hub.rotation.y=PI/2
    }
    rodY(slide,brass,0,1.556,0,.053,.829)
    rodY(slide,dark,0,1.697,0,.092,.493)
    return {move(t){wheel.rotation.z=t;slide.position.x=v(PI/2-t)},
      labels:[tag('随动销',slide,0,1.548,.073,-1),tag('圆柱凸轮',wheel,0,.367,L+.024)],metric:'行程 '+round(A*2)+' · 每圈 '+n+' 次'}
 },{aliases:{106:'单波圆柱凸轮',107:'多波圆柱凸轮',167:'反驱槽鼓',362:'斜槽移鼓'},presets:{106:[1,.874,0],107:[5,.512,0],167:[1,.941,0],362:[1,.715,1]}})

const traverse=model(108,'螺旋','交叉往复丝杠','单向旋转 → 自动折返',
 '圆柱表面有左右旋向相反的两道槽。拨销沿其中一条行走，到端部后换入另一条返回。',
 '轨道交叉处，实际换向器要靠长形导舌保持当前走向。这里简化成销，按原走向越过中间交点，仅在端部改变方向。一个周期包含完整往返。',
 [range('单程圈数',2,5,1,3,' 圈'),range('行程',2.384,3.684,.01,3.264)],(g,[n,L])=>{
    const h=-1.72,r=1.063,p=L/n,Z=L/2
    bench(g,h,6.498,3.266)
    const axis=lateral(g),wheel=group(axis)
    for(const i of [-1,1]){
      bearing(g,i*2.675,0,h)
      ring(wheel,steel,0,0,i*(Z+.146),r,bore,.134)
      box(g,iron,2.675*i,1.19,-.378,.289,2.38,.243)
      box(g,dark,2.675*i,1.899,-.171,.318,.329,.534)
    }
    pin(axis,0,0,-3.071,3.071)
    ring(wheel,dark,0,0,0,r-.171,bore,L+.212)
    const gap=.071
    for(let j=0;j<2*n+2;j++){
      const z=-Z+(j-1)*p*.5
      for(let h=0;h<2;h++){
        const start=h*PI+PI/2+(j%2?PI:0)
        if(h)continue
        const delta=gap*TAU/p+.002
        const patch=(shift)=>{
          bandFace(wheel,j%2?steel:iron,a=>{
            const d=p*(.5-abs(a-start-shift)/TAU)-gap
            const z0=clamp(z-d,-Z-.014,Z+.014),z1=clamp(z+d,-Z-.014,Z+.014)
            return [[r-.18,z0],[r-.18,z1],[r,z1],[r,z0]]
          },start+shift-PI+delta,start+shift+PI-delta,67)
        }
        if(j)patch(0)
      }
    }
    rodX(g,bright,0,1.899,0,.094,5.604)
    const head=group(g)
    ring(head,orange,0,1.899,0,.253,.104,.519,.021).rotation.y=PI/2
    rodY(head,brass,0,1.33,0,.039,.75)
    rodY(head,iron,0,1.487,0,.094,.571)
    return {move(t){wheel.rotation.z=n*2*t;head.position.x=-Z+L*acos(cos(t))/PI},
      labels:[tag('导向销',head,0,1.346,.104,-1),tag('双向槽',wheel,0,.421,Z+.193)],metric:'导程 '+round(p,3)}
 },{keywords:'排线器 往复丝杆 菱形槽'})

const wave=model(165,'凸轮','波形端面凸轮','立轴旋转 → 摇臂升降',
 '一圈起伏的波形端面推动杠杆一端，另一端驱动阀杆做直线运动。',
 '摆动杆的支点在两个输出端之间。改变波峰数，比较每一圈的抬升次数。切换侧视图，可以看清滚子与波形面的配合关系。',
 [range('波峰数',2,5,1,3,' 个'),range('起伏幅度',.104,.291,.001,.204)],(g,[k,h])=>{
    const x=1.339,Y=.471,H=-3.256
    bench(g,H,6.973,4.822)
    const axis=gearbox(g,x,Y),disk=group(axis)
    pin(axis,0,0,H-Y,1.181)
    ring(axis,dark,0,0,-2.106,.26,bore,3.23,.009)
    bandFace(disk,orange,t=>[[1.067,h*cos(k*t)],[1.067,.48],[1.614,.48],[1.614,h*cos(k*t)]],0,TAU,348)
    ring(disk,iron,0,0,.518,1.614,bore,.134)
    const A=[-.195,.036],L=1.531
    post(g,...A,H,-1.83,1.933)
    const rocker=arm(g,steel,2*L,1.826,.168,.109,{holes:[[L,0,bore]],bush:false,flat:true})
    const shoe=ball(g,brass,x,0,1.34,.119)
    const dot=rodX(g,iron,0,0,0,.067,1)
    dot.rotation.y=0
    const follower=group(g,A[0]-L,0,1.826)
    box(follower,iron,0,.153,0,.519,.195,.325)
    rodY(follower,bright,0,-1.177,0,.093,2.291)
    ring(g,dark,A[0]-L,-1.411,1.826,.211,.105,.319,.01).rotation.x=PI/2
    box(g,iron,-2.172,-2.278,1.826,.666,1.956,.399)
    return {move(t){
      let v=-.128
      for(let j=0;j<4;j++){
        const X=A[0]+L*cos(v)
        const u=atan2(-1.34,X-x)-t
        v=asin((Y+h*cos(k*u)-.188-A[1])/L)
      }
      const p=xy(...A,-L,v),q=xy(...A,L,v)
      place(rocker,p,v);shoe.position.set(...q,1.34)
      dot.position.set(...q,1.61);dot.scale.z=.311
      disk.rotation.z=t;follower.position.y=p[1]-.429
    },labels:[tag('波形端面',disk,0,-1.313,.371),tag('摇臂',rocker,L/2,0,.07,-1)],metric:'每圈推动 '+k+' 次'}
 })
export default [swash,barrel,traverse,wave]

