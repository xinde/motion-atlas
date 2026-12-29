import {
  PI,
  TAU,
  cos,
  clamp,
  mod,
  round,
  range,
  pick,
  model,
  group,
  bench,
  post,
  coil,
  box,
  ring,
  disc,
  rodY,
  bolt,
  tag,
  orange,
  bright,
  brass,
  iron,
  steel,
  dark,
  paint,
} from '../lib/solid.js'
import { gear, rack } from '../lib/gears.js'

export default model({
  refs: [81, 351],
  cat: '齿轮',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 间歇'],
    purpose: ['升降', '往复驱动'],
    scene: ['自动化', '金属加工'],
    also: ['间歇'],
  },
  title: '缺齿轮回程齿条',
  type: '连续旋转 → 提升与释放',
  desc: '有齿的一段把齿条推起。进入缺齿区，齿条在弹簧或自重作用下迅速复位。',
  detail:
    '切换弹簧回程与落锤，比较回落速度的变化。齿条受驱动时沿节圆滚动，释放时用规定的复位曲线演示，不考虑冲击变形。',
  english: {
    title: 'Sector and return rack',
    summary:
      'A toothed sector raises the rack. When the gap arrives, a spring or the rack’s own weight returns it quickly.',
    detail:
      'Compare the spring return with the falling hammer. While the teeth mesh, rack travel follows the rolling distance at the pitch circle. A prescribed curve governs the return after release. The model omits deformation on impact.',
    aliases: { 81: 'Spring return rack', 351: 'Sector drop hammer' },
  },
  controls: [
    range('连续轮齿', 3, 7, 1, 5, ' 齿'),
    pick('复位方式', ['弹簧', '自重']),
    range('回程占比', 12, 31, 1, 19, '%'),
  ],
  aliases: { 81: '弹簧回程齿条', 351: '缺齿提升落锤' },
  presets: { 351: [5, 1, 17] },
  build(g, [k, drop, d]) {
    const n = 18,
      m = 0.094,
      r = (n * m) / 2,
      p = m * PI,
      y = -0.126,
      x = -0.237,
      H = ((k + 2) * p) / 2,
      h = y - H - 2.223
    bench(g, h, 5.185, 2.896)
    post(g, x + r, y, h, -0.866, 0.32)
    const w = gear(g, x + r, y, 0, n, m, orange, { window: 0, cut: j => j < k })
    const carriage = group(g, x, 0, 0)
    const row = rack(carriage, 0, 0, 0, 12, m, steel, 0.361, 0.238)
    row.rotation.z = -PI / 2
    const X = -0.491
    box(carriage, iron, X + 0.237, 0, 0, 0.172, 3.645, 0.304)
    box(g, dark, -1.664, (h + 2.931) / 2, -0.441, 0.296, 2.931 - h, 0.385)
    box(g, iron, -1.349, 0.128, -0.429, 0.734, 0.342, 0.389)
    box(g, dark, -0.917, 0.128, -0.315, 0.422, 0.316, 0.314)
    box(carriage, steel, -0.502, 0.081, 0, 0.308, 3.526, 0.31)
    for (const s of [-1, 1]) box(g, iron, -0.517, 0.128, s * 0.239, 0.186, 0.312, 0.105)
    bolt(g, -1.667, 0.128, -0.222, 0.103)
    box(carriage, brass, -0.366, -1.752, 0, 0.462, 0.16, 0.502)
    let elastic
    if (drop) {
      box(carriage, iron, -0.489, -1.937, 0, 0.827, 0.307, 0.53)
      box(g, paint, x - 0.489, h + 0.061, 0, 0.998, 0.122, 0.763)
    } else {
      rodY(carriage, bright, -0.614, 2.306, 0.469, 0.064, 4.472)
      disc(carriage, brass, -0.613, 0.135, 0.469, 0.148, 0.081).rotation.x = PI / 2
      box(carriage, iron, -0.599, 0.139, 0.262, 0.155, 0.113, 0.551)
      elastic = coil(g, brass, [X - 0.36, 1, 0.469], [X - 0.36, 3, 0.469], 0.129, 0.007, 9)
      box(g, iron, -1.225, 2.838, -0.417, 1.038, 0.176, 0.314)
      box(g, dark, X - 0.567, 2.838, 0.028, 0.238, 0.144, 0.892)
      ring(g, dark, X - 0.36, 2.838, 0.469, 0.203, 0.079, 0.133, 0.01).rotation.x = PI / 2
    }
    const shift = (k % 2 ? 0 : 0.5) * p
    return {
      move(t) {
        const u = mod(t),
          active = ((k + 2) * TAU) / n,
          f = clamp((u - active - 0.327) / ((TAU * d) / 100), 0, 1)
        const s = u <= active ? u * r - H : H - 2 * H * (drop ? f * f : 0.5 - 0.5 * cos(PI * f))
        carriage.position.y = y + s
        row.position.y = shift
        w.rotation.z = PI + (1.5 * TAU) / n - t
        if (elastic) elastic.join([X - 0.36, carriage.position.y + 0.231, 0.469], [X - 0.36, 2.721, 0.469])
      },
      labels: [
        tag('缺齿轮', w, 0, 0, 0.36),
        tag(drop ? '落锤' : '齿条', carriage, -0.351, drop ? -1.942 : -0.28, 0.26, -1),
      ],
      metric: '提升距离 ' + round(2 * H),
    }
  },
})
