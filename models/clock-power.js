import {T,PI,TAU,sin,cos,abs,min,max,sqrt,atan2,hypot,xy,group,bench,post,pin,pulley,bore,ring,disc,box,rodX,rodY,tag,steel,orange,dark,bright,brass,iron,range,pick,model,round} from '../lib/solid.js'
import {gear} from '../lib/gears.js'
import {ratchet,ratchetPawl} from '../lib/ratchet.js'
import {cord,routing} from '../lib/bands.js'
import {sheave,load} from '../lib/hoist.js'

const drive=model(320,'钟表','环绳续力装置','收绳上链 → 保持驱动',
 '闭合绳绕过两只上轮和两只吊重滑轮。收绳时一边升起，另一边下移，走时轮仍受牵引。',
 '小配重负责保持绳的张力。可调节提拉幅度，观察两只滑轮的位移关系。以绳长守恒计算第二只动滑轮的位置，棘轮止回部分在后侧，省去轮系负载。',
 [range('提拉幅度',.291,.769,.002,.531),range('吊轮半径',.304,.553,.003,.442)],(g,[a,r])=>{
   const x=1.292,y=1.931,h=-3.586,R=.782
   bench(g,h,5.991,3.946)
   const fixed=[-1,1].map(i=>{
     post(g,x*i,y,h,-1.52,.613)
     return sheave(g,x*i,y,0,R,i<0?iron:orange,.442)
   })
   const frame=[-1,1].map(i=>{
     const p=group(g,x*i)
     const w=sheave(p,0,0,0,r,steel,.467)
     pin(p,0,0,-.468,.526)
     rodY(p,bright,0,-.414,.438,.062,.823)
     load(p,0,-.806,.432,i===1?1.16:.642,i===1?.659:.433)
     return {p,w}
   })
   const wheel=ratchet(g,-x,y,-.636,.926,16,iron,.174)
   const cable=cord(g,brass,.034,318,10,true)
   function path(L,U){
     return routing([[-x,L,-r-.046],[-x,y,-R-.046],[x,U,r+.046],[x,y,R+.046]])
   }
   const initial=path(-.901,-.901).L
   return {move(t){
      const left=-.901+a*sin(t)
      let lo=-2.385,hi=.493
      for(let i=0;i<18;i++){
        const mid=(lo+hi)/2
        if(path(left,mid).L<initial)hi=mid;else lo=mid
      }
      const p=path(left,lo)
      cable.setPath(u=>{const [x,y]=p.point(p.L*u);return [x,y,.087*sin(TAU*u)]})
      frame[0].p.position.y=left;frame[1].p.position.y=lo
      fixed[0].rotation.z=wheel.rotation.z=-t+sin(t)*a/R
      fixed[1].rotation.z=t;frame.forEach(({w},i)=>w.rotation.z=(i===0?-1:1)*R*t/r)
   },labels:[tag('走时轮',fixed[1],0,0,.661),tag('配重',frame[0].p,0,-1.019,.689,-1)]}
 })

const barrel=model(321,'钟表','哈里森续力轮','上链切换 → 发条补力',
 '平时由重锤带动走时大轮。上链时止动爪扣住棘轮，夹在两轮之间的弹簧继续带动走时轮。',
 '观察上链期间弹簧两端的角度差。它把短时间释放的弹力交给大轮，从而让传动不中断。以放大的轮间相位差表示弹性储能，略去重锤和后续轮系。',
 [range('续力角',9,43,1,26,'°'),range('齿数',24,44,2,36,' 齿')],(g,[a,n])=>{
   const h=-2.372
   bench(g,h,5.214,3.213)
   post(g,0,0,h,-1.359,.988)
   const main=gear(g,0,0,-.691,n,3.923/n,iron,{window:0})
   const drum=ratchet(g,0,0,-.226,1.472,22,brass,.193)
   const click=ratchetPawl(g,drum,PI/2,orange)
   const small=ratchet(g,0,0,.217,.681,12,steel,.231)
   const arm=group(g)
   box(g,dark,0,.053,-1.232,.187,4.841,.311)
   box(g,iron,0,2.426,-.53,.164,.154,1.51)
   box(g,iron,0,2.109,.146,.185,.688,.167)
   const spring=cord(g,orange,.043,144)
   disc(drum,bright,1.239,0,.414,.08,.784)
   disc(main,iron,-1.727,0,.645,.061,1.079)
   return {move(t){
     const u=t*TAU/n
     main.rotation.z=u
     const q=u+sin(t)*a*PI/360
     drum.rotation.z=q;small.rotation.z=q+1.071*sin(t)
     click.set(0,q)
     spring.setPath(v=>[...xy(0,0,1.37+.24*v+.079*sin(PI*v*5),q*(1-v)+(u+PI)*v),.51])
   },labels:[tag('止动爪',click,1.517,0,.283,-1),tag('走时轮',main,1.827,0,.41)],metric:'续力角 '+a+'°'}
 })
export default [drive,barrel]

