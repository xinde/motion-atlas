import {
  PI,
  TAU,
  sin,
  cos,
  asin,
  min,
  round,
  pick,
  model,
  group,
  bench,
  post,
  bore,
  box,
  ring,
  disc,
  bolt,
  tag,
  orange,
  brass,
  iron,
  steel,
  dark,
} from '../lib/solid.js'
import { gear, rack, meshAngle } from '../lib/gears.js'

export default model({
  refs: [114, 199, 115],
  cat: '齿轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动', '换向'], scene: ['机床', '自动化'] },
  title: '双面齿条框',
  type: '齿轮转动 → 齿框往复',
  desc: '一对齿条刚性连接。缺齿轮交替驱动上下两侧，或者用两只相互啮合的齿轮共同推动齿框。',
  detail:
    '切换到双轮，两只轮等大、方向相反，因此上下两条齿条需要同向同速。选缺齿轮时，工作齿只留在半圈以内。图 199 的灯笼轮用圆柱销替代凸齿，交接时保留避让间隙。',
  english: {
    title: 'Double-sided rack',
    summary:
      'Two racks form a rigid frame. Drive them alternately with one toothed sector or together with two meshing gears.',
    detail:
      'The two equal gears turn in opposite directions, moving both racks at the same speed in the same direction. The single gear carries teeth over at most half a turn. In Fig. 199 a lantern pinion uses cylindrical pins as teeth, with clearance for the handoff.',
    aliases: { 114: 'Sector and twin racks', 115: 'Twin pinion rack frame', 199: 'Lantern pinion rack' },
  },
  controls: [pick('传动方式', ['缺齿轮', '半周销齿', '双轮']), pick('分度圆', ['16 齿', '20 齿', '24 齿'])],
  aliases: { 114: '缺齿轮双齿条', 199: '灯笼轮双齿条', 115: '双轮双齿条框' },
  presets: { 199: [1, 1], 115: [2, 0] },
  build(g, [mode, size]) {
    const n = 16 + size * 4,
      R = mode === 2 ? 0.814 : 1.018,
      m = (2 * R) / n,
      p = m * PI
    const height = mode === 2 ? 2 * R : R,
      h = -height - 1.121,
      W = mode === 2 ? 5.513 : 6.458
    bench(g, h, 8.127, 3.118)
    const carriage = group(g),
      N = mode === 2 ? n : 2 * Math.ceil(n * 0.375)
    for (const i of [-1, 1]) {
      const row = rack(carriage, i > 0 && mode === 2 ? -p / 2 : 0, i * height, 0, N, m, steel, 0.435, 0.231)
      if (i > 0) row.rotation.z = PI
      box(carriage, iron, 0, i * (height + 0.353), 0, W, 0.193, 0.412)
      box(carriage, iron, (i * W) / 2, 0, 0, 0.248, 2 * height + 0.715, 0.412)
      box(g, dark, i * 1.261, h + 0.207, 0, 0.559, 0.414, 0.638)
      disc(g, brass, i * 1.261, h + 0.483, 0, 0.183, 0.563)
      bolt(g, i * 1.261, h + 0.483, 0.289, 0.066)
    }
    const wheels = []
    for (const i of mode === 2 ? [-1, 1] : [0]) {
      post(g, 0, i * R, h, -0.877, 0.419)
      const cut = j => mode === 2 || min(j, n - j) < n / 4 - 1
      if (mode === 1) {
        const w = group(g)
        for (const z of [-0.32, 0.32]) ring(w, z < 0 ? iron : orange, 0, 0, z, R + 0.077, bore, 0.125, 0.013)
        for (let j = 0; j < n; j++)
          if (cut(j)) disc(w, brass, R * cos((j * TAU) / n), R * sin((j * TAU) / n), 0, m * 0.373, 0.547)
        for (let j = 0; j < n; j++)
          if (cut(j)) disc(w, dark, R * cos((j * TAU) / n), R * sin((j * TAU) / n), 0.397, 0.043, 0.032, 16)
        wheels.push(w)
      } else wheels.push(gear(g, 0, i * R, 0, n, m, i === 1 ? iron : orange, { cut, window: 0 }))
    }
    return {
      move(t) {
        const u = mode === 2 ? 1.321 * sin(t) : asin(sin(t))
        wheels[0].rotation.z = -PI / 2 + (mode === 2 ? u : t)
        if (mode === 2) wheels[1].rotation.z = meshAngle(wheels[0].rotation.z, n, n, PI / 2)
        carriage.position.x = u * R
      },
      labels: [tag('齿框', carriage, -1.724, height + 0.281, 0.218, -1), tag('主动轮', wheels[0], 0, 0, 0.448)],
      metric: '行程 ' + round(R * (mode === 2 ? 2.642 : PI)),
    }
  },
})
