import {viewer} from './viewer.js'
import {catalog,resolve,loadModel,refName,match,sources} from './lib/catalog.js'
import {refId,original,normalize,format} from './lib/model.js'
const $=s=>document.querySelector(s)
const icons={
 sliders:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 star:'<path d="m12 2 3 6.4 7 .9-5.1 5 1.2 7-6.1-3.5-6.1 3.5 1.2-7-5.1-5 7-.9z"/>',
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
let item,spec,values,source,angle=0,turns=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches&&!thumb,rate=1,dir=1,last=0
let generation=0,scheduled=0
const paramsByKey=new Map()
const narrow=matchMedia('(max-width: 975px)')
const saved=new Set()
try{for(const k of JSON.parse(localStorage.getItem('atlas-saved')||'[]'))saved.add(k)}catch{}
const notice=$('#notice')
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
function star(){
  const on=saved.has(item.key)
  $('#save').setAttribute('aria-pressed',on)
  $('#save span').textContent=on?'已收藏':'收藏'
  $('#save').title=on?'取消收藏':'收藏当前机构'
  $('#save').setAttribute('aria-label',$('#save').title)
}
$('#save').onclick=()=>{
  if(!item)return
  if(saved.has(item.key))saved.delete(item.key);else saved.add(item.key)
  try{localStorage.setItem('atlas-saved',JSON.stringify([...saved]))}catch{}
  star()
}
function parameters(open){
  $('#parameters').hidden=!open
  $('#adjust').setAttribute('aria-expanded',open)
  $('main').classList.toggle('editing',open)
}
$('#adjust').onclick=()=>parameters($('#parameters').hidden)
narrow.onchange=()=>parameters(!narrow.matches)
function referenceNumber(){
  const presets=spec.presets||{}
  for(const n of spec.refs){
    if((presets[n]||spec.defaults).every((v,i)=>v===values[i]))return n
  }
  const variants=spec.refs.filter(n=>Object.hasOwn(presets,n))
  if(variants.length){
    const slots=spec.controls.map((c,i)=>c.choices?i:-1).filter(i=>i>=0)
    if(slots.length)return spec.refs.find(n=>slots.every(i=>(presets[n]||spec.defaults)[i]===values[i]))||source
  }
  return source
}
function syncUI(){
  const n=referenceNumber()
  $('#number').textContent=refName(item,n)
  const display=item.aliases[n]||item.title
  $('h1').textContent=display
  $('h1').classList.toggle('long',display.length>7)
  document.title=display+' · 机械图鉴'
  $('#resetParams').disabled=values.every((v,i)=>v===(spec.presets?.[source]||spec.defaults)[i])
}
function redraw(){
  scheduled=0
  const metric=view.open(spec,values,false,true)
  $('#metric').textContent=metric
  paramsByKey.set(item.key,values)
  const base=source?'b'+source:item.key
  const suffix=values.every((v,i)=>v===(spec.presets?.[source]||spec.defaults)[i])?'':'~'+values.join(',')
  history.replaceState(null,'','#'+base+suffix)
  syncUI()
  update()
}
function controls(){
  const area=$('#knobs')
  area.replaceChildren()
  spec.controls.forEach((c,i)=>{
    const row=document.createElement('label')
    const heading=document.createElement('span')
    heading.textContent=c.name
    const readout=document.createElement('b')
    const field=document.createElement(c.choices?'select':'input')
    row.append(heading,readout,field);area.append(row)
    field.setAttribute('aria-label',c.name)
    if(c.choices){
      c.choices.forEach((s,j)=>field.add(new Option(s,j)))
    }else{
      field.type='range'
      field.min=c.min;field.max=c.max;field.step=c.step
    }
    field.value=values[i]
    const refresh=()=>{
      if(c.choices)return
      readout.textContent=format(c,values[i])
      field.style.setProperty('--pct',((values[i]-c.min)*100/(c.max-c.min))+'%')
      field.setAttribute('aria-valuetext',readout.textContent)
    }
    refresh()
    field.oninput=()=>{
      values[i]=+field.value
      refresh()
      if(!scheduled)scheduled=requestAnimationFrame(redraw)
    }
  })
  syncUI()
}
$('#resetParams').onclick=()=>{
  if(!spec)return
  values=normalize(spec,spec.presets?.[source])
  controls();cancelAnimationFrame(scheduled);redraw()
}
async function choose(target){
  const id=++generation
  cancelAnimationFrame(scheduled);scheduled=0
  if(!thumb){
    notice.hidden=false
    notice.textContent='正在组装模型…'
    $('article').inert=true
  }
  try{
    const entry=await loadModel(target.item)
    if(id!==generation)return
    item=target.item;source=target.num;spec=entry
    const restored=target.params||spec.presets?.[source]||spec.defaults
    values=normalize(spec,restored)
    const metric=view.open(spec,values,thumb)
    turns=0;angle=spec.angle
    update()
    if(thumb)return
    $('#type').textContent=spec.type
    $('#description').textContent=spec.desc
    $('#metric').textContent=metric
    controls();star();play(playing)
    page.querySelector('[aria-current=true]')?.removeAttribute('aria-current')
    const card=page.children[item.index]
    card.setAttribute('aria-current','true')
    if(card.offsetLeft<page.scrollLeft-1||card.offsetLeft+card.offsetWidth>page.scrollLeft+page.clientWidth+1)page.scrollLeft=card.offsetLeft
    notice.hidden=true
  }catch(e){
    if(thumb)throw e
    console.error(e)
    notice.textContent='模型载入失败，请检查网络后刷新。'
  }finally{if(id===generation)$('article').inert=false}
}
const observe=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
    target.src=target.dataset.src
    observe.unobserve(target)
  }
},{rootMargin:'90px'})
function navigate(m,ref){
  dialog.close()
  const old=paramsByKey.get(m.key)
  const route=ref?'b'+ref:m.key+(old?'~'+old.join(','):'')
  if(location.hash==='#'+route)return
  location.hash=route
}
function library(el,items,ref=0){
  const frag=document.createDocumentFragment()
  el.querySelectorAll('img[data-src]').forEach(img=>observe.unobserve(img))
  for(const m of items){
    const b=document.createElement('button')
    if(m===item)b.setAttribute('aria-current','true')
    const n=ref||m.refs[0]
    const txt=ref?m.aliases[ref]||m.title:m.title
    const code=n?refId(n):'E'+m.legacy
    b.title=txt+' · '+(n?m.refs.map(refId).join(' / '):'拓展示例')
    b.innerHTML='<small>'+code+'</small><img decoding="async" alt=""><span>'+txt+'</span>'
    const img=b.querySelector('img')
    img.dataset.src=m.image;observe.observe(img)
    b.onclick=()=>navigate(m,ref)
    frag.append(b)
  }
  el.replaceChildren(frag)
}
function route(){choose(resolve(location.hash))}
if(thumb){
  window.drawThumbnail=async key=>{
    const item=catalog.find(m=>m.key===key)
    await choose({item,num:item.refs[0]})
    update()
    return canvas.toDataURL('image/webp',.906)
  }
}else{
  $('#total').textContent=catalog.length
  parameters(!narrow.matches)
  library(page,catalog)
  route();window.onhashchange=route
  requestAnimationFrame(frame)
}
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
let filter='',sortBy='default',query=''
$('#all').onclick=()=>{
  show('全部机构',$('#browser').innerHTML)
  const input=$('#search')
  $('.query i').innerHTML=icon('search')
  input.value=query
  $('#order').value=sortBy
  const cats=[...new Set(catalog.map(m=>m.cat))]
  function filterResults(){
    const numeric=query.trim().match(/^(?:图|#|b|fig\.?)?0*(\d+)$/i)
    const ref=numeric?+numeric[1]:0
    const list=catalog.filter(m=>(!filter||m.cat===filter)&&match(m,query)&&(sortBy!=='saved'||saved.has(m.key)))
    if(sortBy==='number')list.sort((a,b)=>(a.refs[0]||Infinity)-(b.refs[0]||Infinity))
    $('#result').textContent=list.length+' 个机构'+(!query&&!filter&&sortBy!=='saved'?' · 对应 '+sources.size+' 幅原图':'')
    library($('.gallery'),list,ref)
    $('.gridScroll').scrollTop=0
    $('#empty').hidden=list.length>0
    $('#empty').textContent=sortBy==='saved'&&!saved.size?'还没有收藏，点击模型上方的星标即可收藏。':'无匹配机构，试试其他图号或分类。'
    Array.from($('#filters').children).forEach((b,i)=>b.setAttribute('aria-pressed',(cats[i-1]||'')===filter))
  }
  for(const name of ['',...cats]){
    const btn=document.createElement('button')
    btn.textContent=name||'全部';btn.onclick=()=>{filter=name;filterResults()}
    $('#filters').append(btn)
  }
  input.oninput=()=>{
    query=input.value
    if(/\d/.test(query)){filter='';if(sortBy==='saved')$('#order').value=sortBy='default'}
    filterResults()
  }
  input.onkeydown=e=>{if(e.key==='Enter')$('.gallery button')?.click()}
  $('#order').onchange=e=>{sortBy=e.target.value;filterResults()}
  filterResults()
  if(!narrow.matches)input.focus()
}
$('#principle').onclick=()=>{
  const refs=spec.refs.map(n=>'<div class="citation"><button data-ref="'+n+'">'+refName(item,n)+' '+(item.aliases[n]||spec.title)+'</button><a href="'+original(n)+'" target="_blank" rel="noopener noreferrer">原图 ↗</a></div>').join('')
  show(spec.title,'<small>'+spec.cat+' · '+spec.type+'</small><h3>工作原理</h3><p>'+spec.detail+'</p>'+(spec.use?'<h3>常见应用</h3><p>'+spec.use+'</p>':'')+(refs?'<h3>原书图号</h3>'+refs:'<h3>拓展示例</h3><p>图鉴补充的运动示例，未占用原书图号。</p>'))
  document.querySelectorAll('[data-ref]').forEach(b=>b.onclick=()=>navigate(item,+b.dataset.ref))
}
$('#help').onclick=()=>show('操作指南','<h3>选择和调节</h3><p>在全部机构中按名称、分类或原图号查找。同一机构的视图和参数变体合并在一起。调节参数后可复制浏览器地址分享当前配置，重置可回到预设值。</p><h3>从不同角度观察</h3><p>拖动模型旋转，滚轮缩放，按住右键拖动可平移。触屏上单指旋转，双指捏合缩放或平移。</p><p>点击立方体切换视角，点击取景框恢复初始视角。标签按钮可开关零件名称。</p><h3>手动驱动</h3><p>拖动进度条可暂停并改变驱动相位。按空格播放或暂停，按 ← 或 → 每次调整 1°，按住 Shift 每次调整 10°。双箭头可反转播放方向。</p><p>机构为运动原理示意，部分支撑、紧固件与锁止结构已简化。</p>')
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
  if(dialog.open||e.target.closest('#parameters,select'))return
  if(e.key==='Escape')fullIcon(false)
  if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();play(!playing)}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();play(false)
    advanceBy(Math.round(angle)-angle+(e.shiftKey?10:1)*(e.key==='ArrowRight'?1:-1))
    update()
  }
})

new ResizeObserver(()=>{
  const bottom=$('#parameters').getBoundingClientRect().bottom-$('header').offsetHeight
  $('main').style.setProperty('--panel',Math.max(0,bottom-104)+'px')
  $('main').style.setProperty('--tool-y',(bottom+8)+'px')
}).observe($('#parameters'))

