import {
  deg,
  cos,
  sin,
  tan,
  hypot,
  group,
  bench,
  model,
  range,
  pin,
  bore,
  disc,
  ring,
  turned,
  box,
  tag,
  steel,
  iron,
  orange,
  dark,
  brass,
  paint,
} from '../lib/solid.js'

export default model({
  refs: [204],
  cat: '摩擦',
  facets: { motion: ['旋转 → 旋转'], purpose: ['换向', '动力传递'], scene: ['工业传动'] },
  title: '交错轴摩擦轮',
  type: '空间滚动 → 变向旋转',
  desc: '两个腰部收窄的回转面沿着一条斜直线接触。观察轴线倾角如何改变轮廓。',
  detail:
    '双曲面用一条直线绕偏斜轴旋转得到。中间的接触母线可以同时属于两个曲面。这里按腰圆半径计算速度比，不模拟轴向滑动和摩擦损失。',
  english: {
    title: 'Skew friction wheels',
    summary:
      'Two hourglass surfaces meet along an inclined straight line. Change the shaft angle to see their profiles change.',
    detail:
      'Rotating a straight line about a skew axis generates a hyperboloid. Both surfaces can share the same straight line of contact. The model uses the waist radii for the speed ratio and neglects axial slip and friction losses.',
  },
  controls: [range('轴线交角', 12, 53, 1, 33, '°'), range('腰圆半径', 0.674, 1.151, 0.003, 0.941)],

  build(g, [a, r]) {
    const t = a * 0.5 * deg,
      h = -2.592,
      L = 1.421
    bench(g, h, 6.352, 5.431)
    const rolls = [-1, 1].map(i => {
      const root = group(g, i * (r + 0.006))
      root.rotation.x = i * t
      pin(root, 0, 0, -2.825, 2.825)
      for (const j of [-1, 1]) {
        const z = j * 2.589,
          y = -z * sin(i * t)
        ring(root, dark, 0, 0, z, 0.291, 0.116, 0.384)
        box(g, paint, i * r, h + (y - h - 0.198) / 2, z * cos(t), 0.363, y - h - 0.198, 0.296)
      }
      const body = group(root)
      const pts = Array.from({ length: 72 }, (_, j) => {
        const z = (j / 71 - 0.5) * 2 * L
        return [z, hypot(r, z * tan(t))]
      })
      turned(body, i < 0 ? orange : iron, 0, 0, 0, pts, bore, 82)
      disc(body, brass, 0.485, 0, L + 0.016, 0.083, 0.032)
      for (const j of [-1, 1]) ring(body, steel, 0, 0, j * (L + 0.074), r * 0.724, bore, 0.147)
      return body
    })
    return {
      move(t) {
        rolls[0].rotation.z = t
        rolls[1].rotation.z = -t
      },
      labels: [tag('主动轮', rolls[0], 0, 0, L + 0.166, -1), tag('从动轮', rolls[1], 0, 0, L + 0.166)],
    }
  },
})
