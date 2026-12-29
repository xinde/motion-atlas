import {
  model,
  pick,
  range,
  tag,
  bench,
  group,
  ring,
  disc,
  pin,
  arm,
  pulley,
  bore,
  orange,
  steel,
  brass,
  iron,
  bright,
} from '../lib/solid.js'
import { lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'
import { band } from '../lib/bands.js'

export default model({
  refs: [361],
  cat: '离合',
  facets: {
    motion: ['旋转 → 旋转', '触发 → 启停'],
    purpose: ['离合', '动力传递'],
    scene: ['机床', '工业传动'],
    also: ['带传动'],
  },
  title: '带轮拨销离合',
  type: '横移带轮 → 动力通断',
  desc: '横向移动下带轮，把轮侧的拨销推到轴上拨销的路径内，两根销相抵才会传力。',
  detail:
    '从俯视图对比销在接合与分离时所处的深度。皮带一直在转，分离时下带轮空转而轴端的输出臂保持静止。切换时省略重新对相的碰撞过程。',
  english: {
    title: 'Pulley pin clutch',
    summary:
      'Slide the lower pulley until its pin meets the pin on the shaft. Contact between them transmits torque.',
    detail:
      'Use the top view to compare the axial positions of the pins. The belt runs continuously. With the pins apart, the lower pulley spins freely and the output arm stands still. The model omits the impact when the pins reengage.',
  },
  controls: [pick('拨销位置', ['接合', '分离']), range('下轮半径', 0.784, 1.198, 0.003, 0.958)],

  build(g, [k, R]) {
    const h = -2.768,
      y = -1.086,
      Y = 1.383
    bench(g, h, 6.894, 3.75)
    for (const x of [-2.496, 2.496]) {
      bearing(g, x, y, h)
      bearing(g, x, Y, y + 0.254)
    }
    const ax = lateral(g)
    for (const v of [y, Y]) pin(ax, 0, v, -3.105, 3.141)
    const z = k ? -1.07 : -0.45
    const inWheel = pulley(ax, 0, Y, z, 0.809, orange, 0.49, 6)
    const idle = pulley(ax, 0, y, z, R, iron, 0.446, 5)
    band(
      ax,
      [
        [0, y, R],
        [0, Y, 0.809],
      ],
      z,
      0.312
    )
    disc(idle, brass, 0.555, 0, 0.43, 0.084, 0.441)
    const output = group(ax, 0, y, 0)
    arm(output, steel, 0.582, 0.511, 0.173, 0.13, { holes: [[0, 0, bore]], flat: true, bush: false })
    disc(output, orange, 0.555, 0, 0.294, 0.087, 0.383)
    pulley(output, 0, 0, 1.807, 1.255, iron, 0.266, 6)
    ring(output, bright, 0, 0, 1.053, 0.16, bore, 1.548)
    return {
      move(t) {
        inWheel.rotation.z = t
        idle.rotation.z = (t * 0.809) / R
        output.rotation.z = k ? 0 : idle.rotation.z + 0.315
      },
      labels: [tag('输入轮', inWheel, 0, 0, 0.361, -1), tag('输出轮', output, 0, 0, 2.014)],
      metric: k ? '带轮空转' : '传动已接合',
    }
  },
})
