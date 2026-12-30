import {
  model,
  range,
  deg,
  iron,
  disc,
  brass,
  orange,
  box,
  teal,
  steel,
  cos,
  sin,
  xy,
  rotate,
  sqrt,
  TAU,
  between,
  angle,
  PI,
  face,
  place,
  tag,
} from '../lib/solid.js'
import { panel, drum, blade, rubber, rig } from '../lib/assemblies/exhibit.js'
import { visual, vapor } from '../lib/flow.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [],
  project: 133,
  modern: true,
  cat: '连杆',
  facets: { motion: ['旋转 → 直线', '曲线轨迹'], purpose: ['轨迹绘制', '导向与支承'], scene: ['运动器材'] },
  title: '椭圆机脚踏连杆',
  type: '旋转 → 直线',
  desc: '踏板前端走滑轨，后端随曲柄转动，比较脚掌轨迹和俯仰。',
  detail:
    '后端沿曲柄圆周运动，前端在斜轨上滑动。由固定踏板臂长度求轨道交点。黄色轨迹取自脚掌位置，调坡度后可比较它的长短轴和踏板俯仰。',
  english: {
    title: 'Elliptical trainer',
    summary: 'A crank and a sliding endpoint give a pedal its oval path.',
    detail:
      'Intersect the inclined rail with the circle allowed by the fixed pedal arm. The trace follows a point under the foot. Compare the path and pitch at different slopes.',
  },
  keywords: '曲柄长 导轨坡度',
  angle: 37,
  controls: [range('曲柄半径', 0.47, 1.07, 0.02, 0.85), range('导轨坡度', -9, 13, 1, 4, '°')],
  build(g, [radius, grade]) {
    panel(g, 9.481, 4.241)
    const center = [-2.297, -0.044],
      start = [0.055, -0.487],
      a = grade * deg,
      L = 4.354
    const crank = drum(g, iron, ...center, 0.176, radius + 0.311, 0.309)
    disc(crank, brass, radius, 0, 0.311, 0.161, 0.221)
    const pedal = blade(g, orange, 0, 0, 0.706, L, 0.203, 0.167, false)
    box(pedal, teal, L * 0.593, 0.197, 0, 1.516, 0.193, 0.373)
    box(pedal, rubber, L * 0.593, 0.312, 0, 1.646, 0.087, 0.451)
    box(g, steel, start[0] + 1.906 * cos(a), start[1] + 1.906 * sin(a), 0.171, 4.171, 0.393, 0.301).rotation.z =
      a
    const slider = box(g, brass, 0, 0, 0.477, 0.619, 0.558, 0.241)
    const trace = visual(cord(g, vapor, 0.034, 128, 7, true))
    function pose(t) {
      const p = xy(...center, radius, t),
        [x, y] = rotate([p[0] - start[0], p[1] - start[1]], -a)
      const q = xy(...start, x + sqrt(L * L - y * y), a)
      return { p, q }
    }
    trace.setPath(v => {
      const { p, q } = pose(v * TAU)
      const h = xy(...between(p, q, 0.593), 0.318, angle(p, q) + PI / 2)
      return [...h, 0.991]
    })
    return rig(
      t => {
        const { p, q } = pose(t)
        crank.rotation.z = t
        face(pedal, p, q)
        place(slider, q, a)
      },
      tag('脚踏板', pedal, 2.586, 0.331, 0.255),
      tag('前滑块', slider, 0, 0.043, 0.14, 1, 1),
      tag('后曲柄', crank, radius, 0, 0.548, -1)
    )
  },
})
