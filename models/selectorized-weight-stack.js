import {
  model,
  range,
  bench,
  rodY,
  steel,
  polygon,
  iron,
  PI,
  group,
  ring,
  bright,
  teal,
  paint,
  disc,
  orange,
  brass,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 140,
  modern: true,
  cat: '起重',
  facets: { motion: ['直线 → 直线', '触发 → 启停'], purpose: ['升降', '锁定与释放'], scene: ['运动器材'] },
  title: '健身器械配重插销组',
  type: '直线 → 直线',
  desc: '插销把选中的配重片连到提杆，提升时只带起该片及上面的配重。',
  detail:
    '插销对准所选配重片后，中心提杆带动该片和上面的整叠配重。其余配重片仍留在底座上。改变片数可观察分离位置，改变行程可检查导杆余量。',
  english: {
    title: 'Selectorized weight stack',
    summary: 'A selector pin couples one plate and all plates above it to the lifting rod.',
    detail:
      'The remaining plates stay seated. Change the selection to move the separation plane and change lift to see the free length of the guide rods.',
  },
  keywords: '插销层位 提杆高度',
  angle: 115,
  controls: [range('选中片数', 1, 8, 1, 5), range('提升高度', 0.66, 2.16, 0.03, 1.74)],
  build(g, [level, lift]) {
    bench(g, -2.812, 5.261, 3.474)
    const stack = []
    for (const x of [-1.447, 1.447]) rodY(g, steel, x, 0.038, 0, 0.125, 5.632)
    const cap = polygon(
      g,
      iron,
      [
        [-1.966, -0.418],
        [1.966, -0.418],
        [1.966, 0.418],
        [-1.966, 0.418],
      ],
      0,
      0.218,
      [[0, 0, 0.181]]
    )
    cap.rotation.x = -PI / 2
    cap.position.y = 2.922
    const shaft = group(g)
    const pitch = 0.312
    const y = i => -0.456 - i * pitch
    const chosen = y(level - 1)
    ring(shaft, steel, 0, chosen, 0, 0.145, 0.097, 0.229, 0.006)
    rodY(shaft, bright, 0, (chosen + 0.154 + 1.875) / 2, 0, 0.158, 1.875 - chosen - 0.154)
    if (level < 8) rodY(shaft, bright, 0, (chosen - 0.154 - 2.699) / 2, 0, 0.158, chosen - 0.154 + 2.699)
    for (let i = 0; i < 8; i++) {
      const marked = i === level - 1
      const open = marked
        ? [
            [-0.208, -0.646],
            [-0.208, 0.208],
            [0.208, 0.208],
            [0.208, -0.646],
          ]
        : []
      const bores = [
        [-1.447, 0, 0.151],
        [1.447, 0, 0.151],
      ]
      if (!marked) bores.push([0, 0, 0.19])
      const block = polygon(
        g,
        marked ? teal : paint,
        [[-1.923, -0.646], ...open, [1.923, -0.646], [1.923, 0.646], [-1.923, 0.646]],
        0,
        0.298,
        bores,
        0.008
      )
      block.rotation.x = -PI / 2
      stack.push(block)
    }
    const pin = group(g)
    disc(pin, orange, 0, 0, -0.387, 0.077, 0.926)
    disc(pin, brass, 0, 0, 0.118, 0.136, 0.118)
    return rig(
      (t, u) => {
        const dy = lift * smooth(phase(u, 0.186, 1))
        shaft.position.y = dy
        stack.forEach((o, i) => (o.position.y = y(i) + (i < level ? dy : 0)))
        pin.position.set(0, chosen + dy, 0.717 + 0.114 * (1 - smooth(phase(u, 0, 0.154))))
      },
      tag('选择插销', pin, 0, 0, 0.261),
      tag('提升杆', shaft, 0, 1.463, 0.164),
      tag('选中配重片', stack[level - 1], -1.245, -0.668, 0, -1)
    )
  },
})
