import {
  model,
  range,
  bench,
  rodY,
  dark,
  T,
  TAU,
  hole,
  red,
  plate,
  iron,
  PI,
  group,
  capsule,
  steel,
  box,
  orange,
  rodX,
  deg,
  sin,
  cos,
  hypot,
  max,
  abs,
  tag,
} from '../lib/solid.js'
import { blue, ceramic, rig } from '../lib/assemblies/exhibit.js'
import { flow, bubbles, vapor } from '../lib/flow.js'

export default model({
  refs: [],
  project: 121,
  modern: true,
  cat: '阀门',
  facets: {
    motion: ['摆动 → 摆动', '直线 → 直线'],
    purpose: ['配气与控流', '运动合成'],
    scene: ['供水与灌溉', '日用器具'],
  },
  title: '单柄陶瓷混水阀',
  type: '摆动 → 摆动',
  desc: '转动手柄选择冷热配比，抬起手柄改变两侧通流面积。',
  detail:
    '剖开上盖后，可以看到两个彩色进水口和带混合孔的动瓷片。手柄上抬时，动片的开口滑向两孔，左右旋转改变遮盖的比例。流动标记表示通道是否连通。',
  english: {
    title: 'Ceramic mixer cartridge',
    summary: 'A slotted ceramic disc meters two inlet ports.',
    detail:
      'Lifting the handle moves an opening across the fixed ports. Turning it changes the overlap on each side. The tracers indicate connection, without predicting flow rate.',
  },
  keywords: '手柄转角 平移量',
  angle: 138,
  controls: [range('手柄转角', -47, 47, 1, 17, '°'), range('开阀行程', 0.26, 0.94, 0.02, 0.7)],
  build(g, [turn, slide]) {
    bench(g, -1.465, 5.885, 5.019)
    rodY(g, dark, 0, -1.254, 0, 1.884, 0.389)
    const fixed = new T.Shape()
    fixed.absarc(0, 0, 1.972, 0, TAU)
    const routes = []
    for (const s of [-1, 1]) {
      const x = s * 0.631
      hole(fixed, x, -0.451, 0.383)
      rodY(g, s < 0 ? blue : red, x, -0.972, 0.451, 0.351, 0.171)
      routes.push(
        flow(
          g,
          [
            [x, -0.844, 0.451],
            [x, -0.396, 0.451],
            [0.351 * s, -0.251, 0.489],
            [0, -0.179, 1.291],
          ],
          { m: s < 0 ? bubbles : vapor }
        )
      )
    }
    plate(g, iron, fixed, 0, -0.787, 0, 0.45, 0.008).rotation.x = -PI / 2
    const slider = group(g, 0, -0.38, 0)
    const face = new T.Shape()
    face.absarc(0, 0, 1.472, 0, TAU)
    face.holes.push(capsule(0.89, 0.456, -0.445, -0.029, true))
    plate(slider, ceramic, face, 0, 0, 0, 0.309, 0.012).rotation.x = -PI / 2
    const control = group(slider, 0, 0.739, -0.833)
    rodY(slider, steel, 0, 0.411, -0.833, 0.272, 0.505)
    box(control, orange, 0, 0.305, 0.914, 0.49, 0.231, 2.863, 0.108)
    rodX(control, dark, 0, 0.119, 0, 0.157, 0.645)
    return rig(
      (t, u) => {
        const a = turn * deg
        slider.rotation.y = a
        slider.position.x = sin(a) * 0.429
        slider.position.z = -0.978 + slide * u
        control.rotation.x = -0.514 * u
        routes.forEach((f, i) => {
          const x = (i ? 1 : -1) * 0.631 - slider.position.x,
            z = 0.451 - slider.position.z
          const X = x * cos(a) - z * sin(a),
            Z = x * sin(a) + z * cos(a)
          f(t, hypot(max(0, abs(X) - 0.445), Z - 0.029) < 0.811)
        })
      },
      tag('动瓷片', slider, 0.846, 0, 0.482),
      tag('混水手柄', control, 0.077, 0.336, 1.662),
      tag('冷水口', g, -0.631, -0.722, 0.451, -1)
    )
  },
})
