import {
  PI,
  sin,
  round,
  model,
  range,
  tag,
  bench,
  post,
  group,
  disc,
  rodY,
  box,
  turned,
  pulley,
  orange,
  brass,
  dark,
  iron,
  rope,
} from '../lib/solid.js'
import { rail } from '../lib/linkage.js'
import { cord, routing } from '../lib/bands.js'

export default model({
  refs: [358],
  cat: '带传动',
  facets: { motion: ['旋转 → 直线'], purpose: ['进给', '变速'], scene: ['机床'] },
  title: '锥鼓牵引滑台',
  type: '等角转动 → 可变进给',
  desc: '同样转过一个角度，在锥鼓粗端能卷入更多绳索，因而滑台移动得更远。',
  detail:
    '调节绕绳位置，比较绳速和滑台行程。示例用沿轴向选定的一个工作截面表示局部卷绕半径，避免把绕绳的轴向移动与牵引行程混在一起。',
  english: {
    title: 'Cone drum carriage',
    summary:
      'For the same angle of rotation, the wide end of the cone winds in more rope and pulls the carriage farther.',
    detail:
      'Change the winding position and compare rope speed and carriage travel. The model selects one cross section along the drum to set the working radius. This isolates the effect of radius from the rope’s sideways travel during winding.',
  },
  controls: [range('绕绳位置', 0, 100, 1, 48, '%'), range('转动半角', 29, 79, 1, 54, '°')],

  build(g, [v, a]) {
    const h = -2.202,
      x = -2.514,
      X = 2.393,
      R = 0.436 + v * 0.007,
      r = R + 0.054,
      y = 0.181
    bench(g, h, 8.336, 4.771)
    post(g, x, y, h, -1.861, 1.773)
    post(g, X, y, h, -1.866, 1.729)
    const drum = group(g, x, y),
      z = (v / 50 - 1) * 1.16
    turned(drum, orange, 0, 0, 0, [
      [-1.356, 0.375],
      [1.354, 1.197],
    ])
    const end = pulley(g, X, y, z, 0.569, iron, 0.27, 4)
    const path = routing([
      [x, y, r],
      [X, y, 0.622],
    ])
    const line = cord(g, rope, 0.042, 288, 10, true)
    line.setPath(u => [...path.point(path.L * u), z])
    rail(g, h, 0.104, 5.548, 1.693)
    const pad = group(g)
    box(pad, iron, 0, h + 0.487, 1.696, 1.146, 0.351, 0.816)

    const bracket = rodY(pad, dark, 0, 0, 1.765, 0.093, 1)
    const grip = disc(pad, brass, 0, 0, 0, 0.091, 1)
    const low = path.parts[1]
    return {
      move(t) {
        const angle = ((a * PI) / 180) * sin(t),
          q = low.point(0.46 + (angle * r) / low.length)
        drum.rotation.z = angle
        end.rotation.z = (angle * r) / 0.622
        pad.position.x = q[0]
        bracket.scale.z = q[1] - 0.099 - (h + 0.669)
        bracket.position.y = (q[1] - 0.099 + h + 0.669) / 2
        grip.scale.z = 1.731 - z - 0.067
        grip.position.set(0, q[1], (1.731 + z + 0.067) / 2)
      },
      labels: [tag('锥鼓', drum, -0.65, 0.31, 0.969, -1), tag('滑台', pad, 0, h + 0.49, 2.141)],
      metric: '牵引行程 ' + round(((2 * a * PI) / 180) * r),
    }
  },
})
