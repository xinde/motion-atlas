import {
  PI,
  TAU,
  cos,
  sin,
  asin,
  mod,
  xy,
  group,
  model,
  range,
  bench,
  post,
  tag,
  pin,
  bore,
  arm,
  box,
  disc,
  pulley,
  brass,
  steel,
  iron,
  orange,
  dark,
  bright,
  strut,
} from '../lib/solid.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [82],
  cat: '棘轮',
  facets: {
    motion: ['摆动 → 旋转', '往复 → 步进'],
    purpose: ['单向传动', '动力转换'],
    scene: ['手动工具', '工业传动'],
  },
  title: '交替踏板棘轮',
  type: '双踏板 → 单向旋转',
  desc: '两块踏板通过绳轮相连，踩下一侧，另一侧就回升。两根拉杆交替驱动棘轮。',
  detail: '从侧面观察前后两组杆件。回升的一侧空返，另一侧推动齿轮。棘轮的输出方向在踏板交换时保持不变。',
  english: {
    title: 'Twin treadle ratchet',
    summary:
      'A cord links the two treadles over a pulley. Press one down to raise the other as the rods take turns driving.',
    detail:
      'Use the side view to follow the front and rear linkages. The rising side returns freely while the other advances the ratchet. The wheel keeps turning in the same direction as the treadles exchange roles.',
  },
  controls: [range('棘齿数', 16, 24, 2, 20, ' 齿'), range('每脚进给', 1, 2, 1, 1, ' 齿')],

  build(g, [n, k]) {
    const h = -3.192,
      x = -1.254,
      y = 0.921,
      R = 1.248,
      s = (k * TAU) / n
    bench(g, h, 7.188, 4.38)
    post(g, x, y, h, -1.688, 1.56)
    const w = ratchet(g, x, y, 0, R, n, iron),
      r = 0.872
    const z = group(g, 1.983, 0.422, 0)
    z.rotation.y = PI / 2
    pin(z, 0, 0, -0.527, 0.56)
    const sheave = pulley(z, 0, 0, 0, r, brass, 0.318)
    box(g, dark, 2.489, (h + 0.422) * 0.5, 0, 0.251, -h + 0.422, 0.328)
    const wire = cord(g, brass, 0.035, 96)
    const ends = [-1, 1].map(i => {
      const ax = group(g, x, y, 0)
      const pawl = ratchetPawl(g, w, i * (TAU / n) * Math.round(n / 6), orange)
      const link = arm(ax, steel, R + 0.181, i * 0.464, 0.163, 0.119, { holes: [[0, 0, bore]], bush: false })
      pin(link, R + 0.172, 0, i > 0 ? -0.219 : -0.083, i > 0 ? 0.079 : 0.226, 0.059, 0)
      const crank = arm(ax, orange, 1.446, i * 0.938, 0.166, 0.124, { bush: false })
      const pad = group(g)
      arm(pad, iron, 4.396, 0, 0.177, 0.39, { holes: [[0, 0, bore]], bush: false, flat: true })
      box(pad, dark, 4.155, 0.198, 0, 0.731, 0.066, 0.421)
      box(g, dark, -2.19, -2.696, i * 0.938, 0.233, 0.992, 0.229)
      pin(g, -2.19, -1.855, i * 0.938 - 0.231, i * 0.938 + 0.228, 0.098)
      const line = strut(g, bright, [0, 0, 0], [1, 0, 0], 0.051)
      const pt = group(g)
      pin(pt, 0, 0, -0.107, 0.194, 0.091, 0)
      disc(pt, iron, 0, 0, 0.171, 0.121, 0.131)
      return { i, pawl, link, crank, pad, line, pt }
    })
    return {
      move(t) {
        const u = (1 - cos(t)) * s * 0.5,
          tot = s * (Math.floor(t / TAU) * 2 + (mod(t) < PI ? u / s : 2 - u / s))
        w.rotation.z = tot
        const a = u - s / 2,
          V = 1.446 * sin(a)
        for (const { i, pawl, link, crank, pad, line, pt } of ends) {
          pawl.set(i * u, tot)
          link.rotation.z = pawl.rotation.z
          crank.rotation.z = i * a
          const q = xy(x, y, 1.446, i * a),
            Z = i * 0.938
          pad.position.set(-2.19, -1.855, Z)
          pad.rotation.z = asin((i * V) / 2.374)
          pt.position.set(...q, Z)
          line.join(
            [q[0], q[1] - 0.132, Z + 0.171],
            [q[0], -1.855 + (q[0] + 2.19) * Math.tan(pad.rotation.z) + 0.203, Z]
          )
        }
        sheave.rotation.z = -V / r
        wire.wrap(
          [
            [-0.938, -2.019 + 4.173 * Math.tan(ends[1].pad.rotation.z), 0],
            [0, 0, -r],
            [0.938, -2.019 + 4.173 * Math.tan(ends[0].pad.rotation.z), 0],
          ],
          0
        )
        wire.position.set(1.983, 0.422, 0)
        wire.rotation.y = PI / 2
      },
      labels: [tag('棘轮', w, 0, 0, 0.287, -1), tag('踏板', ends[1].pad, 4.12, 0.119, 0.187, 1, 1)],
      metric: '每周期进给 ' + 2 * k + ' 齿',
    }
  },
})
