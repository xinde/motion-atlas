import {
  model,
  range,
  tan,
  deg,
  sqrt,
  bench,
  iron,
  box,
  dark,
  group,
  turned,
  teal,
  steel,
  PI,
  disc,
  orange,
  brass,
  ball,
  strut,
  bright,
  mix,
  tag,
} from '../lib/solid.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { visual } from '../lib/flow.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 2,
  cat: '滚动导向',
  facets: {
    motion: ['直线 → 旋转', '空间复合运动'],
    purpose: ['导向与支承', '平衡与补偿'],
    scene: ['教学演示'],
  },
  title: '双锥体上坡',
  type: '直线 → 旋转',
  desc: '两条轨道越升越高，双锥体却能在重心下降的同时滚向高处。',
  detail:
    '轨道张开后，支承位置从锥体中央移向两端较细的部分。轴心高度由锥面和两条轨道的公切条件确定。模型按手动行程正反演示，读数为重心相对起点的高差，正值代表这一方向需要外力。',
  tryIt: [
    '转到正面，先看橙色轴心相对水平线的变化。把轨道调窄、坡度调大，看高差何时变号。',
    'Use Front view. Watch the orange axle against the level line, then narrow the rails and steepen the slope until the sign changes.',
  ],
  reading: [
    {
      label: 'Simon Fraser University · Rolling uphill',
      url: 'https://www.sfu.ca/physics/demos/demos-experiments/double-cone-burnaby.html',
    },
  ],
  english: {
    title: 'Uphill double cone',
    summary: 'Two rising rails can carry a double cone toward their high end while its center of mass drops.',
    detail:
      'Wider rails support narrower parts of the cones. The common tangent of rail and cone determines the axle height. The stroke is driven both ways. A positive height change would require external work in that direction.',
    keywords: 'center of mass|rolling uphill',
  },
  keywords: '重心 锥体 滚动斜坡 反重力',
  angle: 100,
  viewDirection: [11, 7, 6],
  controls: [range('轨道张角半角', 9, 15, 0.5, 12), range('轨面坡度', 1, 7, 0.25, 3)],
  build(g, [spread, rise]) {
    const k = tan(spread * deg),
      p = tan(rise * deg),
      R = 1.485,
      m = 0.564,
      c = m * k
    // Direction cosine at the tangency, measured in a cone section.
    const v = (p * sqrt(1 + p * p - c * c) - c) / (1 + p * p),
      b = sqrt(1 - v * v)
    const h = x => 1.192 + (x + 3.514) * p
    const width = x => 0.285 + (x + 3.514) * k
    const radius = x => (R - m * width(x)) / (1 + c * v)
    const y = x => h(x) + radius(x) * (b + p * v) + 0.013
    bench(g, -0.017, 7.958, 5.869)
    for (const s of [-1, 1]) {
      const track = gridSurface(g, iron, 42, 4)
      track.reshape((u, w, i, j) => {
        const x = (u - 0.5) * 7.028,
          z = s * width(x)
        return [
          x,
          j < 1 || j === 4 ? h(x) : j === 2 ? 0.023 : h(x) - 0.172,
          z + (j === 1 ? 0.116 : j === 3 ? -0.116 : 0),
        ]
      })
      for (const x of [-3.245, -1.637, 0, 1.637, 3.245])
        box(g, dark, x, h(x) / 2 - 0.102, s * width(x), 0.224, h(x) - 0.173, 0.346)
    }
    const wheel = group(g),
      L = 2.445
    for (const s of [-1, 1]) {
      const profile = Array.from({ length: 18 }, (_, i) => [(L * i) / 17, R - (m * L * i) / 17])
      turned(wheel, s > 0 ? teal : steel, 0, 0, 0, profile, 0.069).rotation.y = s > 0 ? 0 : PI
      disc(wheel, orange, 0, 0, s * (L + 0.071), 0.127, 0.156)
    }
    disc(wheel, brass, 0, 0, 0, 0.066, 2 * L + 0.119)
    const mark = box(wheel, orange, 0, R - 0.018, 0, 0.097, 0.055, 0.124, 0.011)
    const center = visual(ball(g, orange, 0, 0, 0, 0.087))
    visual(strut(g, bright, [-3.368, y(-2.71), 2.716], [3.368, y(-2.71), 2.716], 0.012))
    return measured(
      (t, u) => {
        const x = mix(-2.71, 2.71, u)
        wheel.position.set(x, y(x), 0)
        wheel.rotation.z = ((1 + c * v) * Math.log(radius(x) / radius(-2.71))) / (c * b)
        center.position.set(x, y(x), 2.72)
      },
      '重心高差',
      () => wheel.position.y - y(-2.71),
      '',
      tag('重心投影', center, 0, 0, 0),
      tag('锥面标记', mark, 0, 0, 0, -1),
      tag('分岔轨道', g, 2.26, h(2.26), width(2.26), 1, 1)
    )
  },
})
