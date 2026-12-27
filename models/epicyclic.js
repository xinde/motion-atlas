import {T,PI,TAU,V,sin,cos,asin,acos,tan,atan2,abs,mod,hypot,sqrt,min,max,clamp,mix,smooth,xy,dist,angle,crossing,face,place,round,deg,model,range,pick,group,arm,post,bench,box,ball,strut,rodY,rodX,ring,sector,turned,slotted,pin,pulley,bore,disc,path,plate,polygon,hole,tube,mesh,slotPath,bolt,tag,brass,orange,dark,bright,steel,iron,paint,glass,water,teal,red,black} from '../lib/solid.js'
import {bevel,lateral,gearbox,bevelAngle} from '../lib/bevel.js'
import {gear,meshAngle} from '../lib/gears.js'

// A horizontal bevel pinion sees one wheel above and one below. The lower
// member uses a right-handed local frame with its Z axis pointing down.
function below(g){
   const p=group(g);p.rotation.x=PI;return p
}
function bush(g,m,z0,z1,ri=.113,ro=.19){
  return ring(g,m,0,0,(z0+z1)/2,ro,ri,z1-z0,.008)
}
const nested=model(506,'轮系','双端驱动锥齿轮系','两路转速 → 行星架合成',
 '横轴上的两只锥齿轮分别驱动上下两端。里面的双联行星轮同时受到两端约束，它的自转与绕主轴的公转由两路速比共同决定。',
 '外侧两对锥齿轮把同一根输入轴的运动分为两路。内侧两对在行星架上相遇，给定首轮和末轮的速度后，行星架的转速由两对啮合约束共同确定。从侧面看四层齿轮的相对位置。',
 [range('外侧主动轮',26,30,2,28,' 齿'),range('内侧主动轮',20,24,2,22,' 齿'),range('小行星轮',14,18,2,16,' 齿')],(g,[a,h,e])=>{
   const b=36,c=26,d=22,f=18,n=30,small=.838,opts={small},y=-3.784
   bench(g,y,9.893,7.647,.427)
   const G=gearbox(g),lower=below(G),input=lateral(G)
   const A=bevel(input,a,b,.184,orange,PI/2,opts)
   const H=bevel(input,h,n,.149,brass,PI/2,opts)
   const B=bevel(lower,b,a,.184,iron,PI/2,opts)
   const U=bevel(G,n,h,.149,steel,PI/2,opts)
   const C=bevel(lower,c,d,.09,brass,PI/2,opts)
   const F=bevel(G,f,e,.067,orange,PI/2,opts)
   const frame=group(G)
   const axle=lateral(frame)
   const D=bevel(axle,d,c,.09,iron,PI/2,opts)
   const E=bevel(axle,e,f,.067,steel,PI/2,opts)
   // Spindles run through the bored centres. The bevel pinions never pass
   // through the vertical shaft when the planet carrier turns.
   pin(input,0,0,1.748,4.829)
   pin(G,0,0,y+.136,2.899,.094)
   pin(axle,0,0,.128,1.579,.089)
   ring(frame,dark,0,0,0,.191,.108,.375)
   bush(C,brass,C.userData.d+.146,B.userData.d*small,.119,.219)
   bush(F,iron,F.userData.d+.136,U.userData.d*small,.124,.212)
   bush(H,steel,H.userData.d+.149,A.userData.d*small,.119,.221)
   bush(E,dark,E.userData.d+.147,D.userData.d*small,.113,.155)
   for(const z of [2.593,y+.179])ring(G,dark,0,0,z,.318,.102,.336)
   box(g,paint,4.321,(y-.303)/2,0,.555,-y-.298,.528)
   ring(input,dark,0,0,4.315,.379,.123,.505)
   rodY(g,iron,0,y+.29,0,.454,.584)
   box(g,iron,-3.971,(y+2.586)/2,0,.351,-y+2.592,.365)
   box(g,dark,-2.012,2.582,0,3.661,.245,.275)
   const marker=arm(frame,orange,1.014,2.833,.153,.127,{bush:false,holes:[[0,0,.103]],flat:true})
   const vB=-a/b,vU=-h/n
   const speed=(f*d*vU-c*e*vB)/(f*d+c*e)
   return {move(t){
     A.rotation.z=H.rotation.z=t
     const u=C.rotation.z=B.rotation.z=(a+1)*PI/b+vB*t
     const v=F.rotation.z=U.rotation.z=(h+1)*PI/n+vU*t
     frame.rotation.z=t*speed
     D.rotation.z=bevelAngle(u+frame.rotation.z,c,d)
     E.rotation.z=bevelAngle(v-frame.rotation.z,f,e)
   },labels:[tag('输入轴',input,0,0,4.827),tag('行星架输出',marker,.842,0,.079,-1)],metric:'行星架转速 '+round(speed,4)+'×'}
 },{keywords:'双端输入 周转轮系 差动'})

