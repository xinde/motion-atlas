import {
  model,
  range,
  deg,
  group,
  xy,
  PI,
  polygon,
  iron,
  cos,
  TAU,
  box,
  bright,
  orange,
  sin,
  teal,
  sector,
  dark,
  ball,
  mod,
  dist,
  sqrt,
  tag,
} from '../lib/solid.js'
import { panel, stud, rig } from '../lib/assemblies/exhibit.js'
import { ray, cyan, laser } from '../lib/assemblies/optics.js'
import { visual } from '../lib/flow.js'

export default model({
  refs: [],
  project: 39,
  modern: true,
  cat: '光学',
  facets: {
    motion: ['旋转 → 旋转', '曲线轨迹'],
    purpose: ['轨迹绘制', '计数与测量'],
    scene: ['自动化', '摄影与影像'],
  },
  title: '扫描式激光雷达',
  type: '旋转 → 旋转',
  desc: '多面镜把匀速转动分成一系列往复扫描线。',
  detail:
    '镜面连续转动，命中点切换到相邻面时，反射方向从扫描终点跳回起点。每一段都由入射线与当前多边形边求交，再按该面的法线作反射。接收弧只表示方向。',
  english: {
    title: 'Rotating polygon scanner',
    summary: 'A rotating polygon sweeps a reflected ray across the field.',
    detail:
      'Each segment uses the intersection of the incident ray and the active facet. Its normal sets the reflected direction. The ray returns to the start of the scan when the next face takes over.',
  },
  keywords: '镜面数 入射角',
  angle: 69,
  controls: [range('镜面数', 4, 9, 1, 6), range('入射角', -23, 23, 1, 13, '°')],
  build(g, [sides, angleIn]) {
    panel(g, 7.924, 5.745)
    const y = -0.614,
      inc = angleIn * deg
    const wheel = group(g, 0, y, 0.179)
    const points = Array.from({ length: sides }, (_, i) => xy(0, 0, 1.075, ((i * 2 + 1) * PI) / sides))
    polygon(wheel, iron, points, 0, 0.291)
    const ap = 1.075 * cos(PI / sides)
    for (let i = 0; i < sides; i++) {
      const a = (i * TAU) / sides
      box(
        wheel,
        i ? bright : orange,
        ...xy(0, 0, ap, a),
        0.165,
        0.12,
        2.051 * sin(PI / sides),
        0.063,
        0.012
      ).rotation.z = a
    }
    stud(wheel, 0, 0, 0.151, 0.239)
    const alpha = PI / 2 + inc
    const emitter = box(g, teal, ...xy(0, y, 2.663, alpha), 0.182, 0.566, 0.367, 0.309)
    emitter.rotation.z = alpha
    const screen = sector(g, dark, 0, y, 0.128, 3.265, 3.095, -0.489, PI + 0.489, 0.218)
    const incoming = ray(g, cyan),
      out = ray(g),
      spot = visual(ball(g, laser, 0, 0, 0.291, 0.073))
    return rig(
      t => {
        wheel.rotation.z = t
        const d = mod(t - alpha + PI / sides, TAU / sides) - PI / sides
        const p = xy(0, y, ap / cos(d), alpha),
          v = alpha + 2 * d
        const l = dist(p, [0, y]),
          r = sqrt(3.152 ** 2 - (l * sin(2 * d)) ** 2) - l * cos(2 * d)
        const q = xy(...p, r, v)
        incoming.join([...xy(0, y, 2.663, alpha), 0.409], [...p, 0.409])
        out.join([...p, 0.409], [...q, 0.409])
        spot.position.set(...q, 0.389)
      },
      tag('多面反射镜', wheel, 0.21, 0.191, 0.209),
      tag('入射端', emitter, 0, 0, 0.174, -1),
      tag('接收弧', screen, 2.553, 1.729, 0.177)
    )
  },
})
