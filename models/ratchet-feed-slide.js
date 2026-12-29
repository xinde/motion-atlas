import {
  PI,
  TAU,
  cos,
  floor,
  mod,
  xy,
  face,
  place,
  crossing,
  range,
  round,
  model,
  tag,
  box,
  bore,
  post,
  pin,
  disc,
  bench,
  orange,
  brass,
  steel,
  iron,
  dark,
  paint,
} from '../lib/solid.js'
import { connecting, crankDisk } from '../lib/linkage.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'
import { gear, rack } from '../lib/gears.js'

function acosPhase(t) {
  return Math.acos(cos(t))
}

export default model({
  refs: [284],
  cat: '棘轮',
  facets: {
    motion: ['往复 → 步进', '旋转 → 间歇', '旋转 → 直线'],
    purpose: ['进给', '分度'],
    scene: ['机床', '自动化'],
    also: ['间歇', '齿轮'],
  },
  title: '棘轮送料滑台',
  type: '摆杆往复 → 逐步进给',
  desc: '曲柄牵动长摆杆。棘轮每前进一格，同轴小齿轮就把上方齿条推进一小段。',
  detail:
    '设置拨爪跨过的齿数，可以改变每次的进给量。上方是滑台，后方是齿轮，下方是驱动连杆。演示三次进给后倒序回到起点。',
  english: {
    title: 'Ratchet feed slide',
    summary:
      'A crank rocks the long lever. Each step of the ratchet turns a pinion that advances the rack above it.',
    detail:
      'Change the number of teeth the pawl crosses to vary the feed per stroke. Look for the slide on top, the gearing behind it and the drive link below. After three advances the model retraces its steps.',
  },
  controls: [range('进给齿数', 1, 3, 1, 1, ' 齿'), range('棘轮齿数', 18, 28, 2, 22, ' 齿')],

  build(g, [k, n]) {
    const p = (TAU * k) / n,
      r = 1.091,
      m = (2 * r) / 22,
      P = [-1.69, 0],
      C = [1.874, -0.842],
      L = 3.578,
      h = -2.316
    bench(g, h, 8.396, 4.224)
    post(g, ...P, h, -1.487, 1.392)
    const wheel = ratchet(g, ...P, 0.158, 1.432, n, iron)
    const pinion = gear(g, ...P, -0.593, 22, m, brass)
    const pawl = ratchetPawl(g, wheel, 0, orange)
    const link = connecting(g, steel, L, 1.227)
    const finger = connecting(g, brass, 1.577, 0.655, 0.149, { holes: [[0, 0, bore]], flat: true })
    place(finger, P)
    disc(pawl, brass, 1.578, 0, 0.361, 0.062, 0.135)
    const driver = crankDisk(g, C, 0.446, h, -0.283, 1.687, 0.883)
    const lever = connecting(g, orange, 1.291, 0.897)
    lever.position.set(...P, 0.897)
    pin(lever, 1.291, 0, -0.117, 0.479)
    const teeth = rack(g, 0, r, -0.593, 38, m, steel, 0.371)
    teeth.rotation.z = PI
    box(teeth, dark, 0, -0.449, 0, 11.895, 0.176, 0.671)
    for (const i of [-1, 1]) {
      box(g, paint, i * 3.441, -0.504, -1.301, 0.276, 3.616, 0.268)
      disc(g, iron, i * 3.441, 1.249, -1.049, 0.186, 0.476)
    }
    return {
      move(t) {
        const a = 6 * acosPhase(t),
          fraction = mod(a),
          u = 0.5 - 0.5 * cos(a),
          s = p * (floor(a / TAU) + (fraction <= PI ? u : 1))
        wheel.rotation.z = s
        pawl.set(u * p, s)
        finger.rotation.z = pawl.rotation.z
        pinion.rotation.z = PI / 2 + s
        teeth.position.x = P[0] + PI * m * Math.round((1.5 * k * 22) / n) - r * s
        driver.rotation.z = a
        const A = xy(...C, 0.446, a),
          B = crossing(P, A, 1.291, L, -1)
        face(lever, P, B)
        face(link, B, A)
      },
      labels: [tag('进给棘轮', wheel, 0, 0, 0.369, -1), tag('曲柄', driver, 0.446, 0, 1.781)],
      metric: '每次送料 ' + round(r * p, 3),
    }
  },
})
