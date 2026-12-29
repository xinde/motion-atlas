import {
  TAU,
  cos,
  range,
  pick,
  model,
  bench,
  group,
  box,
  ring,
  rodY,
  rodX,
  tag,
  orange,
  dark,
  brass,
  bright,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { gearbox } from '../lib/bevel.js'
import { nut, screw } from '../lib/helix.js'
import { point } from '../lib/assemblies/drill-bit.js'

export default model({
  refs: [379, 380],
  cat: '螺旋',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 旋转'],
    purpose: ['进给', '夹紧', '切削与成形'],
    scene: ['手动工具', '金属加工'],
    also: ['夹持'],
  },
  title: '夹架手摇钻',
  type: '手动回转 → 夹持进给',
  desc: '一套手柄转动钻轴，另一套手柄调节螺杆。切换进给端，观察由工作台上升或由钻轴下降实现的相对靠近。',
  detail:
    '图 379 把进给螺杆放在钻头对面，图 380 把钻轴装入空心螺杆。注意固定螺母的位置，钻轴与进给套可以有不同的转速。',
  english: {
    title: 'Clamp drill',
    summary:
      'One handle turns the drill and the other adjusts the feed. Try raising the table or lowering the spindle.',
    detail:
      'Figure 379 places the feed screw opposite the drill bit. Figure 380 houses the spindle inside a hollow feed screw. Locate the fixed nut and compare the speeds of the spindle and the feed sleeve.',
    aliases: { 379: 'Bottom-feed clamp drill', 380: 'Hollow screw drill' },
  },
  controls: [pick('进给端', ['工件台', '钻轴套']), range('螺距', 0.236, 0.397, 0.001, 0.341)],
  aliases: { 379: '下置进给夹钻', 380: '空心螺杆夹钻' },
  presets: { 380: [1, 0.31] },
  build(g, [k, p]) {
    const h = -3.154,
      x = 0.556,
      y = k ? 1.169 : -1.732
    bench(g, h, 4.371, 3.223)
    box(g, paint, -1.271, -0.469, 0, 0.429, 5.353, 0.697)
    const a = gearbox(g, x, 0)
    for (const s of [-1, 1]) {
      const H = s === 1 ? 1.169 : -1.732
      box(g, iron, -0.683, H, 0, H === y ? 1.319 : 1.687, 0.391, 0.581)
      if (H === y) nut(a, brass, 0, 0, H, 0.267, 0.393, p, 0.593, { outer: 0.613 })
      else ring(a, dark, 0, 0, H, 0.451, 0.123, 0.587)
    }
    const feed = group(g, x, y),
      thread = gearbox(feed)
    const screwBody = screw(thread, steel, 0, 0, 0, 0.267, 0.393, p, 1.792, { h: 0.129 })
    for (const s of [-1, 1]) rodX(screwBody, orange, 0.542 * s, 0, k ? 1.018 : -1.018, 0.066, 0.766)
    ring(screwBody, dark, 0, 0, k ? 0.975 : -0.975, 0.227, 0.136, 0.165, 0.011)
    const spindle = group(g, x),
      handle = group(spindle)
    rodY(spindle, bright, 0, 1.651, 0, 0.099, 3.33)
    point(spindle, -0.283)
    box(handle, orange, -0.601, 3.237, 0, 1.461, 0.179, 0.243)
    rodY(handle, iron, -1.281, 3.512, 0, 0.109, 0.635)
    const table = group(g, x)
    rodY(table, dark, 0, 0, 0, 0.562, 0.217)
    if (!k) rodY(table, steel, 0, -0.148, 0, 0.117, 0.154)
    else rodY(table, steel, 0, -0.613, 0, 0.106, 1.269)
    return {
      move(t) {
        const f = 0.216 * cos(t)
        screwBody.rotation.z = (-f * TAU) / p
        feed.position.y = y - f
        spindle.position.y = k ? -0.092 - f : 0.261
        table.position.y = k ? -0.938 : -0.642 - f
        handle.rotation.y = spindle.rotation.y = 0
        spindle.rotation.y = 4 * t
      },
      labels: [tag('进给螺杆', feed, 0, 0.074, 0.343, 1, 1), tag('摇柄', handle, -1.276, 3.435, 0.119, -1)],
      metric: '进给行程 0.432',
    }
  },
})
