import * as T from 'three'
import { annotations } from './ui/annotations.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

function studio(renderer) {
  // A wraparound softbox rig for brushed metal and polished edges.
  const w = 512,
    h = 256,
    p = new Float32Array(w * h * 4)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w,
        v = y / h
      let light = 0.07 + 0.155 * v
      if (v < 0.333) light = 0.48
      if (v > 0.52 && v < 0.635 && u > 0.69 && u < 0.82) light = 0.45 + 12 * (v - 0.52)
      if (v > 0.67) light = 1.24
      if (v > 0.76 && v < 0.94) light = 2.41
      for (const [center, width, gain, start, end] of [
        [0.135, 0.084, 3, 0.39, 0.84],
        [0.488, 0.043, 3, 0.27, 0.82],
        [0.627, 0.061, 2.8, 0.45, 0.68],
        [0.84, 0.038, 3.8, 0.29, 0.88],
        [0.955, 0.013, 6, 0.42, 0.8],
      ]) {
        if (Math.abs(u - center) < width && v > start && v < end) light = gain
      }
      p.set([light, light * 0.995, light * 0.99, 1], 4 * (y * w + x))
    }
  const map = new T.DataTexture(p, w, h, T.RGBAFormat, T.FloatType)
  map.mapping = T.EquirectangularReflectionMapping
  map.needsUpdate = true
  const pm = new T.PMREMGenerator(renderer),
    env = pm.fromEquirectangular(map)
  map.dispose()
  pm.dispose()
  return env.texture
}
const vec = (...args) => new T.Vector3(...args)
const views = {
  立体: [5.2, 5.8, 12],
  正面: [0, 0, 1],
  右侧: [1, 0, 0],
  背面: [0, 0, -1],
  左侧: [-1, 0, 0],
  俯视: [0, 1, 0.0001],
  仰视: [0, -1, 0.0001],
}
// The renderer receives text formatters so it stays independent of the catalog.
export function viewer(canvas, labels, { part, readout, onGauge, invalidate = () => {} }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false })
  renderer.toneMapping = T.NeutralToneMapping
  renderer.toneMappingExposure = 0.89
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 100)
  scene.environment = studio(renderer)
  scene.environmentIntensity = 0.724
  const sun = new T.DirectionalLight(0xfff9f3, 1.944)
  sun.position.set(-3, 9, 5)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.1, far: 25 })
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.normalBias = 0.018
  sun.shadow.bias = -0.00018
  sun.shadow.radius = 7
  scene.add(sun)
  const rim = new T.DirectionalLight(0xe9f1ff, 1.785)
  rim.position.set(3, 4, -5)
  scene.add(rim)
  const ground = new T.Mesh(new T.PlaneGeometry(36, 36), new T.ShadowMaterial({ opacity: 0.121 }))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)
  const sheet = document.createElement('canvas')
  sheet.width = 512
  sheet.height = 256
  const ctx = sheet.getContext('2d')
  ctx.filter = 'blur(17px)'
  ctx.fillRect(57, 51, 398, 154)
  const contact = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(sheet),
      transparent: true,
      opacity: 0.415,
      depthWrite: false,
    })
  )
  contact.rotation.x = -Math.PI / 2
  scene.add(contact)
  const overlay = annotations(canvas)
  const orbit = new OrbitControls(camera, canvas)
  orbit.enableDamping = false
  orbit.zoomSpeed = 1.13
  orbit.minZoom = 0.5
  orbit.maxZoom = 4.5
  orbit.screenSpacePanning = true
  let root,
    model,
    parts,
    items = [],
    W,
    H,
    thumb = false,
    dirty = true,
    visible = true
  let fitPoints = [],
    center = vec(),
    rect,
    changing = true
  const invalidateView = () => {
    dirty = changing = true
    invalidate()
  }
  const xAxis = vec(),
    yAxis = vec(),
    offset = vec(),
    ray = new T.Raycaster(),
    ndc = new T.Vector2()
  // Sample the entire stroke once when a model is built. Frame its extremal
  // points, not a rotating bounding box whose size would pulse every frame.
  function measure() {
    const dirs = []
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) if (i || j || k) dirs.push(vec(i, j, k))
    dirs.push(
      vec(0.918, 0, -0.398),
      vec(-0.918, 0, 0.398),
      vec(-0.164, 0.914, -0.378),
      vec(0.164, -0.914, 0.378)
    )
    const scores = dirs.map(() => -Infinity),
      p = vec(),
      points = dirs.map(() => vec())
    const list = []
    root.traverse(o => {
      if (o.geometry?.attributes?.position) list.push(o)
    })
    for (let i = 0; i < 12; i++) {
      parts.move((i * Math.PI) / 6)
      root.updateMatrixWorld(true)
      for (const o of list) {
        const a = o.geometry.attributes.position
        if (!o.visible || !a.count) continue
        for (let j = 0; j < a.count; j += Math.max(1, Math.floor(a.count / 61))) {
          p.fromBufferAttribute(a, j).applyMatrix4(o.matrixWorld)
          for (let k = 0; k < dirs.length; k++) {
            const s = dirs[k].dot(p)
            if (s > scores[k]) {
              scores[k] = s
              points[k].copy(p)
            }
          }
        }
      }
    }
    const bounds = new T.Box3().setFromPoints(points)
    bounds.getCenter(center)
    fitPoints = points.map(p => p.sub(center))
    return bounds
  }
  function refit() {
    if (!rect) return
    xAxis.set(1, 0, 0).applyQuaternion(camera.quaternion)
    yAxis.set(0, 1, 0).applyQuaternion(camera.quaternion)
    let l = Infinity,
      r = -Infinity,
      t = -Infinity,
      b = Infinity
    for (const p of fitPoints) {
      const x = xAxis.dot(p),
        y = yAxis.dot(p)
      l = Math.min(l, x)
      r = Math.max(r, x)
      b = Math.min(b, y)
      t = Math.max(t, y)
    }
    const k = Math.min(rect.w / (r - l + 0.05), rect.h / (t - b + 0.05))
    const cx = W / 2 + (rect.x - W / 2) / camera.zoom - ((l + r) * k) / 2
    const cy = H / 2 + (rect.y - H / 2) / camera.zoom + ((t + b) * k) / 2
    Object.assign(camera, { left: -cx / k, right: (W - cx) / k, top: cy / k, bottom: -(H - cy) / k })
    camera.updateProjectionMatrix()
    changing = false
  }
  function preset(name = '立体') {
    orbit.target.copy(center)
    camera.zoom = 1
    camera.position.copy(
      vec(...(name === '立体' && model.viewDirection ? model.viewDirection : views[name]))
        .normalize()
        .multiplyScalar(25)
        .add(center)
    )
    orbit.update()
    invalidateView()
  }
  function resize() {
    if (!model) return
    W = thumb ? 360 : canvas.clientWidth
    H = thumb ? 208 : canvas.clientHeight
    if (!W || !H) return
    const landscape = W >= 540 && innerHeight <= 540
    const mobile = W <= 720 && !landscape
    const ratio = thumb ? 1 : Math.min(2, devicePixelRatio)
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio)
    if (canvas.width !== Math.floor(W * ratio) || canvas.height !== Math.floor(H * ratio))
      renderer.setSize(W, H, false)
    if (thumb) rect = { w: W * 0.934, h: H * 0.893, x: W * 0.495, y: H * 0.485 }
    else {
      overlay.layout(items, W, H)
      const lower = landscape ? 57 : mobile ? 74 : H < 500 ? 82 : 103
      const upper = landscape ? 9 : mobile ? 113 : Math.min(45, H * 0.062)
      const left = landscape ? 195 : mobile ? 8 : Math.max(240, Math.min(W * 0.258, 430))
      const right = landscape ? 55 : mobile ? 8 : Math.max(78, Math.min(W * 0.095, 154))
      rect = {
        w: (W - left - right) * 0.949,
        h: Math.max(72, H - lower - upper) * 0.961,
        x: (W + left - right) / 2,
        y: (H + upper - lower) / 2,
      }
    }
    invalidateView()
  }
  function metric() {
    const gauge = parts?.gauge
    if (!gauge) return readout(parts?.metric || '')
    const { label, value, unit } = gauge
    const n = value()
    const digits = unit === '°' || unit === '%' ? 1 : 2
    return part(label) + '  ' + Number(n.toFixed(digits)).toFixed(digits) + unit
  }
  function open(spec, params, isThumb = false, keepView = false, source) {
    const next = new T.Group()
    const assembly = spec.build(next, params)
    const lastCenter = center.clone()
    if (root) {
      scene.remove(root)
      root.traverse(o => {
        o.geometry?.dispose()
        if (o.material?.userData.owned) o.material.dispose()
      })
    }
    model = spec
    thumb = isThumb
    root = next
    scene.add(root)
    parts = assembly
    const bounds = measure(),
      bottom = root.userData.floor ?? bounds.min.y
    ground.position.y = bottom
    contact.position.y = bottom + 0.001
    const base = root.children[0],
      box = new T.Box3().setFromObject(base)
    const size = box.getSize(vec())
    contact.position.x = box.getCenter(vec()).x
    contact.position.z = box.getCenter(vec()).z
    contact.scale.set(size.x * 1.27, size.z * 1.67, 1)
    labels.replaceChildren()
    items = thumb
      ? []
      : parts.labels.map(([name, object, x, y, z, dx, dy]) => {
          const tag = document.createElement('div')
          tag.className = 'tag'
          tag.innerHTML = '<i></i><b></b>'
          tag.lastChild.textContent = part(name)
          labels.append(tag)
          return { tag, name, object, point: vec(x, y, z), dx, dy }
        })
    if (!keepView) preset(thumb ? '立体' : spec.views?.[source])
    else {
      const delta = center.clone().sub(lastCenter)
      orbit.target.add(delta)
      camera.position.add(delta)
      orbit.update()
    }
    resize()
    return metric()
  }
  orbit.addEventListener('change', invalidateView)
  function render(t, force = false) {
    if (!parts || (!force && !dirty)) return
    if (changing) refit()
    const underside = camera.position.y < orbit.target.y - 4
    if (root.children[0]?.userData.plinth) root.children[0].visible = !underside
    ground.visible = contact.visible = !underside
    parts.move(t)
    if (!thumb && parts.gauge) onGauge?.(metric())
    renderer.render(scene, camera)
    if (!thumb && visible) {
      overlay.clear()
      for (const item of items) {
        const { tag, object, point } = item
        const anchor = object.localToWorld(point.clone()),
          pos = anchor.clone().project(camera)
        const x = ((1 + pos.x) * W) / 2,
          y = ((1 - pos.y) * H) / 2
        let hidden = x < 8 || x > W - 8 || y < 7 || y > H - 7
        // Suppress labels on the far side when another assembly covers them.
        if (!hidden && camera.position.z < orbit.target.z + 10 && object !== root) {
          ray.setFromCamera(ndc.set(pos.x, pos.y), camera)
          ray.far = offset.subVectors(anchor, ray.ray.origin).length() - 0.15
          for (const assembly of root.children) {
            let ancestor = object
            while (ancestor && ancestor !== assembly) ancestor = ancestor.parent
            if (!ancestor && assembly.visible && ray.intersectObject(assembly).length) {
              hidden = true
              break
            }
          }
        }
        tag.hidden = hidden || !overlay.place(item, x, y)
      }
    }
    dirty = false
  }
  const observe = new ResizeObserver(resize)
  // The parameter panel adjusts canvas height during layout. Observe its
  // inputs instead so a resize never schedules a second canvas notification.
  const stage = canvas.parentElement
  observe.observe(stage)
  for (const el of stage.querySelectorAll('article,#parameters,.tools,.player')) observe.observe(el)
  canvas.addEventListener('dblclick', e => {
    if (!root || thumb) return
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      ndc.set(((e.clientX - rect.left) * 2) / W - 1, 1 - ((e.clientY - rect.top) * 2) / H),
      camera
    )
    ray.far = Infinity
    const hit = ray
      .intersectObjects(root.children.filter(o => o.visible && !o.userData.plinth))
      .find(({ object }) => !object.userData.visual && !object.material.transparent)
    if (!hit) return
    const offset = hit.point.clone().sub(orbit.target)
    orbit.target.copy(hit.point)
    camera.position.add(offset)
    camera.zoom = Math.min(orbit.maxZoom, camera.zoom * 1.85)
    orbit.update()
    invalidateView()
  })
  function cameraState() {
    const offset = orbit.target.clone().sub(center)
    return [orbit.getAzimuthalAngle(), orbit.getPolarAngle(), camera.zoom, ...offset.toArray()].map(
      v => +v.toFixed(5)
    )
  }
  function restore([a, p, z, x, y, d]) {
    const clamp = T.MathUtils.clamp
    orbit.target.copy(center).add(vec(x, y, d).clampLength(0, 12))
    camera.position.setFromSphericalCoords(25, clamp(p, 1e-5, Math.PI - 1e-5), a).add(orbit.target)
    camera.zoom = clamp(z, orbit.minZoom, orbit.maxZoom)
    orbit.update()
    invalidateView()
  }
  return {
    open,
    preset,
    render,
    cameraState,
    restore,
    translate() {
      for (const { tag, name } of items) tag.lastChild.textContent = part(name)
      resize()
      return metric()
    },
    zoom(f) {
      camera.zoom = T.MathUtils.clamp(camera.zoom * f, orbit.minZoom, orbit.maxZoom)
      invalidateView()
    },
    annotate(on) {
      labels.hidden = !on
      visible = on
      dirty = true
      invalidate()
    },
  }
}
