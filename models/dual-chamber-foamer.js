import {
  model,
  range,
  group,
  box,
  dark,
  teal,
  steel,
  orange,
  brass,
  water,
  bright,
  sin,
  tag,
} from '../lib/solid.js'
import { panel, rig } from '../lib/assemblies/exhibit.js'
import { visual, vapor, flow, bubbles } from '../lib/flow.js'

export default model({
  refs: [],
  project: 154,
  modern: true,
  cat: '容积机械',
  facets: {
    motion: ['机械运动 → 流体', '直线 → 直线'],
    purpose: ['计数与测量', '运动合成'],
    scene: ['清洁护理', '包装设备'],
  },
  title: '按压式泡沫瓶',
  type: '机械运动 → 流体',
  desc: '同一按头压动空气和液体两个计量腔，观察两路汇合。',
  detail:
    '剖面中两只柱塞共享按头，行程相同而每次排量随直径平方改变。回程分别补入空气和液体，压下时两路流体在出口附近通过网片混合。',
  english: {
    title: 'Dual-chamber foamer',
    summary: 'One pump head meters air and liquid into a foaming screen.',
    detail:
      'The two pistons have equal travel. Displacement follows the square of each diameter. Air and liquid refill separately, then converge at the screen during the downstroke.',
  },
  keywords: '两腔直径比 按压行程',
  angle: 102,
  controls: [range('气液腔径比', 1.45, 2.55, 0.05, 1.95), range('按压行程', 0.73, 1.58, 0.01, 1.28)],
  build(g, [ratio, stroke]) {
    panel(g, 6.083, 6.354)
    const head = group(g)
    box(head, dark, 0, 2.674, 0.261, 3.538, 0.431, 0.469)
    box(head, teal, 1.829, 2.788, 0.231, 1.954, 0.208, 0.393)
    const cylinders = [
      [-0.971, 0.377 * ratio],
      [1.033, 0.377],
    ].map(([x, r], i) => {
      for (const s of [-1, 1]) box(g, steel, x + s * (r + 0.094), -0.651, 0.197, 0.137, 2.945, 0.338)
      box(g, dark, x, -2.161, 0.192, 2 * r + 0.237, 0.169, 0.329)
      box(head, orange, x, 0.583, 0.202, 2 * r - 0.028, 0.168, 0.326)
      box(head, brass, x, 1.567, 0.171, 0.179, 1.832, 0.249)
      const fill = visual(box(g, i ? water : vapor, x, -1, 0.211, 2 * r, 1, 0.273))
      const path = [
        [x, 0.582, 0.432],
        [x, 2.284, 0.53],
        [1.372, 2.694, 0.551],
        [2.59, 2.793, 0.542],
      ]
      const stream = flow(head, path, { m: i ? bubbles : vapor, r: i ? 0.071 : 0.081 })
      return { fill, stream }
    })
    for (let i = 0; i < 4; i++) box(head, bright, 2.421 + i * 0.103, 2.791, 0.459, 0.038, 0.244, 0.064)
    const foam = flow(
      head,
      [
        [2.776, 2.849, 0.376],
        [2.949, 2.728, 0.43],
        [2.921, 2.068, 0.421],
      ],
      { m: bubbles, r: 0.092 }
    )
    return rig(
      (t, u) => {
        const lift = (head.position.y = -stroke * u)
        cylinders.forEach(({ fill, stream }) => {
          fill.scale.y = 2.527 + lift
          fill.position.y = -2.034 + fill.scale.y / 2
          stream(t * 4, sin(t) > 0.03)
        })
        foam(t * 6, sin(t) > 0.17)
      },
      tag('空气活塞', head, -0.971, 0.623, 0.392, -1),
      tag('液体活塞', head, 1.033, 0.512, 0.387, 1, 1),
      tag('起泡网', head, 2.568, 2.819, 0.495)
    )
  },
})
