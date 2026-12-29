import {
  sqrt,
  xy,
  face,
  place,
  crossing,
  group,
  model,
  pick,
  range,
  bench,
  post,
  bore,
  pin,
  slotted,
  box,
  tag,
  orange,
  steel,
  paint,
  iron,
  brass,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [168, 169],
  cat: '连杆',
  facets: {
    motion: ['旋转 → 直线', '曲线轨迹'],
    purpose: ['行程调节', '往复驱动'],
    scene: ['发动机', '教学演示'],
  },
  title: '复合曲柄机构',
  type: '短曲柄回转 → 变力臂传动',
  desc: '中央定长曲柄驱动一根长杆，右端在直线上滑动，左端绕着主轴走近似椭圆的轨迹。',
  detail:
    '图 168 将长杆左端的销嵌入主曲柄槽。图 169 改用短连杆连接主曲柄，形成不同的传动角。沿主轴方向观察两种约束的区别。',
  english: {
    title: 'Compound crank',
    summary:
      'A central crank drives a long bar. Its right end slides in a line and its left end traces a near ellipse.',
    detail:
      'In Fig. 168 the pin at the left end of the bar slides in the main crank’s slot. Fig. 169 uses a short link instead, changing the transmission angle. Look along the main shaft to compare the two constraints.',
    aliases: { 168: 'Compound slotted crank', 169: 'Compound rod crank' },
  },
  controls: [pick('左端连接', ['滑槽', '连杆']), range('短曲柄半径', 0.513, 0.834, 0.003, 0.678)],
  aliases: { 168: '复合滑槽曲柄', 169: '复合连杆曲柄' },
  presets: { 169: [1, 0.678] },
  build(g, [k, r]) {
    const h = -2.31,
      d = 2.509,
      L = d * 2
    bench(g, h, 8.963, 3.628)
    post(g, 0, 0, h, -1.162, 0.357)
    post(g, -d, 0, h, -1.147, 0.317)
    const short = connecting(g, orange, r, 0)
    pin(short, r, 0, -0.117, 0.87)
    const beam = connecting(g, steel, L, 0.676, 0.179, {
      holes: [
        [0, 0, bore],
        [d, 0, bore],
        [L, 0, bore],
      ],
      flat: true,
    })
    pin(beam, 0, 0, -0.85, 0.106)
    pin(beam, L, 0, -0.786, 0.106)
    const main = k ? connecting(g, iron, 1.082, 0) : slotted(g, iron, 1.953, 0, 0.21, 0.172, 0.38, 1.867, 0.122)
    const end = k ? connecting(g, brass, 1.016, 0.348) : null
    if (k) pin(main, 1.082, 0, -0.1, 0.458)
    const carriage = group(g)
    box(carriage, orange, 0, 0, -0.386, 0.563, 0.393, 0.54)
    box(g, iron, d, -0.305, -0.386, 2.967, 0.196, 0.73)
    for (const i of [-1, 1]) box(g, paint, d + i * 1.23, -1.344, -0.386, 0.346, 1.933, 0.533)
    return {
      move(t) {
        const q = xy(0, 0, r, t),
          dx = sqrt(d * d - q[1] ** 2)
        const p = [q[0] - dx, 2 * q[1]],
          s = [q[0] + dx, 0],
          P = [-d, 0]
        short.rotation.z = t
        face(beam, p, s)
        place(carriage, s)
        const v = k ? crossing(P, p, 1.082, 1.016) : p
        face(main, P, v)
        if (end) face(end, v, p)
      },
      labels: [tag('主曲柄', main, 0.746, 0, 0.115, -1), tag('短曲柄', short, r, 0, 0.946)],
    }
  },
})
