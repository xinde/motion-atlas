import {
  cos,
  model,
  range,
  group,
  bench,
  box,
  rodY,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { flow } from '../lib/flow.js'
import { barrel, bandY, diaphragm } from '../lib/pumps.js'

export default model({
  refs: [477],
  cat: '配气',
  facets: {
    motion: ['状态变化 → 位移', '触发 → 启停'],
    purpose: ['配气与控流'],
    scene: ['管道系统', '发动机'],
  },
  title: '膜盒式疏水阀',
  type: '感温膨胀 → 自动关阀',
  desc: '蒸汽到达时，密封膜盒受热鼓起，推动阀芯关闭。凝结水聚集使膜盒冷却，阀芯下移排水。',
  detail:
    '沿剖面看阀芯肩部和上方阀座之间的间隙。膜盒下表面抵在固定桥架上，膨胀时盒体向上移动。示例放大形变，用相位表示冷热交替。',
  english: {
    title: 'Diaphragm steam trap',
    summary:
      'Steam heats a sealed capsule, which expands and closes the valve. Condensate cools it, opening the drain.',
    detail:
      'Look at the gap between the valve shoulder and the seat above it. The capsule rests against a fixed bridge, so it rises as it expands. The model magnifies the deflection and uses phase to alternate heating and cooling.',
  },
  controls: [range('冷态阀隙', 0.115, 0.355, 0.003, 0.232), range('膜盒直径', 1.111, 1.747, 0.003, 1.51)],

  build(g, [gap, D]) {
    const h = -2.367
    bench(g, h, 4.221, 3.26)
    barrel(g, 0, 0, 0, 1.114, 2.221)
    bandY(g, iron, 0, 1.154, 0, 1.278, 0.342, 0.184)
    bandY(g, brass, 0, 0.994, 0, 0.627, 0.279, 0.146)
    bandY(g, dark, 0, 1.886, 0, 0.459, 0.334, 1.298)
    bandY(g, dark, 0, -1.159, 0, 1.232, 0.27, 0.188)
    bandY(g, iron, 0, -1.764, 0, 0.366, 0.254, 1.047)
    for (const i of [-1, 1]) box(g, paint, i * 0.788, (h - 1.216) / 2, 0, 0.268, -1.201 - h, 0.388)
    box(g, iron, 0, -0.931, 0, 2.25, 0.159, 0.326)
    const p = group(g)
    rodY(p, steel, 0, 0.731, 0, 0.408, 0.134)
    rodY(p, orange, 0, 0.387, 0, 0.193, 1.647)
    rodY(p, brass, 0, -0.314, 0, D / 2, 0.351)
    const film = diaphragm(p, 0, -0.491, 0, D / 2, orange, 0.11)
    rodY(g, steel, 0, -0.837, 0, 0.109, 0.103)
    const stream = flow(
      g,
      [
        [0.277, 1.781, 0],
        [0.282, 0.883, 0],
        [0.949, 0.527, 0],
        [0.934, -0.822, 0.165],
        [0.145, -1.131, 0.21],
        [0, -2.266, 0.132],
      ],
      { count: 17 }
    )
    return {
      move(t) {
        const u = 0.5 - 0.5 * cos(t)
        p.position.y = 0.121 - gap * u
        film.lift(-0.786 + 0.491 - p.position.y)
        stream(t * 3, u > 0.187)
      },
      labels: [tag('阀座', g, 0.554, 0.984, 0.258), tag('感温膜盒', p, -D * 0.365, -0.314, 0.373, -1)],
    }
  },
})
