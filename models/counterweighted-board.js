import {
  model,
  range,
  group,
  box,
  teal,
  pin,
  pulley,
  brass,
  rodY,
  iron,
  rodX,
  tube,
  cos,
  PI,
  sin,
  orange,
  steel,
  tag,
} from '../lib/solid.js'
import { panel, ceramic } from '../lib/assemblies/exhibit.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 100,
  classicTopic: 11,
  cat: '索传动',
  facets: {
    motion: ['直线 → 直线'],
    purpose: ['平衡与补偿', '升降'],
    scene: ['教学演示', '测绘制图'],
    also: ['滑轮'],
  },
  title: '双索平衡画板',
  type: '直线 → 直线',
  desc: '画板两边各有一根绳，把升降位移传到外侧平衡锤。',
  detail: '两条绳分别绕过顶部定滑轮。导轨约束画板不倾斜，省略附加调平索。',
  tryIt: ['停在最高点，比较两侧重锤的位置。', 'Compare both counterweights at full lift.'],
  reading: [
    {
      label: 'Artobolevsky № 3533 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25948023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Twin counterweight board',
    summary: 'Independent cords connect the board to its two counterweights.',
    detail:
      'Each line crosses two fixed sheaves. Rails enforce level travel in place of the auxiliary leveling cords.',
    keywords: '',
  },
  keywords: 'A3533 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('画板半程', 0.36, 0.83, 0.01, 0.61), range('导轮半径', 0.21, 0.34, 0.01, 0.28)],
  build(g, [a, b]) {
    panel(g, 6.46, 5.21)
    const board = group(g)
    box(board, teal, 0, 0, 0.278, 2.72, 1.469, 0.312)
    box(board, ceramic, 0, 0, 0.444, 2.49, 1.26, 0.03)
    const sides = [-1, 1].map(s => {
      const x = 0.86 + b,
        X = 2.22,
        y = 1.91,
        r = b + 0.029
      for (const d of [x, X]) {
        pin(g, s * d, y, 0, 0.498, 0.062)
      }
      const wheels = [x, X].map(h => pulley(g, s * h, y, 0.285, b, brass, 0.253, 5, 0.076, false))
      const lines = [0.831, X + r].map(h => rodY(g, iron, s * h, 0, 0.285, 0.026, 1))
      rodX(g, iron, (s * (X + x)) / 2, y + r, 0.285, 0.026, X - x)
      for (const d of [x, X])
        tube(
          g,
          iron,
          Array.from({ length: 18 }, (_, i) => [
            s * (d + (d === X ? 1 : -1) * r * cos((PI * i) / 34)),
            y + r * sin((PI * i) / 34),
            0.285,
          ]),
          0.026
        )
      const mass = box(g, orange, s * (X + r), 0, 0.285, 0.494, 0.741, 0.493)
      box(g, steel, s * 1.453, 0, 0.182, 0.162, 2.94, 0.36)
      return (t, v) => {
        mass.position.y = -v
        lines.forEach((l, i) => {
          const low = i ? -v + 0.38 : v + 0.74
          l.scale.z = y - low - 0.009
          l.position.y = (y + low) / 2
        })
        for (const w of wheels) w.rotation.z = (-s * v) / r
      }
    })
    return measured(
      t => {
        board.position.y = a * sin(t)
        for (const update of sides) update(t, board.position.y)
      },
      '画板升降',
      () => board.position.y,
      '',
      tag('平衡锤', g, -2.51, 0, 0.56, -1),
      tag('画板', board, 0, 0, 0.48)
    )
  },
})
