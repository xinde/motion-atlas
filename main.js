import {viewer} from './viewer.js'
import models from './mechanisms.js'
const $=s=>document.querySelector(s)
const icons={
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.2 9a2.9 2.9 0 1 1 4.1 2.6c-.9.4-1.3 1-1.3 2M12 16.6v.2"/>',
 full:'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/>',
 small:'<path d="M8 3v5H3m18 0h-5V3M3 16h5v5m8 0v-5h5"/>',
 grid:'<g><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></g>',
 play:'<path fill="currentColor" d="M7 4l13 8-13 8z"/>',
 pause:'<path stroke-width="4.1" stroke-linecap="round" d="M8.6 6v12M15.4 6v12"/>',
 restart:'<path d="M3 5v6h6M3 11a9 9 0 1 1 1.7 6.2"/>',
 reverse:'<path d="M3 8h17l-4-4m5 12H4l4 4"/>',
 cube:'<path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10"/>',
 tag:'<path d="M3 4a1 1 0 0 1 1-1h8l9.2 9.2a1 1 0 0 1 0 1.4l-7.6 7.6a1 1 0 0 1-1.4 0L3 12Z"/><circle cx="8" cy="8" r="1.3"/>',
 focus:'<path d="M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4"/><circle cx="12" cy="12" r="4"/>',
 mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',left:'<path d="m15 6-6 6 6 6"/>',
 right:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',
 book:'<path d="M12 6C10 4 5 4 2 5v14c3-1 8-1 10 1 2-2 7-2 10-1V5C19 4 14 4 12 6v14"/>'
}
const icon=key=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
const canvas=$('canvas'),page=$('#list'),dialog=$('dialog'),phase=$('#phase')
let view
try{view=viewer(canvas,$('#labels'))}catch(error){
  $('#labels').textContent='3D 视图需要 WebGL 2，请在浏览器中开启硬件加速后刷新。'
  throw error
}
const thumb=import.meta.env.DEV&&new URLSearchParams(location.search).has('thumb')
const pad=n=>String(n).padStart(2,'0')
let index,angle,turns=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches&&!thumb,rate=1,dir=1,last=0
function play(on){
  playing=on
  const b=$('#play')
  b.innerHTML=icon(on?'pause':'play')
  b.title=on?'暂停':'播放';b.setAttribute('aria-label',b.title)
}
function update(change=true){
  view.render((angle+turns*360)*Math.PI/180,change)
  if(change){
    phase.value=angle
    phase.style.setProperty('--pct',angle/3.6+'%')
    $('#reading').textContent=Math.round(angle)+'°'
  }
}
function advanceBy(delta){
  const raw=angle+delta
  turns+=Math.floor(raw/360)
  angle=(raw+360)%360
}
function frame(now){
  const advance=playing&&!dialog.open
  if(advance)advanceBy(dir*rate*Math.min(100,now-last)*.054)
  update(advance);last=now
  requestAnimationFrame(frame)
}
function choose(i){
  const m=models[index=i]
  turns=0;angle=m.angle
  $('#number').textContent='FIG. '+pad(i+1);$('#type').textContent=m.type
  $('h1').textContent=m.title;$('#description').textContent=m.desc
  document.title=m.title+' · 机械图鉴'
  view.open(m,thumb);play(playing);update()
  if(thumb)return
  Array.from(page.children).forEach((b,k)=>b.setAttribute('aria-current',k===i))
  const card=page.children[i]
  if(card.offsetLeft<page.scrollLeft-1||card.offsetLeft+card.offsetWidth>page.scrollLeft+page.clientWidth+1)page.scrollLeft=card.offsetLeft
}
function library(el){
  models.forEach((m,i)=>{
    const b=document.createElement('button')
    b.setAttribute('aria-current',index===i)
    b.innerHTML='<small>'+pad(i+1)+'</small><img alt="" src="./thumb/'+(i+1)+'.webp"><span>'+m.title+'</span>'
    b.onclick=()=>{dialog.close();if(index!==i)location.hash='m'+(i+1)}
    el.append(b)
  })
}
function route(){
  const n=Number(location.hash.slice(2))
  choose(Number.isInteger(n)&&models[n-1]?n-1:0)
}
if(!thumb)library(page)
route()
if(thumb)window.drawThumbnail=choose
else requestAnimationFrame(frame)
window.onhashchange=route
$('#play').onclick=()=>play(!playing)
$('#restart').onclick=()=>{turns=0;angle=0;update()}
$('#reverse').onclick=e=>{dir*=-1;e.currentTarget.setAttribute('aria-pressed',dir<0)}
phase.onpointerdown=()=>play(false)
phase.oninput=()=>{play(false);angle=+phase.value;update()}
$('#home').onclick=()=>view.preset()
$('#plus').onclick=()=>view.zoom(1.2)
$('#minus').onclick=()=>view.zoom(1/1.2)
$('#tags').onclick=e=>{
  const b=e.currentTarget,on=b.getAttribute('aria-pressed')!=='true'
  view.annotate(on);b.setAttribute('aria-pressed',on)
}
function menu(id,name,values,action){
  const b=$(id),el=$(name)
  function open(on){el.hidden=!on;b.setAttribute('aria-expanded',on)}
  b.onclick=()=>open(el.hidden)
  values.forEach(v=>{
    const item=document.createElement('button')
    item.textContent=v;item.onclick=()=>{action(v);open(false)}
    el.append(item)
  })
  document.addEventListener('click',e=>{if(!b.contains(e.target))open(false)})
  document.addEventListener('keydown',e=>{if(e.key==='Escape')open(false)})
}
menu('#views','#viewMenu',['立体','正面','右侧','背面','左侧','俯视','仰视'],v=>view.preset(v))
menu('#speed','#speeds',['0.25×','0.5×','1.0×','1.5×','2.0×'],v=>{rate=parseFloat(v);$('#speed span').textContent=v})
function show(title,html){
  $('dialog h2').textContent=title
  $('#content').innerHTML=html
  dialog.showModal()
}
$('#all').onclick=()=>{show('全部机构','<div class="gallery"></div>');library($('.gallery'))}
$('#principle').onclick=()=>{
  const m=models[index]
  show(m.title,'<small>'+m.en+'</small><h3>工作原理</h3><p>'+m.detail+'</p><h3>常见应用</h3><p>'+m.use+'</p>')
}
$('#help').onclick=()=>show('操作指南','<h3>从不同角度观察</h3><p>拖动模型旋转，滚轮缩放，按住右键拖动可平移。触屏上单指旋转，双指捏合缩放或平移。</p><p>点击立方体切换视角，点击取景框恢复初始视角。标签按钮可开关零件名称。</p><h3>手动驱动</h3><p>拖动进度条可暂停并改变驱动相位。按空格播放或暂停，按 ← 或 → 每次调整 1°，按住 Shift 每次调整 10°。双箭头可反转播放方向。</p><p>机构为运动原理示意，部分支撑、紧固件与锁止结构已简化。</p>')
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function scrollList(sign){
  const gap=page.children[1].offsetLeft,count=Math.round(page.clientWidth/gap)
  page.scrollBy({left:gap*sign*count,behavior:'smooth'})
}
$('#prev').onclick=()=>scrollList(-1)
$('#next').onclick=()=>scrollList(1)
const arrows=()=>{
  $('#prev').disabled=page.scrollLeft<=1
  $('#next').disabled=page.scrollLeft+page.clientWidth>=page.scrollWidth-1
}
page.onscroll=arrows;new ResizeObserver(arrows).observe(page)
function fullIcon(on){
  $('#full').innerHTML=icon(on?'small':'full')
  $('#full').title=on?'退出全屏':'全屏';$('#full').setAttribute('aria-label',$('#full').title)
  document.body.classList.toggle('fullscreen',on)
}
$('#full').onclick=async()=>{
  if(document.fullscreenElement)return document.exitFullscreen()
  if(document.body.classList.contains('fullscreen'))return fullIcon(false)
  try{await document.documentElement.requestFullscreen()}catch{fullIcon(true)}
}
document.onfullscreenchange=()=>fullIcon(!!document.fullscreenElement)
document.addEventListener('keydown',e=>{
  if(dialog.open)return
  if(e.key==='Escape')fullIcon(false)
  if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();play(!playing)}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();play(false)
    advanceBy(Math.round(angle)-angle+(e.shiftKey?10:1)*(e.key==='ArrowRight'?1:-1))
    update()
  }
})
