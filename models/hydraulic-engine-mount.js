import {
  model,
  range,
  pick,
  group,
  box,
  iron,
  brass,
  dark,
  teal,
  orange,
  water,
  disc,
  PI,
  atan2,
  sin,
  cos,
  mix,
  tag,
} from '../lib/solid.js'
import { panel, rubber, blade, rig } from '../lib/assemblies/exhibit.js'
import { ribbon, gridSurface } from '../lib/assemblies/flexible.js'
import { visual, pipe, flow } from '../lib/flow.js'

export default model({
  refs: [],
  project: 79,
  modern: true,
  cat: '水力',
  facets: {
    motion: ['柔性变形', '流体 → 流体'],
    purpose: ['减振与缓冲', '平衡与补偿'],
    scene: ['发动机', '汽车'],
    also: ['振动'],
  },
  title: '汽车液压支承',
  type: '柔性变形',
  desc: '隔膜在上下腔之间推动液体，切换旁通流道比较低频和高频位移。',
  detail:
    '上方承载座压迫橡胶膜，液体在两腔间往返。长通道与旁路带来不同的相位滞后，蓝点显示流向。采用简化的一阶响应，便于比较频率变化时的下膜幅度。',
  english: {
    title: 'Hydraulic engine mount',
    summary: 'A flexible engine mount exchanges fluid between two chambers.',
    detail:
      'The long inertia track and short bypass have different response delays. Blue tracers show flow direction. A first-order response illustrates the lower membrane amplitude at changing frequency.',
  },
  keywords: '流道长度 振动频率',
  angle: 119,
  controls: [
    range('惯性通道长度', 0.68, 1.62, 0.02, 1.2),
    range('激励频率', 0.6, 2.4, 0.1, 1.3),
    pick('旁通方式', ['关闭', '开启'], 0),
  ],
  build(g, [length, freq, mode]) {
    panel(g, 6.544, 4.813)
    const block = group(g, -0.532, 0, 0)
    for (const s of [-1, 1]) {
      box(block, iron, s * 1.468, -0.021, 0.228, 0.242, 2.61, 0.401)
      box(block, brass, s * 1.211, 0.011, 0.251, 0.314, 0.193, 0.446)
    }
    box(block, dark, 0, 0, 0.209, 2.509, 0.198, 0.373)
    const upper = ribbon(block, rubber, 0.262, 0.106, 0.452, 62),
      lower = ribbon(block, teal, 0.246, 0.079, 0.44, 58)
    const base = box(block, orange, 0, 0, 0.211, 1.108, 0.372, 0.365)
    const fluid = [1, -1].map(() => visual(gridSurface(block, water, 42, 1)))
    const channels = [length, 0.274].map((width, i) => {
      const path = [
        [1.008, 0.815, 0.14],
        [1.636, 0.79, 0.242],
        [1.737 + width, 0.648, 0.281],
        [1.737 + width, -0.526, 0.271],
        [1.671, -0.698, 0.274],
        [1.136, -0.778, 0.137],
      ]
      pipe(block, path, i ? 0.056 : 0.092)
      return flow(block, path, { count: 9, r: i ? 0.042 : 0.066 })
    })
    const seal = blade(block, brass, 2.033, 0.094, 0.219, 0.361, 0.116, 0.126)
    disc(block, iron, 2.033, 0.094, 0.072, 0.162, 0.127)
    seal.rotation.z = mode ? PI / 2 : PI
    return rig(
      t => {
        const a = t * freq,
          lag = atan2((mode ? 0.17 : length) * freq, 1)
        const drive = 0.223 * sin(a),
          response = 0.342 * cos(lag) * sin(a - lag)
        function wall(v, i) {
          return i ? -(1.274 + (0.294 - response) * sin(v * PI)) : 1.314 + (0.311 + drive) * sin(v * PI) ** 0.72
        }
        base.position.y = wall(0.5, 0) + 0.266
        upper.bend(v => [(v - 0.5) * 2.656, wall(v, 0)])
        lower.bend(v => [(v - 0.5) * 2.656, wall(v, 1)])
        fluid.forEach((o, i) =>
          o.reshape((v, w) => [
            (v - 0.5) * 2.627,
            mix(i ? -0.143 : 0.141, wall(v, i) + (i ? 0.077 : -0.077), w),
            0.142,
          ])
        )
        channels.forEach((step, i) => step(-response * 6.14, mode === i))
      },
      tag('承载座', base, 0, 0, 0.192, -1),
      tag('旁通阀', seal, 0.217, 0, 0.113),
      tag('补偿膜', lower, 0.091, -1.698, 0.274, 1, 1)
    )
  },
})
