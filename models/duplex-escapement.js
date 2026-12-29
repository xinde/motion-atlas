import {
  PI,
  TAU,
  deg,
  cos,
  xy,
  arm,
  bench,
  post,
  bore,
  ring,
  disc,
  sector,
  tag,
  range,
  model,
  dark,
  brass,
  iron,
  orange,
} from '../lib/solid.js'
import { escapeWheel } from '../lib/clockwork.js'
import { balance, impulse } from '../lib/assemblies/watch-balance.js'

export default model({
  refs: [293],
  cat: '擒纵',
  facets: {
    motion: ['往复 → 步进', '摆动 → 旋转'],
    purpose: ['计时', '锁定与释放'],
    scene: ['钟表'],
    also: ['钟表'],
  },
  title: '双联擒纵机构',
  type: '双齿列 → 锁止与冲量',
  desc: '同一只轮上有两组齿。外缘齿控制锁止，端面销在放行时把冲量交给摆轮。',
  detail:
    '先从正面找长齿和短销，再转到侧面看两组工作平面。为清楚显示两套任务，将摆轴上的锁止缺口与冲量面分别用缺口环和短臂表示。',
  english: {
    title: 'Duplex escapement',
    summary:
      'One set of teeth locks the rim. As the wheel unlocks, pins on its face deliver an impulse to the balance.',
    detail:
      'Find the long teeth and short pins from the front, then look from the side to see their separate working planes. A notched ring and a short arm on the balance staff show the locking notch and the impulse face separately.',
  },
  controls: [range('外缘齿数', 10, 18, 2, 14, ' 齿'), range('摆幅', 34, 92, 1, 57, '°')],

  build(g, [n, a]) {
    const h = -2.609,
      y = -0.826,
      R = 1.522,
      H = 1.089
    bench(g, h, 5.223, 3.717)
    post(g, 0, y, h, -0.835, 0.353)
    post(g, 0, H, h, -1.362, 1.46)
    const w = escapeWheel(g, 0, y, 0, n, R, iron)
    for (let i = 0; i < n; i++)
      disc(w, brass, ...xy(0, 0, R - 0.376, (TAU * i) / n + PI / n), 0.305, 0.061, 0.413)
    const b = balance(g, 0, H, 0.896, 1.206)
    sector(b, dark, 0, 0, -0.841, 0.386, 0.137, -PI / 2 + 0.461, PI * 1.5 - 0.461, 0.173)
    ring(b, dark, 0, 0, -0.485, 0.175, bore, 0.709)
    const lever = arm(b, orange, 0.85, -0.258, 0.157, 0.131, { holes: [[0, 0, bore]], bush: false })
    lever.rotation.z = -PI / 2
    return {
      move(t) {
        b.rotation.z = a * deg * cos(t)
        w.rotation.z = PI / 2 - PI / n + (TAU / n) * impulse(t)
      },
      labels: [
        tag('摆轮', b, 0.552, 0.401, 0.139),
        tag('冲量销', w, ...xy(0, 0, R - 0.376, PI / n), 0.519, -1, 1),
      ],
    }
  },
})
