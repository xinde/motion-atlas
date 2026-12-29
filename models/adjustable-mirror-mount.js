import {
  PI,
  deg,
  sin,
  group,
  model,
  range,
  bench,
  box,
  ring,
  rodY,
  rodX,
  orange,
  dark,
  brass,
  iron,
  steel,
  bright,
  tag,
} from '../lib/solid.js'

export default model({
  refs: [382],
  cat: '支承',
  facets: {
    motion: ['空间复合运动', '摆动 → 摆动'],
    purpose: ['导向与支承'],
    scene: ['日用器具', '仪器仪表'],
    also: ['空间运动'],
  },
  title: '可调镜架',
  type: '升降与转向 → 改变朝向',
  desc: '立柱可以伸缩和转动，上端的铰链还可以独立调节镜面俯仰。',
  detail:
    '把旋转相位停在侧面，再单独调节高度和倾角。立柱内套与外套同轴滑动，支架的两个耳轴位于同一水平线上。镜面用抛光金属示意。',
  english: {
    title: 'Adjustable mirror mount',
    summary:
      'The telescoping post can turn and change height. A hinge at the top lets the mirror tilt independently.',
    detail:
      'Pause with the mirror facing sideways, then adjust height and tilt separately. The two sleeves slide on a common axis. The trunnions on the bracket share a horizontal axis. Polished metal represents the mirror.',
  },
  controls: [
    range('伸出高度', 0.652, 1.947, 0.005, 1.327),
    range('俯仰角', -43, 43, 1, 18, '°'),
    range('左右摆角', 5, 76, 1, 42, '°'),
  ],

  build(g, [y, a, b]) {
    const h = -2.298,
      H = y + 1.177
    bench(g, h, 4.454, 3.59)
    rodY(g, dark, 0, h + 0.175, 0, 1.229, 0.35)
    ring(g, iron, 0, -1.198, 0, 0.354, 0.183, 1.657).rotation.x = PI / 2
    rodX(g, brass, 0.449, -0.627, 0, 0.096, 0.469)
    const stand = group(g)
    rodY(stand, steel, 0, H - 2.689, 0, 0.162, 2.057)
    box(stand, iron, 0, H - 1.712, 0, 3.583, 0.216, 0.23)
    const panel = group(stand, 0, H)
    panel.rotation.x = a * deg
    for (const s of [-1, 1]) {
      box(stand, dark, s * 1.706, H - 0.793, 0, 0.191, 1.983, 0.261)
      ring(stand, brass, 1.705 * s, H, 0, 0.201, 0.097, 0.217, 0.014).rotation.y = PI / 2
      rodX(panel, bright, s * 1.571, 0, 0, 0.084, 0.574)
      box(panel, orange, 0, s * 1.253, 0, 2.934, 0.131, 0.181)
      box(panel, dark, 1.471 * s, 0, 0, 0.147, 2.638, 0.178)
    }
    box(panel, bright, 0, 0, 0, 2.846, 2.463, 0.137)
    return {
      move(t) {
        stand.rotation.y = b * deg * sin(t)
      },
      labels: [tag('俯仰轴', panel, 1.812, 0, 0), tag('伸缩柱', stand, 0, -0.579, 0.363, -1)],
    }
  },
})
