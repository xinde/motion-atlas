import {
  PI,
  deg,
  sin,
  round,
  range,
  model,
  group,
  bench,
  post,
  bore,
  arm,
  box,
  disc,
  rodY,
  tag,
  orange,
  bright,
  iron,
  steel,
  dark,
  paint,
} from '../lib/solid.js'
import { gear, rack } from '../lib/gears.js'

export default model({
  refs: [127, 283],
  cat: '齿轮',
  facets: {
    motion: ['摆动 → 直线', '机械运动 → 流体'],
    purpose: ['泵送', '往复驱动'],
    scene: ['泵与压缩机', '手动工具'],
    also: ['活塞', '气动'],
  },
  title: '双齿条气泵',
  type: '手柄摆动 → 双活塞往复',
  desc: '两条齿条夹着同一只齿轮。一边活塞上升，另一边就下降。',
  detail:
    '转到正面观察两根活塞杆。左、右齿条的速度大小相同，方向相反。改变手柄摆角后，两边的行程同时改变。这里仅展示传动和活塞，不包含阀门。',
  english: {
    title: 'Twin rack air pump',
    summary:
      'Two racks mesh with opposite sides of one pinion. Turning it raises one piston as it lowers the other.',
    detail:
      'Watch the piston rods from the front. Both racks travel at equal speeds in opposite directions. Changing the handle swing changes both strokes together. The model shows the drive and pistons, with the valves omitted.',
    aliases: { 127: 'Twin rack air pump', 283: 'Hand air pump' },
  },
  controls: [range('摆动半角', 15, 48, 1, 31, '°'), range('齿轮齿数', 12, 20, 2, 16, ' 齿')],
  aliases: { 127: '双齿条气泵', 283: '手摇实验气泵' },
  presets: { 283: [37, 18] },
  build(g, [a, n]) {
    const r = 0.791,
      m = (r * 2) / n,
      h = -3.281,
      y = 0.883
    bench(g, h, 5.882, 3.156)
    post(g, 0, y, h, -0.874, 0.541)
    const w = gear(g, 0, y, 0, n, m, orange)
    const hand = arm(w, steel, 2.057, 0.387, 0.173, 0.136, { holes: [[0, 0, bore]], bush: false })
    disc(hand, orange, 2.055, 0, 0.11, 0.213, 0.342)
    const bars = [-1, 1].map(i => {
      const x = i * (r + 0.232),
        p = group(g)
      const q = rack(p, i * r, y, 0, 2 * Math.floor(n / 3), m, steel, 0.311, 0.164)
      q.rotation.z = (i * PI) / 2
      rodY(p, bright, x, -0.813, 0, 0.091, 2.019)
      rodY(p, orange, x, -1.94, 0, 0.37, 0.346)
      rodY(p, dark, x, -1.891, 0, 0.381, 0.071)
      for (const j of [-1, 1]) box(g, iron, x + j * 0.487, -2.053, 0, 0.18, 2.323, 0.586)
      box(g, paint, x, -3.146, 0, 1.126, 0.27, 0.796)
      return p
    })
    return {
      move(t) {
        const u = a * deg * sin(t)
        w.rotation.z = u
        bars[0].position.y = -r * u
        bars[1].position.y = r * u
      },
      labels: [tag('摇柄', hand, 2.061, 0, 0.241), tag('活塞', bars[0], -r - 0.232, -1.94, 0.39, -1)],
      metric: '单缸行程 ' + round(2 * a * deg * r),
    }
  },
})
