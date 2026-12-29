import {
  model,
  range,
  pick,
  round,
  group,
  bench,
  post,
  bore,
  ring,
  disc,
  turned,
  tag,
  steel,
  orange,
  iron,
  brass,
  dark,
} from '../lib/solid.js'
import { band } from '../lib/bands.js'

export default model({
  refs: [8, 9, 10],
  cat: '带传动',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速'], scene: ['机床', '工业传动'] },
  title: '变速带轮',
  type: '移动皮带 → 改变速比',
  desc: '沿轴向挪动皮带，两个接触圆会一大一小地变化。可比较逐档和连续变速。',
  detail:
    '阶梯轮给出离散的传动比，直锥轮可以连续调节。弧锥轮采用弯曲母线，带位相同，接触半径随之改变。这里按理想接触圆演示，带宽和预紧量已简化。',
  english: {
    title: 'Variable-speed pulleys',
    summary:
      'Shift the belt along the shafts. One contact radius grows as the other shrinks, changing the speed ratio.',
    detail:
      'Stepped pulleys offer discrete ratios. Straight cones let the ratio vary continuously. Curved cones give different contact radii at the same belt position. The model uses ideal contact circles and simplifies belt width and pretension.',
    aliases: { 8: 'Stepped pulleys', 9: 'Straight cone pulleys', 10: 'Curved cone pulleys' },
    keywords: 'step pulley|cone pulley',
  },
  controls: [
    pick('轮廓', ['阶梯', '直锥', '弧锥']),
    range('带位', 0, 100, 1, 33, '%'),
    range('半径差', 0.32, 0.94, 0.01, 0.73),
  ],
  aliases: { 8: '阶梯带轮', 9: '直锥带轮', 10: '曲母线带轮' },
  presets: { 9: [1, 62, 0.73], 10: [2, 61, 0.83] },
  keywords: '塔轮 锥形皮带轮',
  build(g, [mode, pos, d]) {
    const h = -1.928,
      l = 1.31,
      x = 1.922,
      u = mode ? pos / 100 : Math.round(pos * 0.03) / 3
    const radius = f => 0.994 + d * (mode === 2 ? f ** 1.69 - 0.5 : f - 0.5)
    const R = radius(u),
      r = radius(1 - u)
    bench(g, h, 7.63, 4.426)
    const wheels = [-x, x].map((X, i) => {
      post(g, X, 0, h, -1.738, l + 0.13)
      const p = group(g, X, 0, 0),
        s = [],
        rad = v => radius(i ? 1 - v : v)
      if (mode) {
        for (let k = 0; k <= 42; k++) s.push([((k / 42) * 2 - 1) * l, rad(k / 42)])
      } else
        for (let k = 0; k < 4; k++) {
          const a = l * (k * 0.5 - 1),
            R = rad(k / 3)
          s.push([a, R], [a + l * 0.5, R])
        }
      turned(p, i ? iron : orange, 0, 0, 0, s)
      ring(p, dark, 0, 0, l + 0.026, 0.288, bore, 0.052, 0.009)
      disc(p, i ? orange : dark, rad(1) * 0.729, 0, l + 0.014, 0.065, 0.033, 24)
      for (const [k, r] of s)
        if (
          mode &&
          k !== -l &&
          k !== l &&
          Math.abs((k * 42) / (2 * l) - Math.round((k * 42) / (2 * l))) < 0.001
        )
          ring(p, i ? steel : brass, 0, 0, k, r + 0.005, r - 0.005, 0.009, 0.002)
      return p
    })
    const q = mode ? Math.max(0.041, Math.min(0.959, u)) : u * 0.75 + 0.125
    const z = l * (q * 2 - 1)
    const a = mode ? radius(q) : R,
      b = mode ? radius(1 - q) : r
    band(
      g,
      [
        [-x, 0, a + (mode ? 0.036 : 0)],
        [x, 0, b + (mode ? 0.036 : 0)],
      ],
      z,
      mode ? 0.115 : 0.31,
      0.062
    )
    return {
      move(t) {
        wheels[0].rotation.z = t
        wheels[1].rotation.z = (t * a) / b
      },
      labels: [tag('主动轮', wheels[0], 0, 0, l + 0.178, -1), tag('从动轮', wheels[1], 0, 0, l + 0.178)],
      metric: (mode ? '无级变速' : '第 ' + (1 + u * 3) + ' 档') + ' · 转速比 ' + round(a / b, 3),
    }
  },
})
