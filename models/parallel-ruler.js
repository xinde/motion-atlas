import {
  PI,
  sin,
  deg,
  xy,
  place,
  range,
  pick,
  model,
  group,
  box,
  pin,
  sector,
  tag,
  orange,
  iron,
  steel,
  brass,
} from '../lib/solid.js'
import { board, tickMarks } from '../lib/drawing.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [325, 367],
  cat: '绘图',
  facets: {
    motion: ['直线 → 直线', '摆动 → 直线'],
    purpose: ['导向与支承', '轨迹绘制'],
    scene: ['测绘制图'],
    also: ['连杆'],
  },
  title: '平行尺',
  type: '平行四边形 → 平移划线',
  desc: '两条尺边由两根等长连杆连接。上尺沿弧线移动，却始终保持与下尺平行。',
  detail:
    '刻度弧以铰点为圆心。两杆的长度和安装间距相同，连接点构成平行四边形。横向位移会随摆角变化，尺边的方向保持不变。',
  english: {
    title: 'Parallel ruler',
    summary:
      'Equal links join the two rulers. The upper ruler follows an arc while staying parallel to the lower one.',
    detail:
      'The scale follows an arc centered on a pivot. The two links have equal lengths, and the pivots have the same spacing on each ruler. These four points form a parallelogram. The sideways offset changes with the angle while the edges keep their orientation.',
    aliases: { 325: 'Four-bar parallel ruler', 367: 'Graduated parallel ruler' },
  },
  controls: [
    range('杆长', 1.333, 2.376, 0.001, 1.936),
    range('摆动幅度', 15, 45, 1, 32, '°'),
    pick('辅助刻度', ['普通', '带刻度弧'], 1),
  ],
  aliases: { 325: '四杆平行尺', 367: '刻度弧平行尺' },
  presets: { 325: [1.936, 32, 0], 367: [1.936, 32, 1] },
  build(g, [L, a, arc]) {
    const h = -1.411
    board(g, 8.019, 4.662)
    const fixed = group(g, 0, h),
      p = group(g)
    for (const v of [fixed, p]) {
      box(v, steel, 0, 0, 0.12, 4.892, 0.61, 0.222)
      tickMarks(v, -2.229, 0.292, 0.239, 49, 0.09)
    }
    const links = [-1, 1].map(i => {
      pin(fixed, 1.61 * i, 0, 0.211, 0.571)
      pin(p, 1.61 * i, 0, 0.211, 0.571)
      return place(connecting(g, i > 0 ? iron : orange, L, 0.391), [1.61 * i, h])
    })
    if (arc) sector(fixed, brass, -1.61, 0, 0.275, 0.868, 0.789, PI * 0.211, PI * 0.789, 0.061)
    return {
      move(t) {
        const phi = PI / 2 + a * deg * sin(t)
        place(p, xy(0, h, L, phi))
        links.forEach(o => (o.rotation.z = phi))
      },
      labels: [tag('活动尺', p, 0.73, 0.173, 0.234), tag('固定尺', fixed, -1.331, 0.082, 0.234, -1, 1)],
    }
  },
})
