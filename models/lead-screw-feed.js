import {
  T,
  PI,
  TAU,
  sin,
  group,
  model,
  pick,
  range,
  round,
  bench,
  pulley,
  box,
  ring,
  disc,
  tag,
  orange,
  iron,
  dark,
  steel,
  paint,
} from '../lib/solid.js'
import { screw, nut, pitch } from '../lib/helix.js'
import { lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'

export default model({
  refs: [103, 285],
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['进给', '导向与支承'], scene: ['机床', '金属加工'] },
  title: '丝杠进给',
  type: '手轮旋转 → 直线进给',
  desc: '丝杠只能转动，螺母被导轨限制旋转，于是沿着丝杠前后移动。',
  detail:
    '图 103 把螺母固定在滑台上，图 285 借助空心套筒把进给传给车床尾座的顶尖。调节螺距，观察相同转数下滑台与顶尖的位置。',
  english: {
    title: 'Lead screw feed',
    summary:
      'The lead screw rotates in place. The guides keep the nut from turning, forcing it to travel along the screw.',
    detail:
      'Fig. 103 attaches the nut to a slide. Fig. 285 uses a hollow sleeve to feed a lathe tailstock center. Change the pitch and compare the positions of the slide and center after the same number of turns.',
    aliases: { 103: 'Lead screw slide', 285: 'Lathe tailstock center' },
    keywords: 'leadscrew|power screw|screw pair',
  },
  controls: [pitch, pick('输出件', ['滑台', '尾座顶尖']), range('单程圈数', 1, 4, 1, 3, ' 圈')],
  aliases: { 103: '丝杠滑台', 285: '车床尾座顶尖' },
  presets: { 285: [0.32, 1, 2] },
  keywords: '丝杆 螺杆 螺旋副',
  build(g, [p, k, n]) {
    const h = -1.641
    bench(g, h, 8.633, 2.969)
    const axis = lateral(g),
      rotor = screw(axis, steel, 0, 0, 0, 0.164, 0.289, p, 5.391)
    const carriage = nut(axis, orange, 0, 0, 0, 0.164, 0.289, p, 0.796, { sides: k ? 36 : 4, outer: 0.694 })
    if (!k) carriage.rotation.z = PI / 4
    disc(rotor, iron, 0, 0, 3.054, 0.107, 0.824)
    pulley(rotor, 0, 0, 3.528, 1.158, dark, 0.221, 6, 0.176)
    disc(rotor, iron, 0, 0, 3.501, 0.241, 0.283)
    disc(rotor, orange, 0.897, 0, 3.943, 0.123, 0.638)
    bearing(g, 2.984, 0, h)
    if (k) {
      ring(carriage, steel, 0, 0, -2.218, 0.436, 0.323, 3.868, 0.013)
      const cone = new T.ConeGeometry(0.431, 0.736, 48)
      cone.rotateX(-PI / 2)
      const point = new T.Mesh(cone, iron)
      point.position.z = -4.486
      point.castShadow = true
      carriage.add(point)
      ring(axis, dark, 0, 0, -2.344, 0.711, 0.45, 0.746)
      box(g, paint, -2.344, -1.103, 0, 0.612, 1.061, 0.796)
      box(g, dark, 0, -0.81, 0, 3.684, 0.192, 0.574)
      box(g, iron, 1.527, -1.19, 0, 0.498, 0.889, 0.534)
    } else {
      disc(rotor, iron, 0, 0, -2.878, 0.105, 0.476)
      bearing(g, -2.99, 0, h)
      const slide = group(carriage)
      slide.rotation.z = -PI / 4
      box(slide, orange, 0, -0.727, 0, 1.698, 0.472, 1.383)
      box(g, iron, 0, -1.089, 0, 5.442, 0.245, 1.871)
      box(g, dark, 0, -1.351, 0, 5.348, 0.56, 1.465)
      for (const s of [-1, 1]) box(g, steel, 0, -0.867, s * 0.929, 5.416, 0.208, 0.138)
    }
    return {
      move(t) {
        const a = n * PI * sin(t) + (k ? 0 : PI / 4)
        rotor.rotation.z = a
        carriage.position.z = ((carriage.rotation.z - a) * p) / TAU
      },
      labels: [tag('手轮', rotor, 0, 0, 3.688), tag(k ? '套筒' : '滑台', carriage, 0, 0.631, 0, -1)],
      metric: '进给行程 ' + round(n * p, 3),
    }
  },
})
