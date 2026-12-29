import {
  PI,
  cos,
  sin,
  acos,
  smooth,
  place,
  model,
  range,
  round,
  group,
  box,
  pin,
  tag,
  orange,
  iron,
  dark,
  brass,
  paint,
  steel,
} from '../lib/solid.js'
import { gantry, lineCord } from '../lib/hoist.js'
import { connecting } from '../lib/linkage.js'
import { phase } from '../lib/motion.js'

export default model({
  refs: [251],
  cat: '间歇',
  facets: {
    motion: ['直线 → 直线', '触发 → 启停'],
    purpose: ['升降', '锁定与释放'],
    scene: ['建筑与家具', '起重搬运'],
    also: ['起重'],
  },
  title: '打桩机脱钩',
  type: '提升 → 自动释放',
  desc: '两爪托住锤头上方的横销。到达上方限位位置后，抓钩张开，重锤沿导轨下落。',
  detail:
    '重锤通过两只对称的钩子悬挂。观察被上端导向件压向中央的两根钩柄，下端便向外分离。下落按简化的位移曲线演示，省略冲击和回弹。',
  english: {
    title: 'Pile hammer release',
    summary:
      'Two hooks hold a crosspin above the hammer. When they reach the upper stop, they open and the hammer drops.',
    detail:
      'The hammer hangs from a symmetrical pair of hooks. Watch the upper guides push the handles inward, spreading the lower ends apart. The hammer falls along the rails on a simplified displacement curve, with impact and rebound omitted.',
  },
  controls: [range('提升高度', 1.941, 2.868, 0.003, 2.436), range('抓钩臂长', 0.647, 0.851, 0.003, 0.746)],
  angle: 109,
  build(g, [L, r]) {
    const h = -3.271,
      Y = h + 1.427,
      H = Y + L + r + 1.717
    gantry(g, 3.237, H, h, 3.623)
    const mass = group(g)
    box(mass, dark, 0, -0.927, 0, 1.828, 0.973, 1.143)
    box(mass, steel, 0, -0.489, 0, 1.838, 0.195, 1.169)
    box(mass, orange, 0, -0.251, 0, 0.326, 0.411, 0.279)
    box(mass, iron, 0, 0, 0, 1.024, 0.162, 0.421)
    for (const i of [-1, 1]) {
      box(g, iron, i * 0.93, (H + h) / 2, 0.721, 0.179, H - h, 0.211)
      box(g, dark, i * 1.191, H - 0.137, 0.693, 0.542, 0.222, 0.127)
      box(g, paint, i * 1.448, (H + h) / 2, 0, 0.373, H - h, 0.536)
      box(g, dark, i * 0.948, H - 0.704, 0.182, 0.222, 1.188, 0.29)
      box(g, iron, i * 0.948, H - 0.088, -0.491, 0.223, 0.246, 1.489)
    }
    const carrier = group(g)
    box(carrier, iron, 0, 0, -0.357, 1.523, 0.271, 0.21)
    const arms = [-1, 1].map(i => {
      const arm = connecting(carrier, orange, r * 2, 0, 0.127, { holes: [[r, 0, 0.076]], flat: true })
      pin(carrier, i * 0.671, 0, -0.416, 0.287, 0.068)
      box(arm, brass, -0.015, i * 0.157, 0, 0.129, 0.181, 0.267)
      return arm
    })
    const wire = lineCord(g, 0.051)
    box(g, paint, 0, H, -0.687, 0.314, 0.247, 1.276)
    return {
      move(t) {
        const f = acos(cos(t)) / PI,
          lift = smooth(phase(f, 0.034, 0.591)),
          open = smooth(phase(f, 0.591, 0.719))
        const u = 0.531 * open
        carrier.position.y = Y + lift * L + r - 0.184
        const free = phase(f, 0.719, 1)
        mass.position.y = Y + lift * L * (1 - free * free)
        arms.forEach((p, j) => {
          const i = 2 * j - 1
          place(p, [i * (0.671 + r * sin(u)), -r * cos(u)], PI / 2 + i * u)
        })
        wire.join([0, H - 0.132, -0.351], [0, carrier.position.y + 0.139, -0.351])
      },
      labels: [tag('吊钩', arms[0], 0.19, 0, 0.147, -1), tag('重锤', mass, 0.693, -0.765, 0.576)],
      metric: '落程 ' + round(L),
    }
  },
})
