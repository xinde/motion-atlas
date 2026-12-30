import {
  model,
  range,
  box,
  steel,
  group,
  orange,
  teal,
  iron,
  floor,
  smooth,
  phase,
  mix,
  tag,
} from '../lib/solid.js'
import { panel, stud, copper, ceramic, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 109,
  modern: true,
  cat: '间歇',
  facets: {
    motion: ['往复 → 步进', '直线 → 直线'],
    purpose: ['进给', '导向与支承'],
    scene: ['微机电', '机器人'],
    also: ['夹持'],
  },
  title: '压电尺蠖直线平台',
  type: '往复 → 步进',
  desc: '两端夹具交替抓住导轨，中间伸缩元件逐步推移平台。',
  detail:
    '后夹足先抓住导轨，中间压电叠堆伸长，前夹足随之前行。两足换手后叠堆缩回，后足跟进。每次换手保留短暂的双侧夹紧，反向半周沿原步序退回。',
  english: {
    title: 'Inchworm stage',
    summary: 'Two clamps alternate gripping a rail to advance in small steps.',
    detail:
      'With the rear foot anchored the piezo stack extends. The front foot grips before the rear releases, allowing retraction to pull the rear foot forward. The return half-cycle reverses the sequence.',
  },
  keywords: '伸缩量 夹紧相位',
  angle: 84,
  controls: [range('单步伸长量', 0.15, 0.46, 0.01, 0.32), range('夹紧相位', 0.07, 0.17, 0.01, 0.12)],
  build(g, [stroke, delay]) {
    panel(g, 8.213, 3.417)
    box(g, steel, 0, 0, 0.18, 7.576, 0.321, 0.327)
    const feet = [-1, 1].map(s => {
      const o = group(g)
      const jaws = []
      for (const k of [-1, 1]) jaws.push([k, box(o, s < 0 ? orange : teal, 0, 0, 0.189, 0.598, 0.537, 0.311)])
      box(o, iron, 0, 0, 0.459, 0.309, 1.64, 0.174)
      stud(o, 0, 0, 0.567, 0.091)
      return { o, jaws }
    })
    const layers = Array.from({ length: 15 }, (_, i) =>
      box(g, i % 2 ? copper : ceramic, 0, 0, 0.477, 0.09, 0.529, 0.209, 0.012)
    )
    return rig(
      (t, u) => {
        const step = 4 * u,
          k = floor(step),
          f = step - k
        const start = (k - 2) * stroke
        const front = smooth(phase(f, delay, 0.421)),
          rear = smooth(phase(f, 0.5 + delay, 0.928))
        const x = start - 0.977 + stroke * rear,
          X = start + 0.977 + stroke * front
        const grips = [
          smooth(phase(f, 0.504, 0.5 + delay)) - smooth(phase(f, 0.931, 0.999)),
          smooth(phase(f, 0, delay)) - smooth(phase(f, 0.426, 0.493)),
        ]
        feet.forEach(({ o, jaws }, i) => {
          o.position.x = i ? X : x
          for (const [s, j] of jaws) j.position.y = s * (0.446 + 0.177 * grips[i])
        })
        layers.forEach((o, i) => {
          o.position.x = mix(x + 0.177, X - 0.177, (i + 0.5) / 15)
          o.scale.x = (X - x - 0.371) / (15 * 0.09)
        })
      },
      tag('后夹足', feet[0].o, 0, 0.465, 0.489, -1),
      tag('前夹足', feet[1].o, 0, 0.474, 0.506),
      tag('压电叠堆', layers[8], 0, 0, 0.14, 1, 1)
    )
  },
})
