import {
  model,
  range,
  bench,
  disc,
  brass,
  group,
  iron,
  ring,
  paint,
  orange,
  teal,
  dark,
  PI,
  deg,
  tag,
} from '../lib/solid.js'
import { pillar, blade, stud, rig } from '../lib/assemblies/exhibit.js'
import { optic } from '../lib/assemblies/optics.js'

export default model({
  refs: [],
  project: 36,
  modern: true,
  cat: '光学',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['导向与支承', '行程调节'],
    scene: ['摄影与影像'],
  },
  title: '双筒望远镜中轴调瞳距',
  type: '摆动 → 摆动',
  desc: '双镜筒绕桥轴对称转动，在改变间距时保持光轴平行。',
  detail:
    '两只镜筒绕中间铰轴对称收拢，中心距等于两段桥臂在水平方向的投影之和。镜筒轴线始终沿观察方向，转到侧面能检查平行性。',
  english: {
    title: 'Binocular bridge',
    summary: 'Symmetric hinges vary the distance between two parallel optical axes.',
    detail:
      'The center spacing is the sum of the horizontal projections of the bridge arms. Orbit to the side to check that both barrels stay parallel.',
  },
  keywords: '镜筒间距 桥轴位置',
  angle: 117,
  controls: [range('桥臂长度', 1.64, 2.25, 0.01, 1.93), range('桥轴偏角', 14, 41, 1, 29, '°')],
  build(g, [length, dip]) {
    bench(g, -2.398, 7.535, 4.586)
    pillar(g, 0, -2.398, 0.578, -1.176, 0.307, 0.601)
    disc(g, brass, 0, 0.49, -0.604, 0.239, 0.562)
    const pairs = [-1, 1].map((s, i) => {
      const hinge = group(g, 0, 0.49, 0)
      blade(hinge, iron, 0, 0, i * 0.275 - 0.186, length - 1.193, 0.404, 0.204, false)
      const tube = group(hinge, length, 0, 0)
      ring(tube, paint, 0, 0, -0.112, 1.016, 0.819, 2.237)
      optic(tube, 0, 0, 1.028, 1.041, 0.189, s > 0 ? orange : teal)
      optic(tube, 0, 0, -1.498, 0.822, 0.511)
      ring(tube, iron, 0, 0, -0.698, 1.093, 1.014, 0.211)
      return [hinge, tube, s]
    })
    disc(g, brass, 0, 0.49, -0.048, 0.174, 0.045)
    disc(g, dark, 0, 0.49, 0.302, 0.375, 0.171)
    stud(g, 0, 0.49, 0.394, 0.145)
    return rig(
      (t, u) => {
        for (const [arm, , s] of pairs) arm.rotation.z = (s < 0 ? PI : 0) - s * dip * deg * u
      },
      tag('桥轴', g, 0, 0.512, 0.443),
      tag('物镜筒', pairs[0][1], 0, 0, 1.15, -1),
      tag('目镜', pairs[1][1], 0, 0, -1.497)
    )
  },
})
