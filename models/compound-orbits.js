import {
  PI,
  round,
  model,
  range,
  pick,
  group,
  arm,
  post,
  bench,
  box,
  ring,
  pin,
  bore,
  disc,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
  teal,
} from '../lib/solid.js'
import { gear, meshAngle } from '../lib/gears.js'

const twoStage = model(
  502,
  '轮系',
  '复合行星轮系',
  '公转与自转 → 合成输出',
  '行星架上装了两只同轴固连的齿轮。后轮跟中心轮啮合，前轮驱动末轮。末轮既能随架绕行，也能移回主轴。',
  '先把后侧中心轮固定，再调它的速度。两级外啮合使末轮相对行星架的转向与首轮相同。更换第二级齿数时，两轮齿数之和保持不变，以维持相同中心距。',
  [
    pick('输出位置', ['随架公转', '主轴同心']),
    range('中心轮相对转速', -0.5, 1.5, 0.05, 0, '×'),
    range('前侧行星轮', 16, 26, 1, 24, ' 齿'),
  ],
  (g, [same, k, e]) => {
    const a = 26,
      f = 16,
      n = a + f - e,
      M = 0.078,
      D = (M * (a + f)) / 2,
      x = same ? 0 : 2 * D,
      h = same ? -3.201 : -4.753
    bench(g, h, same ? 5.958 : 8.144, 3.826)
    post(g, 0, 0, h, -1.44, 0.911)
    const A = gear(g, 0, 0, -0.261, a, M, iron, { d: 0.312 })
    const frame = group(g)
    arm(frame, dark, same ? D : x, -0.831, 0.213, 0.183, {
      holes: (same ? [0, D] : [0, D, x]).map(v => [v, 0, bore]),
      flat: true,
    })
    pin(frame, D, 0, -1.029, 0.88)
    if (!same) pin(frame, x, 0, -1.024, 0.922)
    const F = gear(frame, D, 0, -0.261, f, M, orange, { d: 0.312 })
    const E = gear(frame, D, 0, 0.436, e, M, brass, { d: 0.321 })
    ring(F, dark, 0, 0, 0.371, 0.207, bore, 0.322)
    const out = gear(frame, x, 0, 0.436, n, M, steel, { d: 0.321 })
    const ratio = (a * e) / (f * n)
    return {
      move(t) {
        frame.rotation.z = t
        A.rotation.z = k * t
        F.rotation.z = E.rotation.z = meshAngle((k - 1) * t, a, f, 0)
        out.rotation.z = meshAngle(E.rotation.z, e, n, same ? PI : 0)
      },
      labels: [tag('双联行星轮', E, 0.259, 0, 0.184), tag('末轮', out, 0, 0, 0.52, -1)],
      metric: '末轮绝对转速 ' + round(1 + (k - 1) * ratio, 3) + '×',
    }
  },
  { keywords: '周转轮系 复合轮系', angle: 18 }
)

const paradox = model(
  504,
  '轮系',
  '弗格森机械悖论',
  '公转 → 三个不同转向',
  '同一根轴上的三只输出轮只差一齿。中间轮的标记始终指向同一方向，相邻两轮的标记却缓慢地向两边分开。',
  '固定中心轮有 N 齿。行星架每转一圈，N 齿输出轮相对地面没有自转，另外两轮分别转正 1/(N+1) 圈和负 1/(N−1) 圈。模型把原图的宽中间轮分成三个同轴刚连的齿段，各层采用相配模数，保持同一轴距。',
  [range('基准齿数', 18, 26, 1, 20, ' 齿'), range('轴向间距', 0.445, 1.081, 0.003, 0.784)],
  (g, [n, span]) => {
    const b = 14,
      D = 1.472,
      h = -4.313
    bench(g, h, 8.212, 5.129)
    post(g, 0, 0, h, -2.105, span + 0.457)
    const frame = group(g)
    const zs = -span - 0.481
    arm(frame, iron, D * 2, zs, 0.223, 0.187, {
      holes: [
        [0, 0, bore],
        [D, 0, bore],
        [D * 2, 0, bore],
      ],
      flat: true,
    })
    for (const x of [D, 2 * D]) pin(frame, x, 0, zs - 0.169, span + 0.409)
    gear(g, 0, 0, 0, n, (2 * D) / (b + n), dark, { d: 0.238 })
    const axle = ring(frame, dark, D, 0, 0, 0.168, bore, 2 * span + 0.103)
    const rows = [1, 0, -1].map((s, i) => {
      const N = n + s,
        z = -s * span,
        m = (2 * D) / (b + N)
      const idler = gear(frame, D, 0, z, b, m, brass, { d: 0.238, h: 0.178, detail: false })
      const out = gear(frame, D * 2, 0, z, N, m, [orange, steel, teal][i], {
        d: 0.238,
        detail: false,
        window: 0,
      })
      const r = (N * m) / 2
      const ray = group(out)
      ray.rotation.z = -meshAngle(meshAngle(0, n, b), b, N) + PI / 2
      box(ray, dark, r * 0.446, 0, 0.137, r * 0.567, 0.092, 0.037, 0.008)
      disc(ray, bright, 0.727 * r, 0, 0.138, 0.076, 0.039)
      return { N, idler, out }
    })
    return {
      move(t) {
        frame.rotation.z = t
        axle.rotation.z = meshAngle(-t, n, b)
        for (const { N, idler, out } of rows) {
          idler.rotation.z = meshAngle(-t, n, b)
          out.rotation.z = meshAngle(idler.rotation.z, b, N)
        }
      },
      labels: [tag('固定轮', g, -0.461, 0, 0.142, -1), tag('三层输出', rows[2].out, 0, 0, 0.472)],
      metric: '每圈自转 +1/' + (n + 1) + '、0、−1/' + (n - 1) + ' 圈',
    }
  },
  { angle: 17, keywords: 'Ferguson 机械悖论 差一齿' }
)

export default [twoStage, paradox]
