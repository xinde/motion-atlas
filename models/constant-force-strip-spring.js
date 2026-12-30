import { model, range, iron, box, bright, group, orange, brass, xy, TAU, sqrt, PI, tag } from '../lib/solid.js'
import { panel, drum, stud, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 10,
  modern: true,
  cat: '弹性结构',
  facets: { motion: ['直线 → 旋转', '旋转 → 直线'], purpose: ['张紧', '平衡与补偿'], scene: ['建筑与家具'] },
  title: '卷帘恒力卷簧',
  type: '直线 → 旋转',
  desc: '预弯钢带从卷筒剥离，展开段变长，卷径随之改变。',
  detail:
    '橙色滑块把带材从预卷筒上剥离。按放出的带长和截面积计算剩余卷径，滑块随切线高度微调。近似恒力来自材料弯曲状态的变化，演示不计算应力。',
  english: {
    title: 'Constant-force strip spring',
    summary: 'A pre-curved strip straightens as the pull block moves.',
    detail:
      'The roll loses area in proportion to paid-out length. Follow the changing tangent height. Bending stores energy, but the model does not calculate spring force.',
  },
  keywords: '带厚 初始卷径',
  angle: 106,
  controls: [range('簧带厚度', 0.037, 0.08, 0.001, 0.055), range('初始卷径', 1.5, 2.12, 0.02, 1.8)],
  build(g, [thick, start]) {
    panel(g, 7.681, 3.1)
    const x = -2.15,
      R = start / 2
    const roll = drum(g, iron, x, 0, 0.188, R, 0.32)
    const strip = box(g, bright, 0, 0, 0.181, 1, thick, 0.306, 0)
    const tab = group(g)
    box(tab, orange, 0, 0, 0.188, 0.441, 0.419, 0.321)
    stud(tab, 0, 0, 0.355, 0.102)
    const helix = ribbon(roll, brass, 0.18, 0.018, 0.021, 175)
    helix.bend(s => xy(0, 0, 0.39 * R + 0.42 * R * s, TAU * 4 * s))
    return rig(
      (t, u) => {
        const distance = u * 3.91,
          r = sqrt(R * R - (distance * thick) / PI)
        roll.scale.set(r / R, r / R, 1)
        roll.rotation.z = (-(R - r) * TAU) / thick
        const d = 1.182 + distance
        strip.position.set(x + d / 2, r + thick / 2 + 0.012, 0.181)
        strip.scale.x = d
        tab.position.set(x + d + 0.236, strip.position.y, 0)
      },
      tag('卷簧', roll, 0, 0, 0.274, -1),
      tag('拉头', tab, 0, 0.109, 0.373)
    )
  },
})
