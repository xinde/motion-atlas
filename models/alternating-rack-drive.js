import {
  PI,
  sin,
  abs,
  mod,
  max,
  floor,
  model,
  pick,
  range,
  group,
  bench,
  post,
  box,
  tag,
  iron,
  orange,
  steel,
  brass,
  dark,
} from '../lib/solid.js'
import { gear, rack } from '../lib/gears.js'

export default model({
  refs: [269, 391],
  cat: '齿轮',
  facets: { motion: ['直线 → 旋转'], purpose: ['动力传递', '单向传动'], scene: ['工业传动'] },
  title: '交替啮合齿条',
  type: '直线运动 → 分段转动',
  desc: '两段齿条依次接触小齿轮的不同侧面。改变相对位置，换向的时刻也会改变。',
  detail:
    '图 269 从同一滑框的一端移到另一端，前后齿段让小轮先正转再反转。图 391 改用摆入和摆出，选中另一排之后再开始返程，输出便保持同向。第二种用平移导轨代替配重和引导弯槽。',
  english: {
    title: 'Alternating rack drive',
    summary:
      'Two rack segments engage opposite sides of a pinion in turn. Their relative positions set the reversal point.',
    detail:
      'In figure 269 the pinion reverses as it passes from one toothed section of the frame to the other. In figure 391 a change of rack before the return stroke keeps the pinion turning the same way. The model uses a sliding guide for the switching action of the original counterweight and curved slot.',
    aliases: { 269: 'Staggered racks', 391: 'Guided reversing rack' },
  },
  controls: [pick('接替方式', ['错开齿段', '切换齿排']), range('齿距', 0.254, 0.38, 0.002, 0.304)],
  presets: { 391: [1, 0.304] },
  aliases: { 269: '错齿双齿条', 391: '导槽换向齿条' },
  build(g, [k, p]) {
    const n = 16,
      m = p / PI,
      r = (n * m) / 2,
      h = -2.512
    bench(g, h, 8.196, 3.179)
    post(g, 0, 0, h, -0.871, 0.341)
    const gearwheel = gear(g, 0, 0, 0, n, m, orange)
    const frame = group(g)
    const rows = [-1, 1].map(i => {
      const q = rack(frame, k ? 0 : -i * 6 * p, i * r, 0, k ? 12 : 8, m, steel)
      if (i > 0) q.rotation.z = PI
      box(frame, iron, 0, i * (r + 0.986), 0, 20.52 * p, 0.246, 0.436)
      if (!k) box(frame, dark, -i * 6 * p, i * (r + 0.676), 0, p * 8, 0.701, 0.337)
      else for (const j of [-1, 1]) box(q, brass, j * 4 * p, -0.612, 0, 0.147, 0.48, 0.206)
      box(frame, dark, i * 10.254 * p, 0, 0, 0.228, 2 * r + 2.201, 0.424)
      return q
    })
    const H = -r - 1.116
    box(g, dark, 0, (H + h) / 2, 0, 7.064, H - h, 0.735)
    return {
      move(t) {
        if (!k) {
          const x = p * 5.9 * sin(t)
          frame.position.x = x
          gearwheel.rotation.z = -abs(x) / r
        } else {
          const u = mod(t, PI) / PI,
            v = mod(t) < PI ? 1 : -1
          const f = max(0, Math.min(1, (u - 0.13) / 0.739)),
            x = v * (f - 0.5) * p * 5
          const d = 1 - Math.min(1, u / 0.109, (1 - u) / 0.109)
          frame.position.x = x
          rows.forEach((q, i) => {
            const sign = 2 * i - 1,
              u = (sign === -v ? d : 1) * 0.396
            q.position.y = sign * (r + u)
            const start = 0.247 + 1.22 * m,
              end = 0.855 - u
            for (const leg of q.children.slice(1)) {
              leg.position.y = -(start + end) / 2
              leg.scale.y = (end - start) / 0.48
            }
          })
          gearwheel.rotation.z = ((floor(t / PI) + f - 0.5) * p * 5) / r
        }
      },
      labels: [tag('齿轮', gearwheel, 0, 0, 0.376, -1), tag('滑框', frame, 1.137, r + 0.626, 0.236)],
      metric: k ? '往复输入 · 单向输出' : '单程内改变转向',
    }
  },
})
