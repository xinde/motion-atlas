import {
  PI,
  sqrt,
  xy,
  face,
  group,
  bench,
  pin,
  slotted,
  rodY,
  ring,
  box,
  tag,
  iron,
  paint,
  dark,
  steel,
  orange,
  bright,
  model,
  range,
  pick,
  round,
} from '../lib/solid.js'
import { cylinder, piston, mountCylinder } from '../lib/cylinder.js'
import { connecting, crankDisk } from '../lib/linkage.js'

export default model({
  refs: [326, 327, 330, 331],
  cat: '活塞',
  facets: {
    motion: ['旋转 → 直线', '直线 → 旋转'],
    purpose: ['导向与支承', '往复驱动'],
    scene: ['发动机'],
    also: ['连杆'],
  },
  title: '活塞杆直线导向',
  type: '曲柄回转 → 垂直往复',
  desc: '活塞杆必须沿缸筒轴线移动。切换导向方式，比较滑块、滚轮、叉形杆和横槽各自承担的运动。',
  detail:
    '图 326 使用固定槽，327 换成双滚轮。330 将杆向上延伸，在气缸轴线上增加导套。331 使用带侧柱导向的槽框，省去斜置连杆。剖开的前壁可以看见活塞密封环始终留在缸内。',
  english: {
    title: 'Piston rod guides',
    summary:
      'The piston rod must stay on the cylinder axis. Switch guides to compare how each one handles sideways motion.',
    detail:
      'Figure 326 uses a fixed slot and 327 uses twin rollers. In 330 an extended rod slides through a guide bush on the cylinder axis. In 331 side columns guide a slotted frame in place of the inclined connecting rod. The cutaway shows the piston rings staying inside the bore.',
    aliases: {
      326: 'Sliding crosshead',
      327: 'Roller crosshead',
      330: 'Extended rod guide',
      331: 'Slotted crosshead',
    },
  },
  controls: [
    pick('导向结构', ['直槽', '滚轮', '延长杆', '横槽']),
    range('曲柄半径', 0.447, 0.846, 0.003, 0.687),
  ],
  aliases: { 326: '滑槽十字头', 327: '滚轮十字头', 330: '延长活塞杆导向', 331: '横槽十字头' },
  presets: { 327: [1, 0.687], 330: [2, 0.633], 331: [3, 0.729] },
  build(g, [k, r]) {
    const S = 2 * r,
      Y = k === 3 ? 0.686 : 2.166,
      L = k === 3 ? 0 : 2.248,
      mid = Y - L,
      C = mid - 2.721,
      h = C - r - 0.728
    bench(g, h, 5.654, 4.426)
    const drive = crankDisk(g, [0, Y], r, h, -0.768, 1.221, r + 0.423, iron)
    const z = 0.881
    cylinder(g, 0, C, z, 0.587, S)
    mountCylinder(g, 0, C, z, h, S)
    const head = piston(g, 0, C, z, 0.587, mid - C - 0.032)
    const guide = group(g)
    let link,
      wheels = []
    const X = k === 3 ? r + 0.563 : k === 1 ? 0.897 : 0.544
    for (const i of [-1, 1]) {
      const start = C + r + 0.327
      box(g, paint, i * X, (start + mid + r + 0.584) / 2, z, 0.179, mid + r + 0.584 - start, 0.361)
      box(g, dark, (i * (X + 0.25)) / 2, start, z, X - 0.261, 0.126, 0.331)
      box(g, bright, i * X, mid, z, 0.188, S + 0.856, 0.388)
    }
    if (k !== 3) {
      link = connecting(g, orange, L, 0.218)
      pin(guide, 0, 0, 0.119, 0.619, 0.104)
      if (k === 0) box(guide, steel, 0, 0, z, 0.867, 0.554, 0.511)
      else if (k === 1) {
        box(guide, iron, 0, 0, z + 0.206, 1.201, 0.239, 0.124)
        for (const i of [-1, 1]) {
          pin(guide, i * 0.546, 0, 0.686, 1.223, 0.077)
          wheels.push(ring(guide, steel, i * 0.546, 0, 0.863, 0.249, 0.086, 0.238, 0.019))
        }
      } else {
        box(guide, orange, 0, 0, z, 0.681, 0.415, 0.531)
        rodY(guide, bright, 0, 1.116, z, 0.103, 2.233)
        ring(g, dark, 0, 1.377, z, 0.248, 0.119, 0.483).rotation.x = PI / 2
        box(g, dark, 0, 1.414, z + 0.311, 1.218, 0.264, 0.177)
      }
    } else {
      const slot = slotted(guide, orange, 2 * r + 0.059, 0.211, 0.274, 0.193, 0, 2 * r + 0.059, 0.132, [])
      slot.position.x = -r - 0.0295
      box(guide, steel, 0, 0, z, 0.622, 0.412, 0.387)
      box(guide, iron, 0, -0.241, 0.526, 0.286, 0.138, 0.562)
      for (const i of [-1, 1]) box(guide, dark, i * (X - 0.217), 0, 0.62, 0.211, 0.582, 1.069)
    }
    return {
      move(t) {
        drive.rotation.z = t
        const P = xy(0, Y, r, t),
          y = k === 3 ? P[1] : P[1] - sqrt(L ** 2 - P[0] ** 2)
        guide.position.y = y
        head.position.y = C + y - mid
        if (link) face(link, P, [0, y])
        wheels.forEach((w, i) => (w.rotation.z = (i ? -y : y) / 0.249))
      },
      labels: [tag('曲柄销', drive, r, 0, 1.297), tag('活塞', head, 0, 0, 0.592, -1)],
      metric: '活塞行程 ' + round(S),
    }
  },
})
