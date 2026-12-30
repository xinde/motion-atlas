import {
  model,
  range,
  bench,
  box,
  iron,
  rodY,
  glass,
  teal,
  steel,
  group,
  orange,
  paint,
  PI,
  sector,
  brass,
  TAU,
  asin,
  min,
  smooth,
  phase,
  sin,
  max,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 115,
  modern: true,
  cat: '联轴器',
  facets: {
    motion: ['旋转 → 旋转', '触发 → 启停'],
    purpose: ['离合', '锁定与释放'],
    scene: ['包装设备'],
    also: ['电磁'],
  },
  title: '拧盖机限扭磁耦合',
  type: '旋转 → 旋转',
  desc: '同轴磁环由相位差传扭，瓶盖受阻后两圈相对滑过。',
  detail:
    '上下磁环之间有空气间隙。轻载时两侧以有限相位差一起转动，盖子受阻后输出减慢，驱动端越过相邻磁极。滑移阈值采用相对量，颜色代表交替磁极。',
  english: {
    title: 'Magnetic capping clutch',
    summary: 'Two magnetic rings transmit torque across an air gap.',
    detail:
      'At light load the rings turn together with a phase lag. Once the cap resists, the input slips past the alternating poles. The torque limit is relative.',
  },
  keywords: '极对数 负载扭矩',
  angle: 154,
  controls: [range('磁极对数', 3, 8, 1, 5), range('相对负载', 0.25, 1.25, 0.05, 0.85)],
  build(g, [pairs, load]) {
    bench(g, -2.729, 5.695, 4.371)
    pillar(g, 0, -2.729, 2.133, -1.795, 0.674, 0.541)
    box(g, iron, 0, 2.247, -0.792, 0.574, 0.236, 2.331)
    rodY(g, glass, 0, -1.852, 0, 0.916, 1.688)
    rodY(g, teal, 0, -1.767, 0, 0.929, 0.745)
    rodY(g, steel, 0, -0.801, 0, 0.439, 0.456)
    const drive = group(g),
      cap = group(g)
    rodY(drive, iron, 0, 1.483, 0, 0.289, 1.246)
    rodY(cap, orange, 0, -0.398, 0, 0.579, 0.284)
    for (const [s, o] of [
      [-1, cap],
      [1, drive],
    ]) {
      rodY(o, paint, 0, 0.285 + s * 0.468, 0, 1.309, 0.146)
      for (let i = 0; i < 2 * pairs; i++) {
        const a = (i * PI) / pairs
        sector(
          o,
          (i % 2 ? 1 : -1) === s ? teal : orange,
          0,
          0.285 + s * 0.218,
          0,
          1.262,
          0.563,
          a + 0.029,
          a + PI / pairs - 0.029,
          0.309
        ).rotation.x = -PI / 2
      }
      rodY(o, brass, 1.166, 0.285 + s * 0.551, 0, 0.088, 0.062)
    }
    return rig(
      (t, u) => {
        const angle = (drive.rotation.y = TAU * 1.614 * u)
        const seat = 0.864 - 0.517 * load
        const limit = TAU * 1.614 * seat
        const lag = asin(min(1, load)) / pairs
        cap.rotation.y =
          min(angle, limit) -
          lag * smooth(phase(u, 0, seat)) +
          (0.105 * sin(max(0, angle - limit) * pairs)) / pairs
      },
      tag('驱动磁环', drive, 0.933, 0.654, 0.768),
      tag('从动磁环', cap, -0.884, 0.011, 0.632, -1),
      tag('瓶盖', cap, 0.403, -0.406, 0.488, 1, 1)
    )
  },
})
