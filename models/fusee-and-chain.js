import {
  PI,
  TAU,
  sin,
  cos,
  acos,
  round,
  tag,
  range,
  model,
  group,
  bench,
  pin,
  ring,
  disc,
  turned,
  steel,
  orange,
  dark,
  brass,
  iron,
  bore,
  belt,
} from '../lib/solid.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [46],
  cat: '钟表',
  facets: { motion: ['旋转 → 旋转'], purpose: ['平衡与补偿', '动力传递'], scene: ['钟表'] },
  title: '芝麻链均力器',
  type: '发条释能 → 变力臂传动',
  desc: '链条在发条盒和锥形塔轮之间转移。发条松弛时，拉力作用在塔轮更大的半径上。',
  detail:
    '从上方看链条沿着塔轮逐层换位。较小的拉力借助较大的力臂，补偿部分输出转矩的下降。模型用连续锥面代替阶梯轮槽，往返展示放链和收链两个过程。',
  english: {
    title: 'Fusee and chain',
    summary:
      'A chain links the spring barrel to a tapered fusee. As the spring unwinds, the chain pulls at a larger radius.',
    detail:
      'Look down from above to follow the chain as it changes levels. A longer moment arm offsets some of the loss in torque as the spring weakens. A smooth cone represents the stepped groove, and the cycle shows both winding and unwinding.',
    keywords: 'conical pulley|pocket watch|fusée',
  },
  controls: [range('塔轮锥度', 0.25, 0.59, 0.01, 0.44), range('卷绕圈数', 3, 6, 1, 4, ' 圈')],
  keywords: '均力圆锥轮 宝塔轮 怀表',
  build(g, [delta, n]) {
    const x = 2.041,
      R = 1.053,
      h = -2.026,
      z0 = -1.348,
      w = 2.553
    bench(g, h, 7.942, 3.904)
    const drum = group(g, -x),
      cone = group(g, x)
    drum.rotation.x = cone.rotation.x = -PI / 2
    const a = group(drum),
      b = group(cone)
    for (const p of [drum, cone]) {
      pin(p, 0, 0, h, 1.781)
      ring(p, dark, 0, 0, -1.79, 0.367, 0.121, 0.46)
    }
    const base = R - delta
    turned(a, steel, 0, 0, 0, [
      [z0 - 0.086, R - 0.046],
      [z0 + w + 0.084, R - 0.046],
    ])
    turned(b, orange, 0, 0, 0, [
      [z0 - 0.084, R - 0.046 + (delta * 0.084) / w],
      [z0 + w + 0.084, base - 0.046 - (delta * 0.084) / w],
    ])
    for (const [o, r] of [
      [a, R],
      [b, base],
    ]) {
      ring(o, iron, 0, 0, z0 + w + 0.155, r + 0.053, bore, 0.141)
      disc(o, brass, 0.372, 0, z0 + w + 0.243, 0.074, 0.031)
      ring(o, dark, 0, 0, z0 - 0.136, R + 0.064, bore, 0.101)
    }
    const chain = cord(g, belt, 0.038, 496)
    return {
      move(t) {
        const f = 0.5 - 0.49 * cos(t),
          z = z0 + w * f,
          r = R - delta * f
        const phi = acos((R - r) / (2 * x)),
          F = TAU * n * (f - (delta * f * f) / (2 * R)),
          G = TAU * n * (1 - f)
        a.rotation.z = phi + F
        b.rotation.z = phi - G
        chain.setPath(u => {
          const l = u * (F + G + 3.8)
          if (l < F) {
            const v = (F - l) / F,
              q = phi + F - l
            return [-x + R * cos(q), z - w * f * v, -R * sin(q)]
          }
          if (l < F + 3.8) {
            const v = (l - F) / 3.8,
              rho = R * (1 - v) + r * v
            return [x * (2 * v - 1) + rho * cos(phi), z, -rho * sin(phi)]
          }
          const e = l - F - 3.8,
            q = phi - e,
            rho = r - (delta * (1 - f) * e) / G
          return [x + rho * cos(q), z + (w * (1 - f) * e) / G, -rho * sin(q)]
        })
      },
      labels: [tag('发条盒', a, 0, 0, 1.493, -1), tag('塔轮', b, 0, 0, 1.473)],
      metric: '力臂范围 ' + round(base) + ' ~ ' + round(R),
    }
  },
})
