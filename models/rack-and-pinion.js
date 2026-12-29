import {
  TAU,
  sin,
  deg,
  model,
  range,
  round,
  bench,
  post,
  box,
  tag,
  steel,
  orange,
  iron,
  dark,
} from '../lib/solid.js'
import { gear, rack } from '../lib/gears.js'

function nudge(n) {
  return (TAU * ((n % 4) / 4)) / n
}

export default model({
  refs: [113],
  cat: '齿轮',
  facets: {
    motion: ['旋转 → 直线', '摆动 → 直线', '直线 → 旋转'],
    purpose: ['进给', '动力传递', '换向'],
    scene: ['机床', '汽车', '自动化'],
  },
  title: '齿轮齿条机构',
  type: '往复转动 → 直线往复',
  desc: '齿轮每转过一个齿，齿条就平移一个齿距。改变齿数可比较相同摆角下的行程。',
  detail:
    '进度条代表一次往复的相位。齿轮在所选角度内往复摆动，转角乘以节圆半径就是齿条位移。将视角切到正面，观察定位点与齿条的换向时刻。',
  english: {
    title: 'Rack and pinion',
    summary:
      'Each tooth passing the mesh moves the rack one pitch. Vary the tooth count and compare the travel.',
    detail:
      'The phase slider covers one complete cycle. The pinion swings through the selected angle. Multiply its angular displacement in radians by the pitch radius to get the rack displacement. Use the front view to see when the mark and the rack reverse.',
    keywords: 'machine tool feed|pinion',
  },
  controls: [range('齿轮齿数', 14, 26, 1, 20, ' 齿'), range('转动半角', 18, 60, 1, 54, '°')],
  legacy: 8,
  keywords: '小齿轮 机床进给',
  build(g, [n, a]) {
    const r = n * 0.057,
      y = 0.245,
      Y = y - r,
      H = Y - 0.365
    bench(g, H - 0.742, 7.64)
    post(g, 0, y, H - 0.742, -0.935, 0.28)
    const w = gear(g, 0, y, 0, n, 0.114, orange)
    const bar = rack(g, 0, Y, 0, 24, 0.114, steel, 0.554, 0.379)
    for (const x of [-2.065, 2.065]) {
      box(g, dark, x, H - 0.546, 0, 0.846, 0.397, 0.996)
      box(g, iron, x, Y - 0.587, 0, 0.745, 0.113, 0.84, 0.02)
      for (const side of [-1, 1]) box(g, iron, x, Y - 0.369, side * 0.353, 0.745, 0.371, 0.118, 0.022)
    }
    return {
      move(t) {
        const u = sin(t) * a * deg
        w.rotation.z = u - nudge(n)
        bar.position.x = r * u
      },
      labels: [tag('齿轮', w, 0, 0, 0.38, -1), tag('齿条', bar, 1.18, -0.287, 0.28, 1, 1)],
      metric: '全行程 ' + round(2 * r * a * deg),
    }
  },
})
