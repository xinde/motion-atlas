import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

function studio(renderer){
  // A wraparound softbox rig for brushed metal and polished edges.
  const w=512,h=256,p=new Float32Array(w*h*4)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h
    let light=.07+.155*v
    if(v<.333)light=.48
    if(v>.52&&v<.635&&u>.69&&u<.82)light=.45+12*(v-.52)
    if(v>.67)light=1.24
    if(v>.76 && v<.94)light=2.41
    for(const [center,width,gain,start,end] of [[.135,.084,3,.39,.84],[.488,.043,3,.27,.82],[.627,.061,2.8,.45,.68],[.84,.038,3.8,.29,.88],[.955,.013,6,.42,.8]]){
      if(Math.abs(u-center)<width && v>start && v<end)light=gain
    }
    p.set([light,light*.995,light*.99,1],4*(y*w+x))
  }
  const map=new T.DataTexture(p,w,h,T.RGBAFormat,T.FloatType)
  map.mapping=T.EquirectangularReflectionMapping;map.needsUpdate=true
  const pm=new T.PMREMGenerator(renderer),env=pm.fromEquirectangular(map)
  map.dispose();pm.dispose()
  return env.texture
}
const vec=(...args)=>new T.Vector3(...args)
const views={立体:[5.2,5.8,12],正面:[0,0,1],右侧:[1,0,0],背面:[0,0,-1],左侧:[-1,0,0],俯视:[0,1,.0001],仰视:[0,-1,.0001]}
export function viewer(canvas,labels){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:false})
  renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=.89
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,100)
  scene.environment=studio(renderer);scene.environmentIntensity=.724
  const sun=new T.DirectionalLight(0xfff9f3,1.944)
  sun.position.set(-3,9,5);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:25})
  sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.018;sun.shadow.bias=-.00018;sun.shadow.radius=7
  scene.add(sun)
  const rim=new T.DirectionalLight(0xe9f1ff,1.785)
  rim.position.set(3,4,-5)
  scene.add(rim)
  const ground=new T.Mesh(new T.PlaneGeometry(36,36),new T.ShadowMaterial({opacity:.121}))
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true
  scene.add(ground)
  const sheet=document.createElement('canvas')
  sheet.width=512;sheet.height=256
  const ctx=sheet.getContext('2d')
  ctx.filter='blur(17px)';ctx.fillRect(57,51,398,154)
  const contact=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(sheet),transparent:true,opacity:.415,depthWrite:false}))
  contact.rotation.x=-Math.PI/2;scene.add(contact)
  const orbit=new OrbitControls(camera,canvas)
  orbit.enableDamping=false;orbit.zoomSpeed=1.13
  orbit.minZoom=.5;orbit.maxZoom=4.5;orbit.screenSpacePanning=true
  let root,model,parts,items=[],W,H,thumb=false,dirty=true,visible=true
  let scale,cx,cy,fitPoints=[]
  const worldUp=vec(),offset=vec(),ray=new T.Raycaster(),ndc=new T.Vector2()
  // Fit a tilted base without changing the zoom or the user's pan.
  function refit(){
    worldUp.set(0,1,0).applyQuaternion(camera.quaternion)
    const mobile=W<=720,top=mobile?116:10,bottom=H-(mobile?73:H<500?76:90)
    let k=scale
    if(!thumb)for(const p of fitPoints){
      const y=worldUp.dot(p)
      if(y>.001)k=Math.min(k,(cy-top)/y)
      if(y<-.001)k=Math.min(k,(bottom-cy)/-y)
    }
    Object.assign(camera,{left:-cx/k,right:(W-cx)/k,top:cy/k,bottom:-(H-cy)/k})
    camera.updateProjectionMatrix()
  }
  function preset(name='立体'){
    orbit.target.set(0,-.29,0);camera.zoom=1
    camera.position.copy(vec(...views[name]).normalize().multiplyScalar(23).add(orbit.target))
    orbit.update();camera.updateProjectionMatrix();dirty=true
  }
  function resize(){
    if(!model)return
    W=thumb?420:canvas.clientWidth;H=thumb?244:canvas.clientHeight
    const mobile=W<=720,compact=W<=975
    renderer.setPixelRatio(thumb?1:Math.min(2,devicePixelRatio))
    renderer.setSize(W,H,false)
    const upper=mobile?118:20,lower=mobile?77:94
    scale=thumb?Math.min(W*.975/model.span,H/6.975):Math.min(
      W*(mobile?.89:compact?.62:.645)/model.span,
      Math.max(190,H-upper-lower)/(model.span>8.4?5.94:6.47))
    cx=thumb?W*.5:W*(mobile?.49:compact?.575:.566);cy=thumb?.5*H:(H+upper-lower)*.5-(mobile?0:Math.min(H*.033,24))
    refit();dirty=true
  }
  function open(spec,isThumb=false){
    if(root){
      scene.remove(root)
      root.traverse(o=>o.geometry?.dispose())
    }
    model=spec;thumb=isThumb
    root=new T.Group();scene.add(root)
    parts=model.build(root)
    const base=root.children[0],bottom=base.position.y-.421
    ground.position.y=bottom;contact.position.y=bottom+.001
    const size=new T.Box3().setFromObject(base).getSize(vec())
    fitPoints=[]
    for(const i of [-1,1])for(const j of [-1,1]){
      fitPoints.push(vec(i*size.x/2,bottom+.29,j*size.z/2))
      fitPoints.push(vec(i*size.x*.33,2.06,j*.41))
    }
    if(model.en==='Eccentric cam')fitPoints.push(vec(0,3.53,0))
    if(model.en==='V-twin mechanism')fitPoints.push(vec(-2.1,2.46,-.5))
    contact.scale.set(size.x*1.27,size.z*1.67,1)
    labels.replaceChildren()
    items=parts.labels.map(([name,object,x,y,z,dx,dy])=>{
      const tag=document.createElement('div')
      tag.className='tag';tag.innerHTML='<i></i><b></b>'
      tag.lastChild.textContent=name;labels.append(tag)
      return {tag,object,point:vec(x,y,z),dx,dy}
    })
    preset();resize()
  }
  orbit.addEventListener('change',()=>{dirty=true})
  function render(t,force=false){
    if(!parts || (!force&&!dirty))return
    refit()
    parts.move(t)
    renderer.render(scene,camera)
    if(!thumb&&visible){
      for(const {tag,object,point,dx,dy} of items){
        const anchor=object.localToWorld(point.clone()),pos=anchor.clone().project(camera)
        const x=(1+pos.x)*W/2,y=(1-pos.y)*H/2
        const len=W<721?48:Math.min(131,H*.204)
        const sy=dy<0&&y-len<(W<=720?104:13)?1:dy>0&&y+len>H-90?-1:dy
        const sx=dx<0&&x<len*.71+68?1:dx>0&&x>W-len*.71-68?-1:dx
        tag.style.transform='translate('+x+'px,'+y+'px) scale('+sx+','+sy+')'
        tag.firstChild.style.width=len+'px'
        tag.lastChild.style.transform='translate('+(len*.707+21)+'px,calc('+len*.707+'px - 50%)) scale('+sx+','+sy+')'
        let hidden=x<10||x>W-10||y<8||y>H-78
        // Suppress labels on the far side when another assembly covers them.
        if(!hidden && camera.position.z<orbit.target.z+10 && object!==root){
          ray.setFromCamera(ndc.set(pos.x,pos.y),camera)
          ray.far=offset.subVectors(anchor,ray.ray.origin).length()-.15
          for(const assembly of root.children){
            let ancestor=object
            while(ancestor && ancestor!==assembly)ancestor=ancestor.parent
            if(!ancestor && ray.intersectObject(assembly).length){hidden=true;break}
          }
        }
        tag.hidden=hidden
      }
    }
    dirty=false
  }
  new ResizeObserver(resize).observe(canvas)
  return {open,preset,render,zoom(f){camera.zoom=T.MathUtils.clamp(camera.zoom*f,orbit.minZoom,orbit.maxZoom);camera.updateProjectionMatrix();dirty=true},
    annotate(on){labels.hidden=!on;visible=on;dirty=true}}
}
