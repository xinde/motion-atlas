import {
  model,
  range,
  rodX,
  group,
  box,
  teal,
  orange,
  ring,
  PI,
  iron,
  dark,
  steel,
  polygon,
  bright,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { panel, copper, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 98,
  modern: true,
  cat: '夹持',
  facets: { motion: ['直线 → 直线', '往复 → 步进'], purpose: ['夹紧', '切削与成形'], scene: ['手动工具'] },
  title: '自动剥线钳',
  type: '直线 → 直线',
  desc: '一组夹口先固定线材，另一组切入外皮再沿轴向分离。',
  detail:
    '左边夹口先压紧绝缘层，右边刀口再接近导线芯，随后夹住切开的端部向右拉动。导线芯保留原位，切下的套管与刀架一起回程。剖面放大了两层材料的厚度。',
  english: {
    title: 'Self-adjusting wire stripper',
    summary: 'A pair of jaws holds the cable while a second pair strips its end.',
    detail:
      'The left jaws grip first. The right blades approach the core and move the separated insulation rightward. The conductor stays in place. Layer thickness is exaggerated.',
  },
  keywords: '夹持间距 分离行程',
  angle: 149,
  controls: [range('夹口间距', 0.53, 1.28, 0.03, 0.89), range('分离行程', 0.44, 1.42, 0.02, 1.08)],
  build(g, [spacing, pull]) {
    panel(g, 8.632, 3.676)
    const core = rodX(g, copper, -0.955, 0, 0.269, 0.128, 5.9)
    const sleeve = group(g)
    for (const s of [-1, 1]) {
      box(g, teal, -1.789, s * 0.224, 0.25, 4.155, 0.122, 0.427)
      box(sleeve, orange, 0.989, s * 0.224, 0.25, 1.341, 0.122, 0.427)
    }
    ring(g, teal, -3.779, 0, 0.269, 0.291, 0.158, 0.217, 0.007).rotation.y = PI / 2
    const sliders = [-1, 1].map(s => {
      const jaw = group(g, -spacing, 0, 0)
      box(jaw, iron, 0, s * 0.361, 0.229, 0.729, 0.706, 0.406)
      box(jaw, dark, 0, s * 0.093, 0.278, 0.767, 0.168, 0.527)
      const cutter = group(g)
      box(cutter, iron, 0.418, s * 0.477, 0.424, 0.363, 0.157, 0.136)
      box(cutter, steel, 0.798, s * 0.413, 0.203, 0.801, 0.628, 0.355)
      polygon(
        cutter,
        bright,
        [
          [0.115, s * 0.511],
          [0.411, s * 0.385],
          [0.279, s * -0.089],
        ],
        0.573,
        0.154
      )
      return { jaw, cutter, s }
    })
    return rig(
      (t, u) => {
        const hold = smooth(phase(u, 0, 0.263)),
          close = smooth(phase(u, 0.276, 0.537))
        const d = (sleeve.position.x = pull * smooth(phase(u, 0.553, 0.941)))
        for (const { jaw, cutter, s } of sliders) {
          jaw.position.y = s * (0.309 + 0.644 * (1 - hold))
          cutter.position.set(d, s * (0.224 + 0.746 * (1 - close)), 0)
        }
      },
      tag('导线芯', core, 0, 0.134, 1.789),
      tag('夹线口', sliders[0].jaw, 0, -0.095, 0.544, -1),
      tag('剥离刀口', sliders[1].cutter, 0.275, 0.232, 0.659)
    )
  },
})
