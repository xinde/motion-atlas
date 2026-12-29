import {
  PI,
  TAU,
  abs,
  mod,
  xy,
  place,
  model,
  range,
  pick,
  group,
  post,
  bench,
  box,
  rodY,
  ring,
  pin,
  bore,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  water,
} from '../lib/solid.js'
import { pool, flow, visual } from '../lib/flow.js'
import { wheel, vanes } from '../lib/runner.js'

export default model({
  refs: [441, 442],
  cat: '水泵',
  facets: {
    motion: ['机械运动 → 流体', '流体 → 机械运动'],
    purpose: ['泵送', '升降'],
    scene: ['供水与灌溉', '农业机械'],
    also: ['水轮'],
  },
  title: '提水筒车',
  type: '水轮转动 → 循环提水',
  desc: '小桶在轮底浸入水中，升到高处再向水槽倾倒。切换装配，比较活动悬桶和固定水筒的姿态。',
  detail:
    '波斯轮的弯曲叶板可把一部分水引向中心。轮缘另有悬桶，在高处触发翻转。筒车则把水筒直接固定在轮缘上，靠转轮本身改变倾角。水量与翻桶动作按转角示意。',
  english: {
    title: 'Water lifting wheel',
    summary:
      'Buckets dip into the stream at the bottom and empty into a trough near the top. Compare hanging and fixed buckets.',
    detail:
      'The Persian wheel’s curved blades guide some water toward the center. Hanging buckets at the rim tip near the top. On the noria the buckets attach directly to the rim, so their tilt follows the wheel. The model uses wheel angle to indicate filling and tipping.',
    aliases: { 441: 'Persian wheel', 442: 'River noria' },
    keywords: 'irrigation|noria|water wheel',
  },
  controls: [
    pick('桶的安装', ['铰接悬桶', '固定水筒']),
    range('桶数', 6, 12, 1, 8, ' 个'),
    range('轮半径', 1.436, 2.054, 0.003, 1.88),
  ],
  aliases: { 441: '波斯提水轮', 442: '河流提水筒车' },
  presets: { 442: [1, 12, 1.91] },
  keywords: '灌溉 筒车 水车',
  build(g, [fixed, n, R]) {
    const h = -R - 0.854
    bench(g, h, 2 * R + 2.425, 4.759)
    pool(g, 0, -R + 0.171, 0, R * 2 + 2.112, 3.462, 0.931)
    post(g, 0, 0, h, -1.417, 0.401)
    const p = group(g)
    wheel(p, R + 0.119, 6, -0.429, 0.151, iron, 0.163)
    wheel(p, R + 0.119, 6, 0.229, 0.126, steel, 0.145)
    ring(p, dark, 0, 0, -0.147, 0.31, bore, 0.874)
    vanes(p, fixed ? R - 0.268 : 0.282, R + 0.062, n, fixed ? -0.226 : 0.957, -0.11, 0.594, orange, 0.073)
    const buckets = [],
      r = 0.219
    for (let j = 0; j < n; j++) {
      const a = (TAU * j) / n
      const P = xy(0, 0, R, a),
        bin = group(g, ...P, 0.763)
      pin(p, ...P, 0.292, 0.504, 0.071, 0)
      ring(bin, brass, 0, 0, 0, r, 0.189, 0.482, 0.01).rotation.x = -PI / 2
      rodY(bin, dark, 0, -0.229, 0, r, 0.036)
      ring(bin, orange, 0, 0.217, 0, 0.239, 0.192, 0.051, 0.008).rotation.x = -PI / 2
      ring(bin, steel, 0, 0, -0.231, 0.116, 0.079, 0.096, 0.007)
      const fill = visual(rodY(bin, water, 0, 0, 0, 0.184, 0.392))
      buckets.push({ a, bin, fill })
    }
    const x = -R * 0.548,
      Y = R * 0.666
    box(g, iron, x - 0.291, Y, 1.453, 2.627, 0.128, 0.573)
    for (const i of [-1, 1]) box(g, brass, x - 0.289, Y + 0.038, 1.453 + i * 0.287, 2.625, 0.224, 0.072)
    box(g, dark, x - 0.929, (h + Y) / 2, 1.444, 0.218, Y - h, 0.324)
    const jet = flow(g, u => [x + 0.431 * (1 - u), Y + 0.142 + R * 0.231 * (1 - u * u), 0.814 + 0.659 * u], {
      count: 6,
      r: 0.039,
    })
    return {
      move(t) {
        p.rotation.z = t
        let pour = false
        for (const { bin, a, fill } of buckets) {
          const b = t + a,
            phase = mod(b + PI / 2)
          const tip = Math.exp(-((phase - 3.471) ** 2) / 0.083)
          place(bin, xy(0, 0, R, b), fixed ? b : tip * 2.169)
          fill.visible = phase < 3.519
          if (abs(phase - 3.519) < 0.208) pour = true
        }
        jet(t * 6, pour)
      },
      labels: [
        tag('提水桶', buckets[0].bin, 0.147, 0.193, 0.139),
        tag('出水槽', g, x - 0.534, Y + 0.121, 1.733, -1),
      ],
    }
  },
})
