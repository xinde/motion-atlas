import {
  PI,
  TAU,
  abs,
  mod,
  clamp,
  smooth,
  round,
  model,
  range,
  pick,
  group,
  post,
  bench,
  box,
  ring,
  pulley,
  disc,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { pool } from '../lib/flow.js'
import { cord } from '../lib/bands.js'
import { gear } from '../lib/gears.js'
import { lateral } from '../lib/bevel.js'
import { screw } from '../lib/helix.js'
import { pail } from '../lib/assemblies/well-bucket.js'

export default model({
  refs: [459],
  cat: '起重',
  facets: {
    motion: ['旋转 → 直线', '流体 → 机械运动'],
    purpose: ['升降', '换向'],
    scene: ['供水与灌溉', '风能与水能'],
    also: ['风轮'],
  },
  title: '风动往复井架',
  type: '单向转动 → 自动往返',
  desc: '竖直蜗杆轮流与左右蜗轮啮合。绳轮随之换向，一端提水时另一端把空桶送入井底。',
  detail:
    '把速度调慢，看蜗杆怎样横移到另一边。每个半程选用整数圈输入，切换时先脱开再接入。原图中由吊桶触发的拨杆动作简化为轴架的横移。',
  english: {
    title: 'Wind-powered well lift',
    summary:
      'A vertical worm engages the left and right wheels in turn, raising one bucket as the other descends.',
    detail:
      'Slow the action to see the worm shift sideways. The drive turns a whole number of revolutions per stroke and disengages before changing sides. A sliding shaft mount represents the original lever tripped by the rising bucket.',
  },
  controls: [range('蜗杆半程转数', 8, 14, 1, 11, ' 圈'), pick('蜗轮齿数', ['16 齿', '18 齿', '20 齿'], 1)],

  build(g, [K, k]) {
    const n = 16 + k * 2,
      R = 0.733,
      r = 0.328,
      m = (2 * R) / n,
      d = 0.324,
      D = R + r + 0.203,
      Y = 1.337,
      z = -0.611,
      rp = 0.616,
      H = (TAU * K * rp) / n,
      h = Y - H - 3.093
    bench(g, h, 6.335, 4.042)
    pool(g, 0, h + 0.974, 0, 5.892, 3.356, 0.881)
    const G = group(g, 0, Y, 0.289)
    G.rotation.z = PI / 2
    const shift = lateral(G)
    const worm = screw(shift, orange, 0, 0, 0, r - 1.149 * m, r + 0.742 * m, m * PI, 2.016, {
      phase: -PI / 2,
      width: 0.26,
      top: 0.074,
    })
    disc(worm, steel, 0, 0, 0.977, 0.123, 3.474)
    for (let i = 0; i < 6; i++) {
      const a = group(worm, 0, 0, 2.526)
      a.rotation.z = (i * TAU) / 6
      box(a, brass, 0.736, 0, 0, 1.349, 0.079, 0.519).rotation.x = 0.612
    }
    ring(shift, iron, 0, 0, 1.415, 0.278, 0.144, 0.326)
    box(g, iron, 0, Y + 1.408, -0.231, 3.247, 0.182, 0.407)
    for (const i of [-1, 1]) box(g, paint, i * D, (h + Y + 1.441) / 2, -0.207, 0.198, Y + 1.441 - h, 0.167)
    const pair = [-1, 1].map(i => {
      const q = gear(G, 0, -i * D, 0, n, m, steel, { d, add: 0.704, helix: (d * m) / (2 * r * R), width: 0.19 })
      if (i < 0) q.rotation.x = PI
      post(g, i * D, Y, h, -1.383, 0.628)
      const w = pulley(g, i * D, Y, z, rp - 0.047, dark, 0.412, 5)
      const { b, cargo } = pail(g, i * (D + rp), 0.346, z)
      return { q, w, b, i, cargo }
    })
    const line = cord(g, brass, 0.032, 193)
    return {
      move(t) {
        const a = mod(t) / PI,
          left = a >= 1,
          u = mod(a, 1)
        const f = smooth(clamp((u - 0.103) / 0.794, 0, 1)),
          v = left ? 1 - f : f
        const s = left ? -1 : 1
        const b = smooth(clamp((u + 0.1) / 0.2, 0, 1)) + smooth(clamp((u - 0.9) / 0.2, 0, 1))
        shift.position.y = -s * 0.203 * (2 - 2 * abs(b - 1) - 1)
        worm.rotation.z = f * TAU * K
        for (const { i, q, w, b, cargo } of pair) {
          w.rotation.z = (v * TAU * K) / n
          q.rotation.z = PI / 2 + (i > 0 ? PI / n : 0) + i * w.rotation.z
          b.position.y = h + 1.234 + H * (0.5 + (v - 0.5) * i)
          cargo.visible = s === i
        }
        line.wrap(
          [
            [-D - rp, pair[0].b.position.y, 0],
            [-D, Y, -rp + 0.041],
            [D, Y, -rp + 0.041],
            [D + rp, pair[1].b.position.y, 0],
          ],
          z
        )
      },
      labels: [tag('蜗杆', shift, 0, 0, 0.548, -1), tag('吊桶', pair[1].b, 0, -0.552, 0.341)],
      metric: '每半程提升 ' + round(H),
    }
  },
})
