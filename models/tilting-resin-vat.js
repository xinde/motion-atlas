import {
  model,
  range,
  bench,
  group,
  disc,
  steel,
  box,
  teal,
  paint,
  orange,
  rodY,
  iron,
  dark,
  strut,
  glass,
  brass,
  deg,
  cos,
  sin,
  smooth,
  phase,
  mix,
  max,
  atan2,
  tag,
} from '../lib/solid.js'
import { pillar, washerY, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 112,
  modern: true,
  cat: '弹性结构',
  facets: { motion: ['摆动 → 摆动', '柔性变形'], purpose: ['升降', '分离与分拣'], scene: ['增材制造'] },
  title: '树脂打印剥离台',
  type: '摆动 → 摆动',
  desc: '一侧先抬起，使剥离前沿逐渐扫过整层截面。',
  detail:
    '料槽绕左侧轴下倾，同时成形台上升。透明离型膜在接触边附近弯曲，橙色分界线从右向左移动。分离完成后膜回到槽底，按指定前沿显示剥离过程。',
  english: {
    title: 'Tilting resin vat',
    summary: 'Tilting the vat releases a printed layer progressively.',
    detail:
      'The vat pivots downward as the build plate rises. The flexible film follows the moving peel front, highlighted in orange. The prescribed front travels from right to left.',
  },
  keywords: '倾角 提升量',
  angle: 79,
  controls: [range('槽底倾角', 6, 19, 1, 13, '°'), range('台面升程', 0.41, 1.15, 0.02, 0.81)],
  build(g, [tilt, lift]) {
    bench(g, -2.632, 7.412, 4.811)
    const x = -2.589
    for (const z of [-1.864, 1.864]) pillar(g, x, -2.632, -0.26, z, 0.392, 0.349)
    const tray = group(g, x, -0.319, 0)
    disc(tray, steel, 0, 0, 0, 0.139, 3.318)
    for (const s of [-1, 1]) {
      box(tray, teal, 2.486, 0, 1.526 * s, 5.512, 0.497, 0.263)
      box(tray, steel, 2.48 + s * 2.623, 0, 0, 0.273, 0.528, 2.836)
    }
    const plate = group(g)
    box(plate, paint, 0, 0.217, 0, 3.918, 0.314, 2.255)
    box(plate, orange, 0, 0, 0, 3.772, 0.128, 2.161)
    rodY(plate, iron, 0, 0.775, 0, 0.272, 0.844)
    pillar(g, 0, -2.632, 2.652, -2.172, 0.592, 0.333)
    box(g, iron, 0, 2.717, -1.188, 0.515, 0.184, 2.011)
    washerY(g, dark, 0, 2.137, 0, 0.411, 0.303, 1.012)
    const stem = strut(g, steel, [0, 0.659, 0], [0, 2.552, 0], 0.173)
    const film = gridSurface(g, glass, 84, 1)
    const edge = disc(g, brass, 0, 0, 0, 0.013, 2.668)
    return rig(
      (t, u) => {
        const rise = (plate.position.y = lift * u)
        const a = (tray.rotation.z = -tilt * deg * u)
        stem.join([0, rise + 1.217, 0], [0, 2.597, 0])
        const X = 1.862 - 3.902 * u
        function point(v, z) {
          const dx = 0.153 + 4.756 * v,
            x0 = x + dx * cos(a),
            y = -0.081 + dx * sin(a)
          const f = smooth(phase(x0, X - 0.548, X + 0.354))
          return [x0, mix(rise - 0.087, y, max(f, smooth(phase(u, 0.813, 1)))), z]
        }
        film.reshape((v, w) => point(v, (w - 0.5) * 2.732))
        const v = (X - x - 0.153) / 4.756
        const [U, V] = point(v, 0),
          [X1, Y1] = point(v - 0.0001, 0)
        const angle = atan2(V - Y1, U - X1)
        edge.position.set(U + 0.039 * sin(angle), V - 0.039 * cos(angle), 0)
      },
      tag('剥离前沿', edge, 0, 0, 1.344),
      tag('成形台', plate, 0.769, 0.213, 1.117),
      tag('倾斜料槽', tray, 0.463, 0, 1.709, -1, 1)
    )
  },
})
