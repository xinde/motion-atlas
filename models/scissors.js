import {PI,TAU,deg,sin,cos,sqrt,hypot,tan,xy,place,face,arm,pin,group,box,rodY,rodX,disc,bore,bolt,bench,post,slotted,guide,ring,tag,model,pick,range,round,iron,orange,steel,brass,bright,dark,paint} from '../lib/solid.js'
import {Xguide,Yguide,connecting} from '../lib/linkage.js'

const tongs=model(144,'连杆','剪叉伸缩机构','短距推动 → 长距伸缩',
 '一组交叉连杆的开合，会让所有剪叉同步改变夹角。最远端的位移随着节数增加。',
 '把每一节的中点和两端铰接起来，杆长便强制各节保持相同的开度。输入端推动第一道关节，末端移动量是它的若干倍。试着把节数从两节增加到六节。',
 [range('剪叉节数',2,6,1,4,' 节'),range('交叉杆长',1.236,2.122,.002,1.834)],(g,[n,L])=>{
   const B=-1.551,W=n*L*.814,x=-W/2
   bench(g,B,W+1.29,2.378)
   const c=group(g)
   post(g,x,0,B,-.761,.506,.07)
   const links=[],pins=[]
   for(let i=0;i<n;i++){
     const pair=[-1,1].map(j=>arm(c,j===1?steel:i===0?orange:iron,L*.5,.162*j,.124,.126,{holes:[[0,0,.079],[L*.5,0,.079]],bush:false,flat:true}))
     const cross=[-1,1].map(j=>arm(c,j===1?steel:i===0?orange:iron,L*.5,.162*j,.124,.126,{holes:[[0,0,.079],[L*.5,0,.079]],bush:false,flat:true}))
     links.push({pair,cross})
     pins.push({mid:i===0?null:pin(c,0,0,-.259,.285,.069),upper:pin(c,0,0,-.259,.285,.069),lower:pin(c,0,0,-.259,.285,.069)})
   }
   const end=pin(g,0,0,-.247,.574,.067)
   const plate=group(g)
   box(plate,orange,0,0,.683,.368,.375,.192)
   box(plate,steel,0,-.505,.681,.189,.734,.218)
   box(plate,dark,0,-.973,.639,.758,.214,.541)
   box(g,iron,0,-1.197,.631,W+.267,.219,.691)
   box(g,paint,0,-1.397,.631,W+.061,.298,.467)
   return {move(t){
     const a=(47.5+19.5*sin(t))*deg,D=L*cos(a),Y=L*.5*sin(a)
     for(const [i,{pair,cross}] of links.entries()){
       const A=[x+i*D,0],B=[A[0]+D,0]
       for(const [j,sgn] of [-1,1].entries()){
         const Q=[A[0]+D/2,Y*sgn]
         face(pair[j],A,Q);face(cross[1-j],Q,B);place(j?pins[i].upper:pins[i].lower,Q)
       }
       if(i)place(pins[i].mid,A)
     }
     place(end,[x+n*D,0]);place(plate,[x+n*D,0])
   },labels:[tag('固定端',g,x,0,.591,-1),tag('移动端',plate,0,0,.798)],metric:'末端与首节位移比 '+n+' ∶ 1'}
 },{angle:224,keywords:'懒人钳 伸缩架 千斤顶'})

const diamond=model(273,'连杆','菱形换向机构','水平合拢 → 竖直分离',
 '左右两根杆同时向内推，四边形的上下顶点便向外分开。','四根杆一样长，对角线互相垂直平分。把横向半跨度当作直角三角形的一条边，就能由杆长求另一个方向的位置。',
 [range('四边杆长',1.342,2.317,.005,1.822),range('最小倾角',22,42,1,33,'°')],(g,[L,v])=>{
   const h=-4.392
   bench(g,h,7.632)
   const bars=[0,1,2,3].map(i=>{
     const p=group(g)
     const arm=connecting(g,i%2?orange:steel,L,i%2?.321:.026)
     pin(p,0,0,-.366,.472)
     const rail=group(p)
     rail.rotation.z=i*PI/2
     disc(rail,dark,0,0,-.24,.203,.272)
     rodX(rail,bright,1.051,0,-.244,.087,1.872)
     if(i%2===0)Xguide(g,(i===0?1:-1)*(L+.493),0,h,-.244)
     return {p,arm}
   })
   return {move(t){
     const a=(v+(68-v)*(1+sin(t))/2)*deg,X=L*cos(a),Y=L*sin(a)
     const pts=[[X,0],[0,Y],[-X,0],[0,-Y]]
     bars.forEach(({p,arm},i)=>{place(p,pts[i]);face(arm,pts[i],pts[(i+1)%4])})
   },labels:[tag('输入杆',bars[2].p,-.654,0,-.174,-1),tag('输出杆',bars[1].p,0,.528,-.166)],metric:'四边等长 '+round(L,3)}
 })

const slots=model(252,'连杆','对称斜槽夹持','竖直输入 → 同步开合',
 '升降一对斜槽，两只滚子就会沿着水平导槽相向或背向滑动。',
 '两条槽斜率的绝对值相等，因此左右滚子走过的距离也相等。增大槽的倾角，同样的竖直输入会带来更大的横向位移。',
 [range('槽与竖直夹角',19,43,1,29,'°'),range('半行程',.395,.902,.003,.698)],(g,[angle,h])=>{
   const a=angle*deg,L=1.121/cos(a),X=1.398,Y=-.245
   bench(g,-2.887,6.749)
   const yoke=group(g)
   const rail=slotted(g,dark,5.662,.487,.257,.219,.322,5.338,.151,[])
   place(rail,[-2.831,Y])
   const slides=[-1,1].map(i=>{
     const p=slotted(yoke,orange,2*L,0,.207,.208,.105,2*L-.105,.136,[])
     place(p,[i*(X+L*sin(a)),Y-L*cos(a)],PI/2+i*a)
     box(g,iron,i*2.831,-1.618,.487,.247,2.513,.219)
     const q=group(g)
     pin(q,0,0,-.186,.723,.119)
     ring(q,brass,0,0,.487,.143,.126,.283,.005)
     return q
   })
   box(yoke,steel,0,Y+1.288,0,(X-L*sin(a))*2+.256,.245,.25)
   rodY(yoke,bright,0,Y+1.911,0,.111,1.275)
   box(g,dark,0,-1.416,-.798,.232,2.936,.288)
   return {move(t){
      yoke.position.y=h*sin(t)
      slides.forEach((q,i)=>place(q,[(2*i-1)*(X+yoke.position.y*tan(a)),Y]))
   },labels:[tag('升降架',yoke,0,Y+1.442,.156,-1),tag('滚子',slides[1],0,0,.784,1,1)],metric:'开度变化 '+round(4*h*tan(a))}
 })

export default [tongs,diamond,slots]

