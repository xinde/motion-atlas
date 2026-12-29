import { sin, bench, post, pulley, box, tag, range, round, model, orange, dark, iron } from '../lib/solid.js'
import { gear } from '../lib/gears.js'
import { wood } from '../lib/assemblies/woodwork.js'

export default model({
  refs: [388],
  cat: '加工',
  facets: { motion: ['旋转 → 直线'], purpose: ['进给'], scene: ['木工', '机床'], also: ['摩擦'] },
  title: '刨床夹辊送料',
  type: '双辊反转 → 板材平移',
  desc: '下辊支承工件，上方的齿形辊带动板材前进。上下辊反向旋转，接触面的速度方向相同。',
  detail:
    '调整板厚时上辊抬升，板材仍贴在下辊面上。一个周期演示前进与退回，模型按理想接触半径示意，不模拟压痕和材料切削。',
  english: {
    title: 'Planer feed rolls',
    summary:
      'The lower roll supports the board and a toothed upper roll feeds it. Their facing surfaces move the same way.',
    detail:
      'The rolls turn in opposite directions. Increasing board thickness raises the upper roll while the board stays on the lower one. Each cycle feeds the board forward and back using ideal contact radii. Indentation and cutting are omitted.',
  },
  controls: [range('板厚', 0.226, 0.817, 0.003, 0.4), range('进给半程', 0.515, 1.628, 0.003, 1.286)],

  build(g, [w, d]) {
    const R = 1.024,
      r = 0.762,
      y = -1.134,
      h = -2.529,
      Y = y + R + w + r + 0.019
    bench(g, h, 7.386, 4.39)
    for (const [a, z] of [
      [y, -1.619],
      [Y, -1.927],
    ])
      post(g, 0, a, h, z, 1.723)
    const lower = pulley(g, 0, y, 0, R, iron, 2.479, 6)
    const n = 23,
      m = (2 * r) / (n + 1.78)
    const upper = gear(g, 0, Y, 0, n, m, orange, { d: 2.329, window: 6 })
    const piece = box(g, wood, 0, y + R + w / 2 + 0.007, 0, 5.842, w, 1.906)
    for (const s of [-1, 1]) box(g, dark, s * 2.631, (y + h) * 0.5 + 0.207, 0, 0.387, y - h + 0.441, 0.723)
    return {
      move(t) {
        const x = d * sin(t)
        lower.rotation.z = -x / R
        upper.rotation.z = x / r
        piece.position.x = x
      },
      labels: [tag('送料齿辊', upper, 0, 0, 1.347), tag('板材', piece, -1.823, 0, 0.973, -1, 1)],
      metric: '总行程 ' + round(d * 2),
    }
  },
})
