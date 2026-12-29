import {
  PI,
  TAU,
  sin,
  cos,
  hypot,
  atan2,
  mod,
  model,
  range,
  bench,
  group,
  pin,
  bore,
  ring,
  disc,
  turned,
  box,
  tag,
  steel,
  dark,
  orange,
  iron,
  brass,
} from '../lib/solid.js'
import { gearbox } from '../lib/bevel.js'

export default model({
  refs: [37],
  cat: '齿轮',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速'], scene: ['工业传动'] },
  title: '锥面螺旋销轮',
  type: '匀速旋转 → 渐变转速',
  desc: '右轮上的销沿锥面螺旋排列，每只销在不同的高度接触左轮的长齿。',
  detail:
    '沿着一圈销钉观察啮合点从小端向大端移动。锥面在不同高度有不同的传动半径。本例按逐渐变化的瞬时半径安排销距，循环末端回到起始高度，省略换销时的冲击。',
  english: {
    title: 'Conical spiral pin wheel',
    summary:
      'Pins spiral around the cone on the right. Each meets the long teeth of the left wheel at a different height.',
    detail:
      'Follow the pins from the small end of the cone to the large end. The effective radius varies with height, so the model varies pin spacing accordingly. Contact returns to the starting height at the end of the cycle. Impact during the handoff between pins is omitted.',
  },
  controls: [range('变速幅度', 8, 28, 1, 24, '%'), range('销钉数', 13, 19, 1, 16, ' 个')],
  angle: 46,
  build(g, [v, n]) {
    const D = 2.351,
      a = v * 0.01,
      w = 1.733,
      b = -2.361,
      taper = (D * a) / 4
    bench(g, b, 6.481, 3.906)
    const L = gearbox(g, -D / 2),
      R = gearbox(g, D / 2)
    for (const o of [L, R]) {
      pin(o, 0, 0, b, 2.095)
      ring(o, dark, 0, 0, -2.063, 0.346, bore, 0.597, 0.012)
    }
    const rotor = group(R),
      shaft = group(L)
    const rad = q => D / 2 + taper * q
    turned(rotor, orange, 0, 0, 0, [
      [-w, rad(-1) - 0.129],
      [w, rad(1) - 0.129],
    ])
    turned(shaft, iron, 0, 0, 0, [
      [-w, rad(1) - 0.131],
      [w, rad(-1) - 0.131],
    ])
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n,
        q = 1 + 0.77 * a * (1 - 2 * u),
        h = (2 * (1 - q)) / (1 + q) / a,
        P = rad(h)
      const phi = PI - TAU * (u + 0.77 * a * u * (1 - u))
      const stud = disc(rotor, brass, (P - 0.041) * cos(phi), (P - 0.041) * sin(phi), h * w, 0.049, 0.211, 18)
      stud.rotation.y = PI / 2
      stud.rotation.order = 'ZYX'
      stud.rotation.z = phi
      const tooth = group(shaft)
      tooth.rotation.z = (i * TAU) / n
      const bar = box(tooth, steel, D / 2 - 0.045, 0, 0, 0.207, 0.121, 2 * hypot(taper, w), 0.009)
      bar.rotation.y = -atan2(taper, w)
    }
    for (const p of [rotor, shaft]) {
      ring(p, dark, 0, 0, w + 0.071, 0.37, bore, 0.142, 0.014)
      disc(p, p === rotor ? steel : orange, 0.528, 0, w + 0.013, 0.065, 0.029)
    }
    return {
      move(t) {
        const u = mod(t) / TAU
        shaft.rotation.z = -t
        rotor.rotation.z = t + TAU * a * 0.77 * u * (1 - u)
      },
      labels: [tag('锥面销钉', rotor, 0.778, 0, 1.512), tag('纵齿轮', shaft, 0, 0, w + 0.233, -1)],
      metric: '每圈换接 ' + n + ' 根销钉',
    }
  },
})
