import {
  sin,
  deg,
  model,
  range,
  group,
  post,
  bench,
  box,
  strut,
  rodX,
  ring,
  bore,
  disc,
  tube,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'
import { flow, pool } from '../lib/flow.js'

export default model({
  refs: [461],
  cat: '水泵',
  facets: {
    motion: ['机械运动 → 流体', '摆动 → 摆动'],
    purpose: ['泵送', '升降'],
    scene: ['供水与灌溉', '农业机械'],
  },
  title: '摆管逐级提水',
  type: '往复倾斜 → 逐级抬升',
  desc: '折返管架左右摆动，一次向左、一次向右。水被分段送到更高一级，转角处的小阀阻止它原路返回。',
  detail:
    '每根斜向上升的水路在管架偏转时会短暂朝下，使水能从一端流到另一端。蓝色流点示意逐级接力，实际流量还会受到摆速和阀片滞后的影响。',
  english: {
    title: 'Swinging trough pump',
    summary:
      'Zigzag pipes rock from side to side. Each swing lifts water one stage, and valves prevent backflow.',
    detail:
      'Each uphill run briefly slopes downward as the frame tilts, letting water flow to its far end. Blue dots trace the handoff from stage to stage. In practice the flow also depends on swing speed and how quickly the valves respond.',
  },
  controls: [range('水槽级数', 4, 8, 1, 6, ' 级'), range('单侧摆角', 17, 26, 1, 21, '°')],

  build(g, [n, v]) {
    const d = 0.544,
      W = 1.126,
      Y = (n * d) / 2,
      h = -Y - 1.157
    bench(g, h, 7.168, 3.521)
    pool(g, 0, h + 0.842, 0, 6.742, 2.446, 0.748)
    post(g, 0, Y, h, -1.379, 0.362)
    const p = group(g, 0, Y)
    ring(p, dark, 0, 0, -0.094, 0.216, bore, 0.669)
    for (const i of [-1, 1]) {
      box(p, iron, i * W, (-n * d) / 2, -0.37, 0.146, n * d + 0.285, 0.175)
      for (const j of [0, n]) box(p, steel, (i * (W + 0.169)) / 2, -d * j, -0.345, W - 0.161, 0.149, 0.159)
    }
    const passages = []
    for (let i = 0; i <= n; i++) {
      const x = i % 2 ? W : -W,
        y = -d * i
      box(p, i === n ? orange : dark, x, y, 0, 0.33, 0.317, 0.542)
      disc(p, brass, x, y, 0.314, 0.083, 0.118)
      if (i === n) {
        tube(
          p,
          orange,
          [
            [x, y, 0],
            [x + 0.255, y - 0.281, 0],
            [x + 0.446, y - 0.538, 0],
          ],
          0.106
        )
        break
      }
      const path = [
        [-x, y - d, 0],
        [x, y, 0],
      ]
      strut(p, steel, ...path, 0.094)
      passages.push({
        i,
        x,
        jet: flow(p, u => [x * (2 * u - 1), y - d + d * u, 0.126], { count: 6, r: 0.047 }),
      })
    }
    rodX(p, brass, -W - 0.349, 0, 0, 0.118, 0.856)
    const jet = flow(p, u => [-W - 0.78 - 0.348 * u, -u * u, 0], { count: 8 })
    return {
      move(t) {
        p.rotation.z = v * deg * sin(t)
        for (const { x, jet } of passages) jet(2 * t, x * sin(t) < -0.58)
        jet(2 * t, sin(t) > 0.719)
      },
      labels: [tag('折返管', p, W, -1.095, 0.286), tag('出水口', p, -W - 0.628, 0, 0.127, -1)],
    }
  },
})
