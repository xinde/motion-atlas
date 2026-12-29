import {
  PI,
  abs,
  round,
  model,
  range,
  pick,
  group,
  arm,
  bench,
  box,
  rodY,
  ring,
  pin,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { bevel, lateral, gearbox, bevelAngle } from '../lib/bevel.js'
import { gear, meshAngle } from '../lib/gears.js'
import { below, bush } from '../lib/assemblies/coaxial-gears.js'

// E and H are coaxial spur gears on two nested sleeves. F and G are joined
// on the planet pin. The opposed 10-tooth pinions impose H = −E. Eliminating
// planet speed in the carrier frame leaves E / carrier = (EG − FH)/(EG + FH).
export function slowRatio(e, f, k, h, a, c) {
  return (((e * k - f * h) / (e * k + f * h)) * a) / c
}

export default model({
  refs: [507],
  cat: '轮系',
  facets: {
    motion: ['旋转 → 旋转'],
    purpose: ['减速', '运动合成'],
    scene: ['工业传动', '仪器仪表'],
    also: ['齿轮'],
  },
  title: '微差行星减速器',
  type: '行星架回转 → 极慢输出',
  desc: '行星架每转一圈，两根套筒都会以极小的角度反向转动。再用一对小锥轮驱动大锥轮，得到肉眼很难察觉的慢速输出。',
  detail:
    '预设中两对齿数的交叉乘积是 61×41＝2501 和 49×51＝2499。套筒转速等于两数之差除以两数之和，即行星架的 1/2500。末级再由 10 齿带动 100 齿，输出轮每转一圈，行星架要转 25,000 圈。换一只齿轮，观察速比和转向。',
  english: {
    title: 'Planetary reduction drive',
    summary:
      'Two sleeves creep in opposite directions as the carrier turns. A final bevel stage slows the output even further.',
    detail:
      'With the preset teeth, 61×41 = 2501 and 49×51 = 2499. Divide their difference by their sum to get 1/2500 of carrier speed at each sleeve. A 10-tooth pinion then drives a 100-tooth gear, so the carrier turns 25,000 times per output revolution. Change a tooth count and watch the ratio and direction.',
    keywords: '25000|slow motion|speed reducer|gearbox|epicyclic gear train|planetary gear train',
  },
  controls: [
    range('中心轮 E', 56, 66, 1, 61, ' 齿'),
    range('行星轮 G', 38, 46, 1, 41, ' 齿'),
    pick('输出轮 C', ['100 齿', '80 齿', '60 齿']),
  ],
  keywords: '25000 极慢运动 微动 减速箱 行星轮系',
  angle: 207,
  build(g, [e, k, i]) {
    const f = 49,
      h = 51,
      a = 10,
      c = 100 - 20 * i,
      m = 4.924 / c,
      S = 1.823
    const floor = -3.427,
      center = -0.382
    bench(g, floor, 7.575, 6.724)
    const base = group(g, 0, center)
    base.rotation.y = 0.995
    const G = gearbox(base),
      lower = below(G),
      X = lateral(G)
    const top = bevel(G, a, c, m, brass, PI / 2, { h: 0.091 })
    const bottom = bevel(lower, a, c, m, orange, PI / 2, { h: 0.061 })
    const output = bevel(X, c, a, m, steel, PI / 2, { h: 0.097 })
    pin(G, 0, 0, floor - center + 0.011, 4.329, 0.05)
    pin(X, 0, 0, 0.142, 1.69, 0.084)
    ring(X, dark, 0, 0, 1.329, 0.298, 0.097, 0.329)
    box(base, paint, 1.318, (floor - center - 0.21) / 2, 0, 0.374, center - floor - 0.21, 0.475)
    rodY(base, dark, 0, floor - center + 0.158, 0, 0.442, 0.316)
    const Z = 3.089,
      upper = 3.691,
      deck = 4.087
    const frame = group(G)
    arm(frame, iron, S, deck, 0.193, 0.156, {
      holes: [
        [0, 0, 0.066],
        [S, 0, 0.101],
      ],
      bush: false,
      flat: true,
    })
    pin(frame, S, 0, Z - 0.212, deck + 0.151, 0.083)
    const E = gear(G, 0, 0, upper, e, (2 * S) / (e + f), orange, { d: 0.243, h: 0.062 })
    const H = gear(G, 0, 0, Z, h, (2 * S) / (k + h), brass, { d: 0.244, h: 0.09 })
    const F = gear(frame, S, 0, upper, f, (2 * S) / (e + f), steel, { d: 0.243, h: 0.098 })
    const J = gear(frame, S, 0, Z, k, (2 * S) / (k + h), iron, { d: 0.244, h: 0.098 })
    bush(E, steel, -bottom.userData.d * 0.683 - upper, -0.119, 0.056, 0.079)
    bush(H, dark, top.userData.d + 0.151 - Z, -0.118, 0.087, 0.146)
    bush(J, dark, 0.173, upper - Z - 0.12, 0.095, 0.191)
    const speed = slowRatio(e, f, k, h, a, c),
      w = (speed * c) / a
    const stamp = group(output, 0, 0, output.userData.d + 0.078)
    box(stamp, orange, 0, 1.498, 0, 0.093, 1.277, 0.032, 0.007)
    return {
      move(t) {
        frame.rotation.z = t
        E.rotation.z = w * t
        H.rotation.z = -w * t
        F.rotation.z = meshAngle(E.rotation.z - t, e, f)
        J.rotation.z = meshAngle(H.rotation.z - t, h, k)
        top.rotation.z = bottom.rotation.z = -w * t
        output.rotation.z = bevelAngle(-w * t, a, c)
      },
      labels: [tag('双联行星轮', F, 0, 0.371, 0.121, -1), tag('低速输出', stamp, 0, 1.741, 0)],
      metric:
        '减速比 ' +
        round(1 / abs(speed), 2).toLocaleString('zh-CN') +
        ' ∶ 1 · ' +
        (speed > 0 ? '正向' : '反向'),
    }
  },
})
