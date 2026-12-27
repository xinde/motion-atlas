import {T,PI,TAU,sin,cos,sqrt,asin,acos,atan2,min,max,floor,abs,xy,mod,clamp,range,pick,round,model,post,bench,group,arm,box,ball,bolt,ring,pin,bore,disc,sector,rodY,rodX,face,place,mesh,strut,tag,orange,dark,brass,bright,steel,iron,paint} from '../lib/solid.js'
import {bevel,bevelAngle,lateral,gearbox} from '../lib/bevel.js'
import {gear,rack} from '../lib/gears.js'
import {sweep,nut,screw} from '../lib/helix.js'
import {bearing} from '../lib/transmission.js'
import {connecting} from '../lib/linkage.js'

const index=model(364,'间歇','斜槽滚子分度器','连续旋转 → 垂轴间歇转动',
 '径向滚子从斜槽一端进入，从另一端退出，推动竖轴转过一个槽距。',
 '转到俯视图看滚子怎样从两个槽壁之间穿过。滚子离开后，竖轴停歇，等下一根滚子到达。这里用等导程的斜槽表示分度工作段，不含锁紧附件。',
 [range('拨辊数',4,6,1,5,' 个'),range('斜槽数',8,14,1,10,' 道')],(g,[n,N])=>{
   const r=1.656,R=1.329,D=R+r-.031,x=-D/2,X=-x,h=-2.232,span=.572
   bench(g,h,7.24,3.724)
   post(g,x,0,h,-1.173,.39)
   const drive=group(g,x),ax=gearbox(g,X)
   ring(drive,iron,0,0,0,1.036,bore,.498)
   for(let i=0;i<n;i++){
     const a=group(drive);a.rotation.z=i*TAU/n
     rodX(a,bright,1.239,0,0,.056,.443)
     rodX(a,orange,1.511,0,0,.102,.228)
   }
   pin(ax,0,0,h,1.866);ring(ax,paint,0,0,-1.471,.31,bore,1.512)
   const drum=group(ax)
   ring(drum,dark,0,0,0,R-.119,bore,1.422)
   for(let i=0;i<N;i++){
      sweep(drum,i===0?brass:steel,u=>{
        const y=(u*2-1)*span,t=PI+TAU*(i+.5)/N-y*PI/(span*N)
        return [[-.047,R-.127],[.047,R-.127],[.047,R+.021],[-.047,R+.021]].map(([a,d])=>[d*cos(t+a),d*sin(t+a),y])
      },26)
   }
   const beta=asin(span/r)
   return {move(t){
     drive.rotation.z=t
     const j=floor(t*n/TAU+.5),u=t-TAU*j/n
     drum.rotation.z=(j+sin(clamp(u,-beta,beta))*r/(2*span))*TAU/N
   },labels:[tag('滚子',drive,r-.14,0,.051,-1),tag('斜槽轮',drum,0,-R,.116)],metric:'每次分度 '+round(360/N)+'°'}
 })

function point(g,y){
  const geo=new T.ConeGeometry(.153,.437,32)
  geo.rotateX(PI)
  mesh(g,geo,iron,0,y,0)
  rodY(g,dark,0,y+.39,0,.172,.418)
}

