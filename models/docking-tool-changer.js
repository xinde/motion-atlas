import {
  model,
  range,
  group,
  box,
  steel,
  dark,
  polygon,
  orange,
  iron,
  teal,
  brass,
  paint,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { panel, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 114,
  modern: true,
  cat: '夹持',
  facets: {
    motion: ['直线 → 直线', '触发 → 启停'],
    purpose: ['锁定与释放', '导向与支承'],
    scene: ['增材制造', '机器人'],
  },
  title: '自动换喷头工具座',
  type: '直线 → 直线',
  desc: '移动头进入导向槽，楔销拉紧定位面，退回时把工具留在停靠站。',
  detail:
    '移动座在进站前先沿斜导向面校正高度。楔销到位后把工具拉向定位面，回程先松销再撤出移动头，喷头由停靠架承接。',
  english: {
    title: 'Docking tool changer',
    summary: 'A wedge locks a tool after the carriage aligns with its dock.',
    detail:
      'Lead-in guides correct the entry height before the wedge draws the tool toward the mating face. On release the dock retains the nozzle as the carriage withdraws.',
  },
  keywords: '进站偏差 拉紧行程',
  angle: 116,
  controls: [range('进站偏差', -0.28, 0.28, 0.02, 0.16), range('拉紧行程', 0.29, 0.67, 0.02, 0.53)],
  build(g, [offset, pull]) {
    panel(g, 7.052, 4.331)
    const head = group(g),
      tool = group(g)
    box(head, steel, -0.719, 0, 0.238, 1.307, 1.961, 0.439)
    for (const s of [-1, 1]) box(head, dark, 0.107, s * 0.62, 0.212, 0.449, 0.367, 0.392)
    const pin = group(head)
    polygon(
      pin,
      orange,
      [
        [0.124, 0.089],
        [0.433, 0.237],
        [0.433, 1.096],
        [0.124, 1.096],
      ],
      0.713,
      0.172
    )
    box(head, iron, -0.119, 0.799, 0.307, 0.795, 0.872, 0.576)
    box(tool, teal, 0.911, 0, 0.214, 0.977, 1.115, 0.383)
    box(tool, brass, 0.706, -0.842, 0.233, 0.396, 0.58, 0.374)
    polygon(
      tool,
      brass,
      [
        [0.528, -1.127],
        [0.884, -1.127],
        [0.704, -1.519],
      ],
      0.252,
      0.311
    )
    box(tool, iron, 0.438, 0, 0.3, 0.691, 0.558, 0.556)
    for (const s of [-1, 1]) box(g, iron, 1.971, s * 0.573, 0.177, 0.727, 0.327, 0.307)
    box(g, paint, 2.361, 0, 0.241, 0.357, 2.222, 0.434)
    box(g, brass, 1.767, 0, 0.186, 0.389, 0.838, 0.326)
    return rig(
      (t, u) => {
        const enter = smooth(phase(u, 0, 0.647)),
          seat = smooth(phase(u, 0.667, 0.968))
        head.position.set(-1.881 * (1 - enter), offset * (1 - smooth(phase(u, 0.29, 0.584))), 0)
        pin.position.y = 0.207 - pull * seat
        tool.position.x = 0.119 * (1 - seat)
      },
      tag('拉紧楔销', pin, 0.245, 0.615, 0.701),
      tag('停靠喷头', tool, 0.708, -0.913, 0.428, 1, 1),
      tag('移动座', head, -0.658, 0.089, 0.476, -1)
    )
  },
})
