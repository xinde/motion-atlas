import {
  sin,
  group,
  model,
  range,
  pick,
  box,
  rodY,
  pin,
  tag,
  steel,
  iron,
  brass,
  orange,
  dark,
} from '../lib/solid.js'
import { load, gantry, hanger, sheave, hand, lineCord, bowCord } from '../lib/hoist.js'

// A travelling sheave is suspended from the end of a second rope.
export default model({
  refs: [16, 17],
  cat: '滑轮',
  facets: { motion: ['直线 → 直线'], purpose: ['升降', '增力'], scene: ['起重搬运', '船舶'] },
  title: '西班牙滑车',
  type: '两根牵引绳 → 复合起重',
  desc: '一根绳移动中间的滑轮，另一根绳从这个滑轮绕过。两只动滑轮的升降方向相反。',
  detail:
    '图 16 的第一根绳绕过下轮，重物上升一份，中间轮下降两份。图 17 用第一根绳直接连接两个轮轴，重物上升一份，中间轮下降一份。另一路绳长约束使两种绕法分别得到五倍和四倍的理想倍率。',
  english: {
    title: 'Spanish tackle',
    summary:
      'One rope moves the middle pulley. A second passes around it, and the two moving pulleys travel opposite ways.',
    detail:
      'In Fig. 16 the first rope runs around the lower pulley. For each unit the load rises, the middle pulley drops two. In Fig. 17 that rope joins the axles directly, so the middle pulley drops one unit instead. The fixed length of the second rope gives ideal mechanical advantages of five and four, respectively.',
    aliases: { 16: 'Fivefold Spanish tackle', 17: 'Fourfold Spanish tackle' },
  },
  controls: [pick('悬挂方式', ['绳绕下轮', '绳系下轴']), range('牵引行程', 0.41, 1.51, 0.01, 1.27)],
  presets: { 17: [1, 1.27] },
  aliases: { 16: '五倍西班牙滑车', 17: '四倍西班牙滑车' },
  build(g, [mode, pull]) {
    const r = mode ? 0.456 : 0.362,
      a = -0.784,
      c = a + 2 * r,
      b = a + r * (mode ? 1 : 1.5),
      rc = mode ? r : r * 2,
      y = 1.834,
      h = 2.811
    gantry(g, 4.29, h, -3.153)
    const A = group(g, a, -1.055, 0),
      C = group(g, c, 0.29, 0)
    const top = sheave(g, b, y, -0.436, mode ? r : r / 2, orange, 0.244),
      low = sheave(A, 0, 0, mode ? 0.436 : -0.436, r, iron),
      mid = sheave(C, 0, 0, 0.436, rc, brass)
    const w = hand(g)
    pin(g, b, y, -1.328, -0.251)
    box(g, dark, b, (h + y) / 2, -1.242, 0.229, h - y, 0.239)
    hanger(g, a - r, h, mode ? 0.436 : -0.436)
    for (const block of [A, C]) pin(block, 0, 0, -0.71, 0.723)
    rodY(A, steel, 0, -0.428, 0.668, 0.065, 0.897)
    load(A, 0, -0.822, 0.668, 1.12)
    bowCord(g, b, y, -0.436, mode ? r : r / 2)
    bowCord(A, 0, 0, mode ? 0.436 : -0.436, r, false)
    bowCord(C, 0, 0, 0.436, rc)
    const ropes = Array.from({ length: 5 }, () => lineCord(g))
    const gain = mode ? 4 : 5
    return {
      move(t) {
        const s = (sin(t) * pull) / (2 * gain),
          yA = -1.055 + s,
          yC = 0.29 - (mode ? 1 : 2) * s,
          dy = -0.617 - gain * s
        A.position.y = yA
        C.position.y = yC
        w.position.set(c + rc, dy, 0.436)
        ropes[0].join([a - r, h - 0.193, mode ? 0.436 : -0.436], [a - r, yA, mode ? 0.436 : -0.436])
        ropes[1].join([c, y, -0.436], [c, yC + 0.104, -0.436])
        ropes[2].join([a + (mode ? 0 : r), y, -0.436], [a + (mode ? 0 : r), yA + (mode ? 0.104 : 0), -0.436])
        ropes[3].join([a + (mode ? r : 0), yA + (mode ? 0 : 0.104), 0.436], [c - rc, yC, 0.436])
        ropes[4].join([c + rc, yC, 0.436], [c + rc, dy + 0.002, 0.436])
        top.rotation.z = mode ? -s / r : (-4 * s) / r
        low.rotation.z = s / r
        mid.rotation.z = (-3 * s) / rc
      },
      labels: [tag('中间轮', C, 0, 0, 0.796), tag('负载轮', A, 0, 0, 0.804, -1)],
      metric: '理想倍率 ' + gain + ' ∶ 1',
    }
  },
})