const drilling=model(366,'齿轮','踏板进给钻床','旋转与进给 → 钻轴复合运动',
 '手柄通过锥齿轮带动竖轴旋转，脚踏杆负责进给。钻轴能沿键槽上下滑动。',
 '调整齿数和进给行程，分别观察钻轴的转数与高度。大齿轮转动时，轴向滑动的主轴从小齿轮的中心穿过。脚踏连杆与旋转主轴用独立套环连接。',
 [range('手柄转数',2,6,1,3,' 圈'),range('进给行程',.438,1.182,.003,.849)],(g,[n,L])=>{
   const h=-4.412,H=1.469,x=-.497
   bench(g,h,6.53,3.491)
   const root=group(g,x,H)
   root.rotation.x=PI/2
   const driveAxis=lateral(root),A=bevel(driveAxis,26,16,.082,orange),B=bevel(root,16,26,.082,steel)
   pin(driveAxis,0,0,.264,3.146)
   const hand=connecting(driveAxis,iron,.913,2.782)
   pin(hand,.913,0,-.139,.746)
   bearing(g,x+2.297,H,h)
   const drill=group(g,x)
   rodY(drill,bright,0,1.349,0,.105,4.784)
   point(drill,-1.431)
   const sleeve=ring(g,dark,x,0,0,.261,.116,.269);sleeve.rotation.x=PI/2
   const pivot=[-1.697,-2.127]
   post(g,...pivot,h,-.889,1.009)
   const pedal=arm(g,iron,3.626,.626,.182,.139,{bush:false,flat:true,holes:[[0,0,bore],[.934,0,bore]]})
   const rod=strut(g,brass,[0,0,0],[1,0,0],.068)
   const guide=group(g,x)
   box(guide,iron,-1.094,0,.513,2.439,.196,.187)
   box(guide,iron,0,0,.291,.249,.187,.316)
   return {move(t){
      const shift=(1-cos(t))*L*.5
      drill.position.y=-shift
      hand.rotation.z=A.rotation.z=n*t
      drill.rotation.y=-(B.rotation.z=bevelAngle(n*t,26,16))
      guide.position.y=sleeve.position.y=2.78-shift
      const a=asin(clamp(.569-shift/.937,-.862,.862))
      place(pedal,xy(...pivot,-.934,a),a)
      const p=xy(...pivot,-.934,a)
      rod.join([...p,.472],[p[0],guide.position.y-.106,.472])
   },labels:[tag('钻轴',drill,0,-.697,.127,-1),tag('输入锥轮',A,0,0,1.187)],metric:'每周期钻轴转 '+round(n*26/16)+' 圈'}
 })

const frameDrill=model([379,380],'螺旋','夹架手摇钻','手动回转 → 夹持进给',
 '一套手柄转动钻轴，另一套手柄调节螺杆。切换进给端，观察由工作台上升或由钻轴下降实现的相对靠近。',
 '图 379 把进给螺杆放在钻头对面，图 380 把钻轴装入空心螺杆。注意固定螺母的位置，钻轴与进给套可以有不同的转速。',
 [pick('进给端',['工件台','钻轴套']),range('螺距',.236,.397,.001,.341)],(g,[k,p])=>{
    const h=-3.154,x=.556,y=k?1.169:-1.732
    bench(g,h,4.371,3.223)
    box(g,paint,-1.271,-.469,0,.429,5.353,.697)
    const a=gearbox(g,x,0)
    for(const s of [-1,1]){
      const H=s===1?1.169:-1.732
      box(g,iron,-.683,H,0,H===y?1.319:1.687,.391,.581)
      if(H===y)nut(a,brass,0,0,H,.267,.393,p,.593,{outer:.613})
      else ring(a,dark,0,0,H,.451,.123,.587)
    }
    const feed=group(g,x,y),thread=gearbox(feed)
    const screwBody=screw(thread,steel,0,0,0,.267,.393,p,1.792,{h:.129})
    for(const s of [-1,1])rodX(screwBody,orange,.542*s,0,k?1.018:-1.018,.066,.766)
    ring(screwBody,dark,0,0,k?.975:-.975,.227,.136,.165,.011)
    const spindle=group(g,x),handle=group(spindle)
    rodY(spindle,bright,0,1.651,0,.099,3.33)
    point(spindle,-.283)
    box(handle,orange,-.601,3.237,0,1.461,.179,.243)
    rodY(handle,iron,-1.281,3.512,0,.109,.635)
    const table=group(g,x)
    rodY(table,dark,0,0,0,.562,.217)
    if(!k)rodY(table,steel,0,-.148,0,.117,.154)
    else rodY(table,steel,0,-.613,0,.106,1.269)
    return {move(t){
      const f=.216*cos(t)
      screwBody.rotation.z=-f*TAU/p
      feed.position.y=y-f
      spindle.position.y=k?-.092-f:.261
      table.position.y=k?-.938:-.642-f
      handle.rotation.y=spindle.rotation.y=0
      spindle.rotation.y=4*t
    },labels:[tag('进给螺杆',feed,0,.074,.343,1,1),tag('摇柄',handle,-1.276,3.435,.119,-1)],metric:'进给行程 0.432'}
 },{aliases:{379:'下置进给夹钻',380:'空心螺杆夹钻'},presets:{380:[1,.31]}})

export default [index,drilling,frameDrill]

