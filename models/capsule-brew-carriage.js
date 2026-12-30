import {
  model,
  range,
  orange,
  disc,
  steel,
  group,
  box,
  polygon,
  bright,
  iron,
  dark,
  brass,
  paint,
  mod,
  TAU,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { panel, blade, stud, copper, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 26,
  modern: true,
  cat: '连杆',
  facets: { motion: ['摆动 → 摆动', '直线 → 直线'], purpose: ['夹紧', '分离与分拣'], scene: ['家用电器'] },
  title: '胶囊咖啡机穿刺仓',
  type: '摆动 → 摆动',
  desc: '上盖闭合时压紧胶囊并带动穿刺座，打开时翻落空壳。',
  detail:
    '手柄压下时，压头合拢，穿刺座随后靠近胶囊顶面的预留口。回程先退针再开盖，托座最后翻转，带动胶囊滑向出口。模型截取翻落起始阶段。',
  english: {
    title: 'Capsule brew carriage',
    summary: 'A handle clamps the capsule before the piercer advances.',
    detail:
      'On the return stroke the piercer retracts first. The lid then opens and the cradle tips, starting to slide the capsule toward the outlet. The lid has a cutaway at the piercing point.',
  },
  keywords: '仓深 顶出点',
  angle: 233,
  controls: [range('冲煮仓深度', 0.66, 1.18, 0.02, 0.94), range('顶出相位', 0.52, 0.75, 0.01, 0.64)],
  build(g, [depth, tip]) {
    panel(g, 5.892, 4.881)
    const handle = blade(g, orange, -1.348, 1.043, 0.739, 3.333, 0.267, 0.24)
    disc(g, steel, -1.348, 1.043, 0.316, 0.177, 0.584)
    const cup = group(g, -0.93, -0.931, 0.176)
    box(cup, steel, 0.923, -0.085, 0, 1.998, 0.151, 0.316)
    stud(g, -0.93, -0.931, 0.351, 0.126)
    const shell = group(cup, 0.924, 0, 0)
    polygon(
      shell,
      copper,
      [
        [-0.502, 0.015],
        [0.502, 0.015],
        [0.756, depth],
        [-0.756, depth],
      ],
      0,
      0.286
    )
    box(shell, bright, 0, depth + 0.057, 0, 1.872, 0.083, 0.299)
    const lid = group(g, 0, 0, 0.222)
    for (const s of [-1, 1]) box(lid, iron, s * 0.575, 0.124, 0, 0.921, 0.235, 0.398)
    box(g, steel, 0, depth + 0.076, 0.208, 0.157, 1.583, 0.382, 0.018)
    const punch = group(g, 0, 0, 0.508)
    box(punch, dark, 0, 0.322, 0, 1.126, 0.14, 0.118)
    box(punch, brass, 0, 0.014, 0, 0.131, 0.505, 0.138)
    for (const x of [-1.371, 1.913]) box(g, steel, x, 0.268, 0.162, 0.16, 1.701, 0.276)
    box(g, paint, 0.026, -2.216, 0.145, 3.981, 0.336, 0.235)
    return rig(
      t => {
        const v = mod(t) / TAU
        const clamp = smooth(phase(v, 0, 0.21)) - smooth(phase(v, 0.445, 0.551))
        const cut = smooth(phase(v, 0.215, 0.288)) - smooth(phase(v, 0.36, 0.439))
        const fall = smooth(phase(v, tip, tip + 0.116)) - smooth(phase(v, 0.873, 0.998))
        handle.rotation.z = 0.383 * (1 - clamp)
        lid.position.y = -0.785 + depth + 0.627 * (1 - clamp)
        punch.position.y = lid.position.y + 0.332 - 0.375 * cut
        cup.rotation.z = -0.429 * fall
        shell.position.x = 0.924 + fall * 0.511
      },
      tag('压盖', lid, 0.535, 0.161, 0.207),
      tag('穿刺座', punch, 0, 0.278, 0.089, -1),
      tag('胶囊托座', cup, 1.024, -0.089, 0.172, 1, 1)
    )
  },
})
