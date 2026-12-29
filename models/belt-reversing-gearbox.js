import { bearing, trio } from '../lib/transmission.js'
import {
  PI,
  model,
  range,
  pick,
  group,
  bench,
  pin,
  pulley,
  ring,
  rodY,
  box,
  tag,
  orange,
  iron,
  dark,
  brass,
  bore,
} from '../lib/solid.js'
import { band } from '../lib/bands.js'

export default model({
  refs: [7],
  cat: '带传动',
  facets: {
    motion: ['旋转 → 旋转', '触发 → 启停'],
    purpose: ['换向', '离合'],
    scene: ['机床', '工业传动'],
    also: ['齿轮'],
  },
  title: '移带换向箱',
  type: '移动皮带 → 正停反转',
  desc: '把皮带拨到左轮、中轮或右轮，观察立轴的转向。中轮空套在轴上，只随带转动。',
  detail:
    '两侧锥齿轮夹住同一只立轴齿轮。一侧连内轴，另一侧连套筒。皮带移到不同轮上，就能在不停输入轴的情况下切换方向。从侧面看，三个带轮分属不同的轴套。',
  english: {
    title: 'Belt reversing gearbox',
    summary:
      'Shift the belt to either side to reverse the vertical shaft. The loose center pulley gives neutral.',
    detail:
      'Two bevel gears flank the same gear on the vertical shaft. One connects to the inner shaft and the other to a sleeve. Shifting the belt reverses the output while the input keeps running. Turn to the side to see how each pulley mounts.',
  },
  controls: [pick('带轮位置', ['内轴', '空挡', '套筒']), range('皮带轮径比', 0.57, 1.28, 0.01, 0.82)],

  build(g, [k, ratio]) {
    const h = -1.48,
      x = -1.337,
      y = 0.066
    bench(g, h, 7.971, 3.54)
    const { turn, B, w, upright } = trio(g, 18, 0.105, { x, y })
    bearing(g, x - w - 0.527, y, h)
    bearing(g, 3.198, y, h)
    pin(B, 0, 0, -w - 0.977, 4.846)
    ring(B, brass, 0, 0, 1.997, 0.169, bore, 1.426, 0.01)
    const p = group(g, 1.734, y, 0)
    p.rotation.y = PI / 2
    const R = 0.695,
      d = 2.296
    const rolls = [-1, 0, 1].map(i =>
      pulley(p, 0, 0, i * 0.526, R, i ? iron : dark, 0.413, 4, i < 0 ? 0.183 : bore)
    )
    const top = pulley(p, 0, d, 0, R * ratio, orange, 1.617, 0)
    const a = k === 1 ? 0 : k === 0 ? 1 : -1
    band(
      p,
      [
        [0, 0, R],
        [0, d, R * ratio],
      ],
      a * 0.526,
      0.259
    )
    pin(p, 0, d, -0.942, 1.464)
    box(g, dark, 3.197, d / 2 + y, -0.973, 0.279, d + 0.133, 0.22)
    box(g, iron, 3.197, d + y, -0.482, 0.268, 0.245, 1.174)
    box(g, dark, 3.197, y, -0.565, 0.293, 0.341, 0.921)
    rodY(g, iron, x, y + h * 0.5, 0, 0.242, -h - 0.297)
    return {
      move(t) {
        turn(t * ratio * a)
        top.rotation.z = t
        rolls[0].rotation.z = -a * t * ratio
        rolls[1].rotation.z = a ? 0 : t * ratio
        rolls[2].rotation.z = a * t * ratio
      },
      labels: [
        tag('立轴轮', upright, 0, 0, w + 0.231, -1),
        tag('选挡带轮', rolls[k === 1 ? 1 : k === 0 ? 2 : 0], 0, 0, 0.217, 1, 1),
      ],
      metric: ['正向', '空转', '反向'][k],
    }
  },
})