// E and H are coaxial spur gears on two nested sleeves. F and G are joined
// on the planet pin. The opposed 10-tooth pinions impose H = −E. Eliminating
// planet speed in the carrier frame leaves E / carrier = (EG − FH)/(EG + FH).
export function slowRatio(e,f,k,h,a,c){
  return (e*k-f*h)/(e*k+f*h)*a/c
}
const slow=model(507,'轮系','微差行星减速器','行星架回转 → 极慢输出',
 '行星架每转一圈，两根套筒都会以极小的角度反向转动。再用一对小锥轮驱动大锥轮，得到肉眼很难察觉的慢速输出。',
 '预设中两对齿数的交叉乘积是 61×41＝2501 和 49×51＝2499。套筒转速等于两数之差除以两数之和，即行星架的 1/2500。末级再由 10 齿带动 100 齿，输出轮每转一圈，行星架要转 25,000 圈。换一只齿轮，观察速比和转向。',
 [range('中心轮 E',56,66,1,61,' 齿'),range('行星轮 G',38,46,1,41,' 齿'),pick('输出轮 C',['100 齿','80 齿','60 齿'])],(g,[e,k,i])=>{
   const f=49,h=51,a=10,c=100-20*i,m=4.924/c,S=1.823
   const floor=-3.427,center=-.382
   bench(g,floor,7.575,6.724)
   const base=group(g,0,center)
   base.rotation.y=.167
   const G=gearbox(base),lower=below(G),X=lateral(G)
   const top=bevel(G,a,c,m,brass,PI/2,{h:.091})
   const bottom=bevel(lower,a,c,m,orange,PI/2,{h:.061})
   const output=bevel(X,c,a,m,steel,PI/2,{h:.097})
   pin(G,0,0,floor-center+.011,4.329,.05)
   pin(X,0,0,.142,1.69,.084)
   ring(X,dark,0,0,1.329,.298,.097,.329)
   box(base,paint,1.318,(floor-center-.21)/2,0,.374,center-floor-.21,.475)
   rodY(base,dark,0,floor-center+.158,0,.442,.316)
   const Z=3.089,upper=3.691,deck=4.087
   const frame=group(G)
   const beam=arm(frame,iron,S,deck,.193,.156,{holes:[[0,0,.066],[S,0,.101]],bush:false,flat:true})
   pin(frame,S,0,Z-.212,deck+.151,.083)
   const E=gear(G,0,0,upper,e,2*S/(e+f),orange,{d:.243,h:.062})
   const H=gear(G,0,0,Z,h,2*S/(k+h),brass,{d:.244,h:.09})
   const F=gear(frame,S,0,upper,f,2*S/(e+f),steel,{d:.243,h:.098})
   const J=gear(frame,S,0,Z,k,2*S/(k+h),iron,{d:.244,h:.098})
   bush(E,steel,-bottom.userData.d*.683-upper,-.119,.056,.079)
   bush(H,dark,top.userData.d+.151-Z,-.118,.087,.146)
   bush(J,dark,.173,upper-Z-.12,.095,.191)
   const speed=slowRatio(e,f,k,h,a,c),w=speed*c/a
   const stamp=group(output,0,0,output.userData.d+.078)
   box(stamp,orange,0,1.498,0,.093,1.277,.032,.007)
   return {move(t){
     frame.rotation.z=t
     E.rotation.z=w*t;H.rotation.z=-w*t
     F.rotation.z=meshAngle(E.rotation.z-t,e,f)
     J.rotation.z=meshAngle(H.rotation.z-t,h,k)
     top.rotation.z=bottom.rotation.z=-w*t
     output.rotation.z=bevelAngle(-w*t,a,c)
   },labels:[tag('双联行星轮',F,0,.371,.121,-1),tag('低速输出',stamp,0,1.741,0)],metric:'减速比 '+round(1/abs(speed),2).toLocaleString('zh-CN')+' ∶ 1 · '+(speed>0?'正向':'反向')}
 },{keywords:'25000 极慢运动 微动 减速箱 行星轮系',angle:119})
export default [nested,slow]
