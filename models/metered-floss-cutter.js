import {
  model,
  range,
  iron,
  orange,
  box,
  teal,
  dark,
  group,
  polygon,
  bright,
  paint,
  disc,
  brass,
  xy,
  ring,
  steel,
  glass,
  min,
  place,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { panel, drum, span, ceramic, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 160,
  modern: true,
  cat: '间歇',
  facets: {
    motion: ['直线 → 旋转', '触发 → 启停'],
    purpose: ['计数与测量', '切削与成形'],
    scene: ['清洁护理'],
  },
  title: '牙线盒定长切断器',
  type: '直线 → 旋转',
  desc: '拉线带动计长轮，达到预设长度后压线器和切片依次动作。',
  detail:
    '牙线拖动计长轮转过与线长成比例的角度。轮上凸点接近标记后，压块先固定线材，切片随后从外侧落下。回程用于重放这段送线和切断的先后关系。',
  english: {
    title: 'Metered floss cutter',
    summary: 'A measuring wheel sets the length before the clamp and cutter act.',
    detail:
      'The wheel turns in proportion to the floss drawn. At the trip mark a clamp holds the strand before the blade descends across its face. The return stroke replays the sequence.',
  },
  keywords: '计长轮直径 触发位置',
  angle: 136,
  controls: [range('计长轮直径', 0.98, 1.6, 0.02, 1.3), range('触发位置', 0.49, 0.82, 0.01, 0.7)],
  build(g, [diameter, trigger]) {
    panel(g, 8.591, 3.968)
    const r = diameter / 2,
      x = -1.296
    const spool = drum(g, iron, -3.004, -0.131, 0.181, 0.783, 0.316)
    const meter = drum(g, orange, x, 0.612 - r, 0.181, r, 0.313)
    const strand = span(g, ceramic, 0.197, 0.062, 0.124)
    const shoe = box(g, teal, 0.442, 0, 0.225, 0.543, 0.423, 0.41)
    box(g, dark, 0.442, 0.486, 0.216, 0.68, 0.203, 0.387)
    const edge = group(g, 1.279, 0, 0.562)
    polygon(
      edge,
      bright,
      [
        [-0.229, -0.211],
        [0.227, 0.015],
        [0.227, 0.581],
        [-0.229, 0.581],
      ],
      0,
      0.147
    )
    box(edge, iron, 0, 0.632, 0, 0.53, 0.289, 0.179)
    box(g, paint, 1.274, 0.382, 0.154, 0.622, 0.354, 0.272)
    const pointer = disc(g, brass, 0, 0, 0.404, 0.074, 0.083)
    const length = 3.799 * trigger
    const stop = xy(x, 0.612 - r, r * 0.734, -length / r)
    ring(g, steel, ...stop, 0.503, 0.076, 0.059, 0.004)
    disc(g, glass, x, 0.612 - r, 0.468, r * 0.933, 0.021)
    disc(g, iron, x, 0.612 - r, 0.45, 0.135, 0.04)
    for (const z of [0.951, 1.607]) box(g, steel, z, 1.324, 0.262, 0.109, 1.041, 0.471)
    return rig(
      (t, u) => {
        const d = min(u, trigger) * 3.799
        spool.rotation.z = -d / 0.837
        meter.rotation.z = -d / r
        place(pointer, xy(x, 0.612 - r, r * 0.734, -d / r))
        strand.between(-3.003, 0.706, 0.651 + d, 0.706)
        shoe.position.y = 1.421 - 0.449 * smooth(phase(u, trigger, trigger + 0.071))
        edge.position.y = 1.026 - 0.734 * smooth(phase(u, trigger + 0.078, 1))
      },
      tag('计长轮', meter, 0.191, 0, 0.228, -1),
      tag('压线块', shoe, 0, 0, 0.224),
      tag('切片', edge, 0, 0.127, 0.113)
    )
  },
})
