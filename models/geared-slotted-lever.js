import {
  PI,
  cos,
  sin,
  atan2,
  asin,
  xy,
  group,
  slotted,
  pin,
  bench,
  post,
  box,
  iron,
  brass,
  steel,
  dark,
  model,
  range,
  pick,
  round,
  tag,
} from '../lib/solid.js'
import { crankDisk } from '../lib/linkage.js'
import { cord, routing } from '../lib/bands.js'
import { gear, rack } from '../lib/gears.js'
import { load, sheave } from '../lib/hoist.js'

export default model({
  refs: [131, 282],
  cat: '连杆',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 摆动', '摆动 → 直线'],
    purpose: ['往复驱动', '进给'],
    scene: ['机床'],
    also: ['齿轮'],
  },
  title: '扇齿导杆机构',
  type: '曲柄旋转 → 齿条往复',
  desc: '曲柄销在摆杆槽内滑动。摆杆下端的扇形齿轮沿齿条滚动，把摆动转成水平往复。',
  detail:
    '放大观察导杆靠近曲柄轴和远离曲柄轴时的摆速差异。图 282 还在上方连一根绕过滑轮的绳索，同时获得重物升降。',
  english: {
    title: 'Geared slotted lever',
    summary:
      'The crankpin slides in a rocking arm. A gear sector at the lower end drives a rack back and forth.',
    detail:
      'Zoom in and compare the arm’s angular speed as the pin passes near the crank axis and then farther away. Fig. 282 also connects the top of the arm to a cord over a pulley, raising and lowering a weight at the same time.',
    aliases: { 131: 'Sector and rack drive', 282: 'Rack and hoist' },
  },
  controls: [
    range('曲柄半径', 0.384, 0.842, 0.001, 0.669),
    range('扇齿半径', 0.783, 1.181, 0.001, 0.974),
    pick('附加输出', ['无', '吊重']),
  ],
  aliases: { 131: '扇齿导杆传动', 282: '齿条吊重双输出' },
  presets: { 282: [0.69, 1.058, 1] },
  build(g, [r, R, extra]) {
    const y = -0.58,
      d = 1.743,
      h = y - R - 0.689,
      n = 26,
      m = (2 * R) / n
    bench(g, h, 7.269, 3.182)
    const driver = crankDisk(g, [0, y + d], r, h, -0.284, 0.86)
    post(g, 0, y, h, -0.446, 1.27)
    const lever = group(g, 0, y, 0)
    const teeth = gear(lever, 0, 0, 0.908, n, m, iron, { window: 0, cut: j => j < 5 || j > n - 5 })
    teeth.rotation.z = -PI / 2
    const bar = slotted(lever, steel, 3.016, 0.347, 0.247, 0.178, d - r - 0.114, d + r + 0.131, 0.135)
    bar.rotation.z = PI / 2
    const lower = rack(g, 0, y - R, 0.908, 28, m, brass, 0.435, 0.257)
    box(g, dark, 0, h + 0.151, 0.908, 6.209, 0.303, 0.631)
    box(lower, steel, 0, -0.34, 0, 5.552, 0.087, 0.482)
    let mass, wire, roll
    if (extra) {
      const X = 2.294,
        Y = 2.861
      post(g, X, Y, h, -0.831, 1.256)
      roll = sheave(g, X, Y, 1, 0.273, iron)
      mass = load(g, 2.567, 0, 1, 0.639, 0.593)
      pin(bar, 2.857, 0, 0.106, 0.793)
      wire = cord(g, brass, 0.033, 127)
    }
    return {
      move(t) {
        driver.rotation.z = t
        const u = atan2(d + r * sin(t), r * cos(t)) - PI / 2
        lever.rotation.z = u
        lower.position.x = R * u
        if (extra) {
          const [x, Y] = xy(0, y, 2.857, u + PI / 2)
          // Use an extended vertical run to find the weight height from
          // the actual tangent and the varying wrap angle. A 5.24-unit
          // centreline keeps the load clear of the rack at full stroke.
          const ropeLength = 5.24
          const route = routing(
            [
              [x, Y, 0],
              [2.294, 2.861, -0.273],
              [2.567, -2, 0],
            ],
            false
          )
          const H = route.L - 2 - ropeLength
          mass.position.y = H
          roll.rotation.z = H / 0.273
          wire.setPath(f => [...route.point(0.147 + (ropeLength - 0.156) * f), 1])
        }
      },
      labels: [tag('曲柄销', driver, r, 0, 0.942, -1), tag('扇形齿轮', lever, 0.422, -0.744, 0.224, 1, 1)],
      metric: '齿条行程 ' + round(2 * R * asin(r / d)),
    }
  },
})
