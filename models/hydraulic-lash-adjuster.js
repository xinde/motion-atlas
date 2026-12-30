import {
  model,
  range,
  group,
  box,
  iron,
  brass,
  dark,
  steel,
  orange,
  disc,
  bright,
  teal,
  coil,
  mod,
  TAU,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { panel, rig } from '../lib/assemblies/exhibit.js'
import { flow } from '../lib/flow.js'

export default model({
  refs: [],
  project: 78,
  modern: true,
  cat: '活塞',
  facets: {
    motion: ['流体 → 流体', '直线 → 直线'],
    purpose: ['平衡与补偿', '配气与控流'],
    scene: ['发动机', '汽车'],
    also: ['阀门'],
  },
  title: '液压气门间隙补偿',
  type: '流体 → 流体',
  desc: '卸载时补油伸长，受力时单向阀关闭形成近似刚性支承。',
  detail:
    '蓝点表示卸载时的补油，柱塞伸出并消除气门间隙。受压后钢球落座，柱塞主要随载荷整体移动。泄漏量使支承长度略微缩短，下一次卸载时再补足。',
  english: {
    title: 'Hydraulic lash adjuster',
    summary: 'An oil-fed adjuster extends to take up valve lash.',
    detail:
      'An open check valve admits oil on unloading. As load rises the ball seats and the trapped oil supports the plunger. A small leak-down shortens the support until the next refill.',
  },
  keywords: '初始间隙 泄漏率',
  angle: 56,
  controls: [range('冷态间隙', 0.09, 0.38, 0.01, 0.24), range('泄漏率', 0.02, 0.2, 0.01, 0.09)],
  build(g, [gap, leak]) {
    panel(g, 4.361, 5.696)
    const tappet = group(g)
    for (const s of [-1, 1]) {
      box(tappet, iron, s * 0.947, -0.492, 0.148, 0.276, 2.923, 0.263)
      box(tappet, brass, s * 0.452, -0.871, 0.146, 0.662, 0.173, 0.256)
    }
    box(tappet, dark, 0, -1.975, 0.156, 2.136, 0.196, 0.281)
    const plunger = group(tappet)
    box(plunger, steel, 0, 0.392, 0.177, 1.548, 1.101, 0.324)
    box(plunger, orange, 0, 1.179, 0.164, 0.812, 0.634, 0.288)
    const ballValve = disc(tappet, bright, 0, 0, 0.163, 0.19, 0.27)
    const inlet = flow(
      tappet,
      [
        [1.819, -1.651, 0.305],
        [0.224, -1.669, 0.326],
        [0, -1.489, 0.381],
        [0, -0.666, 0.421],
        [0.553, -0.468, 0.389],
      ],
      { r: 0.057 }
    )
    const cam = box(g, teal, 0, 1.942, 0.186, 2.02, 0.356, 0.342)
    const spring = coil(tappet, steel, [0, -1.837, 0.176], [0, -1.482, 0.176], 0.106, 0.013, 5)
    return rig(
      t => {
        const v = mod(t) / TAU
        const lift = smooth(phase(v, 0, 0.202)) - smooth(phase(v, 0.862, 1))
        const load = smooth(phase(v, 0.264, 0.516)) - smooth(phase(v, 0.646, 0.867))
        const seat = smooth(phase(v, 0.162, 0.266)) - smooth(phase(v, 0.663, 0.798))
        tappet.position.y = -0.576 * load
        plunger.position.y = 0.224 - gap * (1 - lift) - leak * load
        cam.position.y = 1.942 - (0.576 + leak) * load
        ballValve.position.y = -1.438 + 0.311 * seat
        spring.join([0, -1.842, 0.176], [0, ballValve.position.y - 0.217, 0.176])
        inlet(t * 2.4, seat < 0.3)
      },
      tag('补偿柱塞', plunger, 0.38, 0.686, 0.351),
      tag('止回钢球', ballValve, 0, 0, 0.194, -1, 1),
      tag('加载面', cam, 0.564, 0, 0.186)
    )
  },
})
