import {
  model,
  range,
  deg,
  tan,
  iron,
  orange,
  sign,
  abs,
  bright,
  sin,
  PI,
  group,
  cos,
  box,
  steel,
  teal,
  brass,
  glass,
  paint,
  tag,
} from '../lib/solid.js'
import { panel, drum, rig } from '../lib/assemblies/exhibit.js'
import { routing, cord } from '../lib/bands.js'

export default model({
  refs: [],
  project: 70,
  modern: true,
  cat: '索传动',
  facets: { motion: ['旋转 → 直线'], purpose: ['升降', '导向与支承'], scene: ['汽车'], also: ['滑轮'] },
  title: '汽车玻璃交叉钢索升降',
  type: '旋转 → 直线',
  desc: '闭合绳路带动两个滑座同步升降，维持整块玻璃姿态。',
  detail:
    '两条侧边索段同向运动，玻璃托座沿平行导轨同步升降。两段斜索在交叉点前后错层。卷筒按索的行程与绳槽半径之比转动，同一行程可比较所需转数。',
  english: {
    title: 'Cable window regulator',
    summary: 'Two parallel cable runs lift the glass at the same rate.',
    detail:
      'The diagonal returns cross at different depths. Both shoes follow parallel rails. Pulley rotation is the cable travel divided by the groove radius, so the same lift takes fewer turns with a larger drum.',
  },
  keywords: '导轨倾角 卷筒半径',
  angle: 96,
  controls: [range('导轨倾角', -12, 12, 1, 7, '°'), range('卷筒半径', 0.21, 0.41, 0.01, 0.31)],
  build(g, [slant, r]) {
    panel(g, 7.487, 5.582)
    const h = 1.748,
      w = 2.061,
      a = slant * deg,
      dx = h * tan(a)
    const route = [
      [-w + dx, h, r],
      [-w - dx, -h, r],
      [w + dx, h, -r],
      [w - dx, -h, -r],
    ]
    const hubs = route.map(([x, y], i) => drum(g, i ? iron : orange, x, y, 0.236, r, 0.429))
    const track = routing(route.map(([x, y, v]) => [x, y, sign(v) * (abs(v) + 0.058)]))
    const wire = cord(g, bright, 0.036, 224, 8, true)
    wire.setPath(v => {
      const d = v * track.L
      const p = track.parts.find(k => k.L + k.length >= d) || track.parts.at(-1)
      return [...track.point(d), 0.251 + (!p.arc && p.i === 1 ? 0.142 * sin(((d - p.L) * PI) / p.length) : 0)]
    })
    const carrier = group(g)
    for (const s of [-1, 1]) {
      const x = s * (w + (r + 0.058) / cos(a))
      box(g, steel, x, 0, 0.073, 0.159, 3.018, 0.109).rotation.z = -a
      box(carrier, teal, x, 0, 0.488, 0.661, 0.454, 0.368)
      box(carrier, brass, x, 0.189, 0.716, 0.522, 0.327, 0.123)
    }
    box(carrier, glass, 0, 0.704, 0.841, 5.668, 1.933, 0.116, 0.041)
    box(carrier, paint, 0, 1.683, 0.843, 5.816, 0.127, 0.187)
    return rig(
      (t, u) => {
        const y = (u - 0.5) * 2.133
        carrier.position.set(y * tan(a), y, 0)
        hubs.forEach((o, i) => (o.rotation.z = ((i < 2 ? -1 : 1) * y) / (cos(a) * r)))
      },
      tag('玻璃托座', carrier, -w, 0.16, 0.831, -1),
      tag('驱动卷筒', hubs[0], 0, 0, 0.313),
      tag('交叉钢索', wire, 0, 0, 0.373, 1, 1)
    )
  },
})
