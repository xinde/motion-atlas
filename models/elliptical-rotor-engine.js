import {
  PI,
  TAU,
  sin,
  cos,
  acos,
  atan2,
  model,
  range,
  pick,
  post,
  bench,
  box,
  sector,
  tag,
  orange,
  dark,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { centerline, lobed } from '../lib/pitch.js'
import { flow } from '../lib/flow.js'

export default model({
  refs: [429],
  cat: '活塞',
  facets: {
    motion: ['旋转 → 旋转', '机械运动 → 流体'],
    purpose: ['泵送', '动力传递'],
    scene: ['泵与压缩机', '发动机'],
    also: ['齿轮'],
  },
  title: '双椭圆转子机',
  type: '双转子反转 → 逐腔输送',
  desc: '上方进入的介质沿缸壁分成两路，由两只互相啮合的非圆转子带向下方。两轮瞬时转速不断变化。',
  detail:
    '两条二叶节曲线保持固定轴距，齿沿弧长等分。用剖开的外壳观察齿槽经过进出口的位置，流点只表示绕行方向，未模拟实际密封与泄漏。',
  english: {
    title: 'Elliptical rotor engine',
    summary:
      'Two meshing rotors carry fluid from top to bottom along opposite walls. Their speeds vary through each turn.',
    detail:
      'The two-lobed pitch curves maintain a fixed center distance. Teeth are spaced by equal arc lengths. Watch the tooth spaces pass the ports in the cutaway. Dots indicate the two flow paths. The model omits sealing and leakage.',
  },
  controls: [range('轮廓偏差', 6, 16, 1, 13, '%'), pick('分齿数', ['24 齿', '32 齿'])],

  build(g, [v, k]) {
    const D = 2.799,
      e = v / 100,
      n = 24 + 8 * k,
      h = -2.389
    const curve = centerline(u => (D * 0.5 * (1 - e * e)) / (1 + e * cos(2 * u)))
    const R = (D / 2) * (1 + e) + (0.781 * curve.L) / n / PI + 0.049
    bench(g, h, 7.382)
    const rotors = [],
      jets = []
    for (const i of [-1, 1]) {
      post(g, (i * D) / 2, 0, h, -0.929, 0.365)
      const x = (i * D) / 2
      rotors.push(lobed(g, x, 0, 0, curve, n, i < 0 ? orange : steel, i < 0 ? 0 : 0.5))
      const a = acos((D / 2 - 0.275) / R),
        b = i === 1 ? PI : 0
      sector(g, iron, x, 0, 0, R + 0.111, R, a + b, TAU - a + b, 0.654)
      sector(g, paint, x, 0, -0.411, R + 0.035, 0.128, acos(D / 2 / R) + b, TAU - acos(D / 2 / R) + b, 0.108)
      for (const u of [-1, 1]) box(g, dark, i * 0.324, u * (R + 0.121), 0, 0.143, 0.936, 0.612)
      jets.push(
        flow(
          g,
          [
            [i * 0.113, R + 0.53, 0.065],
            [i * 0.137, 1, 0.322],
            [x, R - 0.315, 0.377],
            [x + i * (R - 0.154), 0, 0.377],
            [x, -R + 0.31, 0.389],
            [i * 0.113, -0.928, 0.35],
            [i * 0.113, -R - 0.497, 0.065],
          ],
          { count: 13, r: 0.048 }
        )
      )
    }
    return {
      move(t) {
        rotors[0].rotation.z = t
        rotors[1].rotation.z = PI / 2 - t + atan2(e * sin(2 * t), 1 + e * cos(2 * t))
        for (const jet of jets) jet(2 * t)
      },
      labels: [tag('吸入端', g, 0, R + 0.243, 0.361, -1), tag('从动转子', rotors[1], 0.361, 0, 0.322)],
    }
  },
})
