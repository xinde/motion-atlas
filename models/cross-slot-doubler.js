import {
  PI,
  sin,
  cos,
  place,
  group,
  bench,
  post,
  pin,
  pulley,
  slotted,
  box,
  rodY,
  ring,
  bore,
  tag,
  model,
  range,
  round,
  orange,
  iron,
  steel,
  bright,
  dark,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [348],
  cat: '连杆',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 旋转'],
    purpose: ['增速', '往复驱动'],
    scene: ['纺织与缝纫', '自动化'],
  },
  title: '十字槽倍频机构',
  type: '每圈旋转 → 两次往复',
  desc: '两只滑销分别沿一对垂直槽移动，销间距保持不变。连杆的中点在圆盘转一圈时绕行两圈。',
  detail:
    '两根互相垂直的槽始终与同一根竖杆相交。竖杆中点的高度按输入转角的两倍变化。前方另设横槽提取竖直分量，展示针杆的上下运动。',
  english: {
    title: 'Cross-slot doubler',
    summary:
      'Two pins slide in perpendicular slots at fixed spacing. Their midpoint orbits twice per revolution of the disc.',
    detail:
      'Both slots intersect the same vertical bar. The height of its midpoint varies at twice the input frequency. A horizontal slot at the front picks out the vertical component to drive the needle bar.',
    keywords: 'sewing machine|frequency doubler',
  },
  controls: [range('滑销间距', 0.754, 1.604, 0.005, 1.304), range('圆盘半径', 1.827, 2.331, 0.003, 1.974)],
  keywords: '缝纫机 提频 平面十字槽',
  build(g, [L, R]) {
    const h = -2.771
    bench(g, h, 6.641, 4.334)
    post(g, 0, 0, h, -1.366, -0.584, 0.104, 0.31, 0.36, 0)
    const rotor = pulley(g, 0, 0, -0.716, R, iron, 0.313, 0)
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const c = group(rotor)
        c.rotation.z = (i < 0 ? PI : 0) + (j < 0 ? PI / 2 : 0)
        for (let a = 0; a < 2; a++) {
          place(
            box(
              c,
              steel,
              a ? 0.155 : R * 0.468,
              a ? R * 0.468 : 0.155,
              0.351,
              a ? 0.075 : R * 0.764,
              a ? R * 0.764 : 0.075,
              0.373,
              0.012
            ),
            a ? [0.155, R * 0.468] : [R * 0.468, 0.155]
          )
        }
      }
    const link = connecting(g, orange, L, 0.243, 0.172, {
      holes: [
        [0, 0, bore],
        [L, 0, bore],
        [L / 2, 0, 0.106],
      ],
      flat: true,
    })
    for (const d of [0, L]) pin(link, d, 0, -0.683, 0.104)
    pin(link, L / 2, 0, -0.13, 0.798, 0.087)
    const cross = group(g)
    place(slotted(cross, steel, 2.021, 0.792, 0.22, 0.176, 0.1, 1.921, 0.101, []), [-1.0105, 0])
    rodY(cross, bright, 0, 1.268, 0.789, 0.103, 2.168)
    ring(g, iron, 0, 1.338, 0.793, 0.232, 0.119, 0.329).rotation.x = PI / 2
    box(g, dark, 1.549, (h + 1.371) / 2, 0.793, 0.227, 1.371 - h, 0.306)
    box(g, steel, 0.892, 1.339, 0.793, 1.417, 0.184, 0.282)
    return {
      move(t) {
        const x = L * sin(t) * cos(t),
          y = (-L * cos(2 * t)) / 2
        rotor.rotation.z = t
        place(link, [x, y - L / 2], PI / 2)
        cross.position.y = y
      },
      labels: [tag('双销连杆', link, 0.364, 0, 0.093, -1), tag('升降杆', cross, 0, 1.685, 0.811)],
      metric: '每圈 2 个周期 · 行程 ' + round(L, 3),
    }
  },
})
