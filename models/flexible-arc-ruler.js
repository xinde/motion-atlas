import {
  PI,
  cos,
  sin,
  asin,
  place,
  group,
  model,
  range,
  pick,
  pin,
  box,
  rodX,
  rodY,
  disc,
  tag,
  orange,
  iron,
  dark,
  steel,
  brass,
} from '../lib/solid.js'
import { board, pencil } from '../lib/drawing.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [404, 407],
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['测绘制图'] },
  title: '弯尺圆弧规',
  type: '调节约束 → 改变弧度',
  desc: '移动中间螺杆，弹性尺条向上拱起。换到尖拱模式，尺条从一侧竖直起始，端点由拉索定位。',
  detail:
    '图 404 从中间调节弓高，图 407 在底部保持切向。这里按给定几何约束绘制理想弧形，忽略材料刚度和回弹。拖动相位比较不同拱高。',
  english: {
    title: 'Flexible arc ruler',
    summary:
      'A screw bows the ruler at its center. In pointed-arch mode a cord positions the end of a vertical strip.',
    detail:
      'In figure 404 the middle screw sets the rise. Figure 407 holds the tangent at the base. Scrub the phase to compare arch heights. The model draws ideal curves from the geometric constraints and omits stiffness and springback.',
    aliases: { 404: 'Flexible arc guide', 407: 'Pointed arch tracer' },
  },
  controls: [pick('形式', ['对称圆弧', '单侧尖拱']), range('调节范围', 0.362, 1.177, 0.005, 0.912)],
  presets: { 407: [1, 0.912] },
  aliases: { 404: '弹性弧尺', 407: '尖拱描绘器' },
  build(g, [k, v]) {
    board(g, 7.04, 5.313)
    const c = 2.304,
      y = -0.894
    box(g, iron, 0, y - 0.236, 0.167, 5.759, 0.246, 0.281)
    const rule = cord(g, brass, 0.067, 167),
      pen = pencil(g, 0.758, 0.557)
    if (k) disc(g, steel, -c, y, 0.197, 0.179, 0.355)
    else for (const i of [-1, 1]) pin(g, i * c, y, 0, 0.32, 0.099)
    const guide = rodY(g, orange, 0, 0, 0.687, 0.065, 1)
    const end = group(g)
    if (!k) rodX(end, dark, 0, 0, 0.692, 0.082, 0.968)
    else box(end, orange, 0, 0, 0.412, 0.362, 0.342, 0.244)
    return {
      move(t) {
        const H = (k ? 1.807 : 0.531) + v * (1 + sin(t)) * 0.5
        const L = k ? 2.316 + v * 0.448 : c
        const R = (L * L + H * H) / (2 * (k ? L : H))
        rule.setPath(u => {
          if (k) {
            const a = (PI / 2 + asin((L - R) / R)) * u
            return [-c + R * (1 - cos(a)), y + R * sin(a), 0.469]
          }
          const a = asin(c / R) * (2 * u - 1)
          return [R * sin(a), y + H - R + R * cos(a), 0.481]
        })
        const X = k ? L - c : 0,
          Y = y + H
        place(pen, [X, Y])
        place(end, [X, y - (k ? 0.236 : 0.811)])
        guide.scale.z = Y - end.position.y - 0.214
        guide.position.set(X, (Y + end.position.y) / 2, 0.716)
      },
      labels: [tag('尺端', pen, 0, 0, 0.957), tag(k ? '滑座' : '旋柄', end, 0, 0, 0.723, -1, 1)],
    }
  },
})
