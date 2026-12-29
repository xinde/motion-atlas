import {
  PI,
  sin,
  cos,
  abs,
  sqrt,
  deg,
  model,
  range,
  group,
  arm,
  bench,
  box,
  ring,
  sector,
  turned,
  pin,
  bore,
  disc,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
  teal,
} from '../lib/solid.js'
import { flow } from '../lib/flow.js'

export default model({
  refs: [468],
  cat: '水力',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['导向与支承', '连接与紧固'],
    scene: ['管道系统', '供水与灌溉'],
    also: ['联轴器'],
  },
  title: '铰接式输水管',
  type: '铰链转动 → 管线俯仰',
  desc: '相邻的两段硬管装在各自的刚性框架里。框架绕水平铰轴转动，球形接头允许两段管线改变夹角。',
  detail:
    '把模型转到侧面，观察两侧短销轴与管道中心线的交点。两枚轴销都停在球腔以外，流道保持连通。球面密封用剖开的承座表示。',
  english: {
    title: 'Hinged water main',
    summary:
      'Two rigid pipe sections pivot with their frames about a horizontal hinge. A ball joint lets the pipe bend.',
    detail:
      'From the side, locate the intersection of the hinge axis and the pipe centerline. Both short pins end outside the spherical chamber, leaving the passage open. A cutaway seat represents the spherical seal.',
    keywords: 'flexible pipe|ball joint|pipe coupling',
  },
  controls: [range('允许弯角', 9, 39, 1, 27, '°'), range('管道半径', 0.241, 0.439, 0.003, 0.352)],
  keywords: '柔性管 球铰 接头',
  build(g, [v, r]) {
    const h = -2.645,
      L = 3.171
    bench(g, h, 7.379, 3.997)
    const fixed = group(g),
      flex = group(g)
    for (const i of [-1, 1]) {
      const p = i === 1 ? fixed : flex
      const pipe = ring(
        p,
        i > 0 ? steel : orange,
        (i * (L + (i > 0 ? 0.654 : 0.463))) / 2,
        0,
        0,
        r + 0.112,
        r,
        L - (i > 0 ? 0.654 : 0.463)
      )
      pipe.rotation.y = PI / 2
      for (const x of [0.86, L - 0.351]) {
        ring(p, dark, i * x, 0, 0, r + 0.197, r + 0.091, 0.164).rotation.y = PI / 2
        for (const s of [-1, 1]) disc(p, iron, i * x, 0, (s * (0.751 + r)) / 2, 0.096, 0.748 - r)
      }
      for (const s of [-1, 1]) {
        const j = arm(p, i > 0 ? iron : brass, L - 0.073, s * (i > 0 ? 1.011 : 0.774), 0.207, 0.168, {
          holes: [[0, 0, bore]],
          flat: true,
        })
        j.rotation.z = i > 0 ? 0 : PI
        for (const x of [0.86, L - 0.351])
          pin(
            p,
            x * i,
            0,
            s > 0 ? 0.52 : -abs(j.position.z) - 0.085,
            s > 0 ? j.position.z + 0.085 : -0.52,
            0.072,
            s
          )
      }
    }
    for (const s of [-1, 1]) {
      pin(g, 0, 0, s < 0 ? -1.19 : 0.638, s < 0 ? -0.638 : 1.19, 0.104, s)
      sector(g, steel, 0, 0, s * 0.513, 0.643, 0.511, -PI * 0.559, PI * 0.559, 0.171)
    }
    const half = sqrt(0.636 ** 2 - (r + 0.023) ** 2)
    const section = Array.from({ length: 32 }, (_, i) => {
      const a = half * (i / 15.5 - 1)
      return [a, sqrt(0.636 ** 2 - a * a)]
    })
    turned(flex, teal, 0, 0, 0, section, r).rotation.y = PI / 2
    ring(fixed, brass, 0.694, 0, 0, r + 0.16, r, 0.128).rotation.y = PI / 2
    box(g, paint, 2.137, (h - r - 0.08) / 2, 0, 0.369, -r - 0.08 - h, 0.624)
    const jet = flow(
      g,
      u => {
        const x = L * (2 * u - 1),
          a = flex.rotation.z
        return x < 0 ? [x * cos(a), x * sin(a), 0] : [x, 0, 0]
      },
      { count: 21, r: 0.063 }
    )
    return {
      move(t) {
        flex.rotation.z = v * deg * sin(t)
        jet(t * 2)
      },
      labels: [tag('铰轴', g, 0, 0, 1.28, -1), tag('固定管', fixed, 1.804, 0.344, 0.204)],
    }
  },
})
