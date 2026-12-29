import {
  PI,
  sin,
  cos,
  asin,
  acos,
  abs,
  sqrt,
  clamp,
  mix,
  smooth,
  xy,
  angle,
  model,
  range,
  group,
  post,
  bench,
  box,
  ring,
  sector,
  bore,
  polygon,
  bolt,
  tag,
  brass,
  orange,
  dark,
  iron,
  paint,
} from '../lib/solid.js'
import { flow, vapor } from '../lib/flow.js'

function portArc(R, r, a) {
  const span = acos((3 * R * R - r * r) / (2 * sqrt(2) * R * R))
  const center = xy(0, 0, R * sqrt(2), a)
  const start = angle(center, xy(0, 0, R, a - span))
  const len = 2 * acos((R * R + r * r) / (2 * sqrt(2) * R * r))
  const trace = Array.from({ length: 49 }, (_, i) => xy(...center, r, start - (len * i) / 48))
  return { span, trace }
}

function arc(r, a, b, n = 48) {
  return Array.from({ length: n - 1 }, (_, i) => xy(0, 0, r, mix(a, b, (i + 1) / n)))
}

export default model({
  refs: [395],
  cat: '配气',
  facets: {
    motion: ['触发 → 启停', '机械运动 → 流体'],
    purpose: ['配气与控流', '换向'],
    scene: ['发动机', '管道系统'],
  },
  title: '四通换向旋塞',
  type: '四分之一圈 → 气路换向',
  desc: '旋塞有两道互相隔开的弯槽。转过 90°，上方进气管和下方排气管便交换它们所接的左右气口。',
  detail:
    '从正面看，两条弯道在阀芯里各占一个角。调大通道宽度可看清切换过程。金色与蓝色流点分别表示进气和排气，转到中间位置时暂时截断。',
  english: {
    title: 'Four-way plug valve',
    summary:
      'Two separate curved ports turn through 90°, swapping which side connects to the inlet above and the exhaust below.',
    detail:
      'Look from the front to see each passage turn a corner inside the plug. Widen the passages to follow the changeover. Gold dots show admission and blue dots show exhaust. Both paths close briefly at mid-turn.',
  },
  controls: [range('通道半宽', 0.13, 0.22, 0.005, 0.185), range('切换用时占比', 15, 60, 1, 31, '%')],
  angle: 15,
  build(g, [w, v]) {
    const R = 1.369,
      h = -2.572
    bench(g, h, 5.736, 2.876)
    const plug = group(g)
    post(g, 0, 0, h, -0.708, 0.441)
    const profile = []
    for (const a of [PI / 4, PI * 1.25]) {
      const core = portArc(R, R + w, a),
        corner = portArc(R, R - w, a)
      profile.push(...core.trace, ...arc(R, a + core.span, a + PI - core.span))
      polygon(
        plug,
        brass,
        [...corner.trace.reverse(), ...arc(R, a - corner.span, a + corner.span)],
        0,
        0.636,
        [],
        0.008
      )
    }
    polygon(plug, orange, profile, 0, 0.636, [[0, 0, bore]], 0.009)
    ring(plug, dark, 0, 0, 0.355, 0.273, bore, 0.074)
    const theta = asin((w + 0.024) / R)
    for (let j = 0; j < 4; j++) {
      const p = group(g)
      p.rotation.z = (j * PI) / 2
      sector(p, iron, 0, 0, 0, 1.739, R + 0.038, theta, PI / 2 - theta, 0.703)
      for (const i of [-1, 1]) box(p, dark, 2.025, i * (w + 0.08), 0, 0.805, 0.132, 0.71)
      box(p, paint, 2.016, 0, -0.33, 0.862, w * 2 + 0.038, 0.068)
      box(p, brass, 2.375, 0, -0.368, 0.167, 0.781, 0.102)
      bolt(p, 1.067, 1.067, 0.376, 0.083)
    }
    const flows = [-1, 1].map(i => [
      flow(
        g,
        [
          [0, 2.51, 0],
          [0, 1.357, 0],
          [i * 0.401, 0.401, 0],
          [i * 1.357, 0, 0],
          [i * 2.51, 0, 0],
        ],
        { m: vapor, r: w * 0.47, count: 11 }
      ),
      flow(
        g,
        [
          [-i * 2.51, 0, 0],
          [-i * 1.357, 0, 0],
          [-i * 0.401, -0.401, 0],
          [0, -1.357, 0],
          [0, -2.51, 0],
        ],
        { r: w * 0.47, count: 11 }
      ),
    ])
    return {
      move(t) {
        const a = smooth(clamp(0.5 - cos(t) / 2 / sin((v * PI) / 200), 0, 1))
        plug.rotation.z = (a * PI) / 2
        flows.forEach((pair, i) => pair.forEach(f => f(2 * t, abs(a + i - 1) < 0.04)))
      },
      labels: [tag('旋塞', plug, -0.44, 0.624, 0.361, -1), tag('进气', g, 0, 2.11, 0.171)],
      metric: '换向转角 90°',
    }
  },
})
