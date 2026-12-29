import {
  PI,
  TAU,
  cos,
  bench,
  group,
  pulley,
  ring,
  box,
  rodX,
  tag,
  pin,
  model,
  range,
  pick,
  round,
  paint,
  orange,
  brass,
  iron,
  steel,
} from '../lib/solid.js'
import { beats } from '../lib/clockwork.js'
import { gearbox } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'

export default model({
  refs: [234, 298, 299, 302],
  cat: '擒纵',
  facets: {
    motion: ['往复 → 步进', '摆动 → 摆动'],
    purpose: ['计时', '锁定与释放'],
    scene: ['钟表'],
    also: ['钟表'],
  },
  title: '冠轮擒纵机构',
  type: '摆轴往复 → 逐齿释放',
  desc: '两片止动片装在横轴两侧，交替进入冠轮的齿隙。横轴每完整摆动一次，冠轮前进一齿。',
  detail:
    '奇数齿的冠轮在直径两端刚好错开半齿。原书的古式擒纵有不同的摆轴和配重形式，这里集中展示冠齿与两片止动片的交替关系。附加轮系和传动比已简化。',
  english: {
    title: 'Verge escapement',
    summary:
      'Two pallets on opposite sides of a shaft take turns catching the crown wheel. Each oscillation releases one tooth.',
    detail:
      'An odd tooth count puts the teeth at opposite ends of a diameter half a pitch out of step. The early designs in the book vary the balance staff and weights. This model focuses on the two pallets engaging in turn, with the rest of the gear train and ratios simplified.',
    aliases: {
      234: 'Crown wheel escapement',
      298: 'Early balance escapement',
      299: 'Twin pallet verge',
      302: 'Weighted verge',
    },
    keywords: 'clock|watch|pallets',
  },
  controls: [range('冠齿数', 7, 13, 2, 9, ' 齿'), pick('摆轴形式', ['长摆轴', '摆轮', '短叉', '双配重'])],
  aliases: { 234: '冠轮擒纵', 298: '古式摆轮擒纵', 299: '古式双片擒纵', 302: '双配重冠轮擒纵' },
  presets: { 298: [11, 1], 299: [7, 2], 302: [9, 3] },
  keywords: '钟表 擒纵叉',
  build(g, [n, k]) {
    const R = 1.574,
      h = -1.852,
      y = 0.987
    bench(g, h, 7.571, 4.114)
    const axis = gearbox(g)
    pin(axis, 0, 0, h, 0.154)
    ring(axis, paint, 0, 0, -1.179, 0.349, 0.123, 1.27)
    const wheel = pulley(axis, 0, 0, -0.224, R + 0.154, iron, 0.264, 5)
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n
      const block = group(wheel)
      block.rotation.z = a
      box(block, brass, R, 0, 0.301, 0.283, 0.102, 0.418, 0.012)
    }
    const cross = group(g, 0, y, 0)
    rodX(cross, steel, 0, 0, 0, 0.104, 6.119)
    for (const i of [-1, 1]) {
      bearing(g, i * 2.431, y, h)
      const limb = group(cross, i * R)
      limb.rotation.x = i * 0.793
      box(limb, orange, 0, -0.423, 0, 0.151, 0.647, 0.074, 0.016)
      rodX(limb, iron, 0, 0, 0, 0.18, 0.297)
    }
    if (k === 1) ring(cross, steel, 2.887, 0, 0, 0.813, 0.129, 0.199).rotation.y = PI / 2
    if (k === 1 || k === 3) {
      box(cross, iron, 2.886, 0, 0, 0.166, 2.248, 0.129)
      for (const i of [-1, 1]) rodX(cross, brass, 2.886, i * 1.067, 0, 0.23, 0.234)
    } else {
      box(cross, k === 2 ? brass : steel, 2.968, 0, 0, 0.109, k === 2 ? 0.936 : 2.365, 0.153)
      rodX(cross, orange, 2.968, k === 2 ? -0.483 : -1.187, 0, 0.187, 0.165)
    }
    return {
      move(t) {
        cross.rotation.x = 0.793 * cos(t)
        wheel.rotation.z = beats(t, n, 0, 0.073)
      },
      labels: [tag('摆轴', cross, 2.1, 0, 0.111), tag('冠轮', wheel, -1.367, 0, 0.393, -1, 1)],
      metric: '每拍前进 ' + round(180 / n, 2) + '°',
    }
  },
})
