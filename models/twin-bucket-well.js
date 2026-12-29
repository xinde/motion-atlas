import { sin, cos, model, range, post, bench, pulley, tag, dark, iron } from '../lib/solid.js'
import { pool } from '../lib/flow.js'
import { cord } from '../lib/bands.js'
import { pail } from '../lib/assemblies/well-bucket.js'

export default model({
  refs: [458],
  cat: '起重',
  facets: { motion: ['直线 → 直线'], purpose: ['升降', '换向'], scene: ['供水与灌溉'], also: ['滑轮'] },
  title: '双桶井架',
  type: '绳轮换向 → 双桶交替',
  desc: '两只吊桶各占长绳一端。提起满桶时空桶下沉，交换载荷后反向牵引。',
  detail:
    '看上方滑轮两侧的直绳。两侧垂直长度一增一减，相加保持不变。调节轮径会改变带动同样升降距离所需的转角。',
  english: {
    title: 'Twin bucket well',
    summary:
      'A bucket hangs from each end of a rope. The empty one descends as the full one rises, then they exchange roles.',
    detail:
      'Watch the straight runs on either side of the pulley. One shortens by exactly the amount the other lengthens. Change the pulley diameter to see how far it must rotate for the same lift.',
  },
  controls: [range('轮半径', 0.719, 1.187, 0.003, 0.887), range('提水高度', 1.473, 2.481, 0.003, 2.208)],

  build(g, [r, H]) {
    const h = -2.887,
      Y = 1.461
    bench(g, h, 5.39, 3.513)
    pool(g, 0, h + 0.967, 0, 4.927, 2.546, 0.871)
    post(g, 0, Y, h, -0.891, 0.468)
    const wheel = pulley(g, 0, Y, 0, r - 0.055, iron, 0.547)
    const cable = cord(g, dark, 0.04, 128)
    const pair = [pail(g, -r, 0.408), pail(g, r, 0.408)]
    return {
      move(t) {
        wheel.rotation.z = (H * 0.5 * sin(t)) / r
        for (const [j, { b, cargo }] of pair.entries()) {
          const i = j * 2 - 1
          b.position.y = h + 1.176 + (H * (1 + i * sin(t))) / 2
          cargo.visible = i * cos(t) > 0
        }
        cable.wrap(
          [
            [-r, pair[0].b.position.y, 0],
            [0, Y, -r + 0.049],
            [r, pair[1].b.position.y, 0],
          ],
          0
        )
      },
      labels: [tag('绳轮', wheel, 0, 0, 0.558), tag('水桶', pair[0].b, 0, -0.441, 0.422, -1)],
    }
  },
})
