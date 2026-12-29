import {
  sqrt,
  group,
  bench,
  post,
  ring,
  disc,
  model,
  range,
  round,
  tag,
  iron,
  dark,
  bright,
  orange,
  brass,
} from '../lib/solid.js'

export default model({
  refs: [250],
  cat: '支承',
  facets: { motion: ['旋转 → 旋转'], purpose: ['导向与支承'], scene: ['机床', '工业传动'], also: ['摩擦'] },
  title: '双滚轮托轴',
  type: '轴转动 → 滚动支承',
  desc: '两只支承轮托起上方的转轴。转轴旋转时，两个接触点都带动支承轮反转。',
  detail:
    '调节两支承轮的间距，观察轴心的高度。小轴和支承轮的外缘线速度相同。这里适当留出显示间隙，未考虑接触变形。',
  english: {
    title: 'Roller shaft support',
    summary:
      'Two rollers support the shaft from below. The shaft drives each roller in the opposite direction at contact.',
    detail:
      'Change the roller spacing and watch the height of the shaft center. The shaft and roller rims have equal surface speeds. A small clearance makes the parts easier to distinguish. The model omits contact deformation.',
  },
  controls: [range('轴半径', 0.362, 0.785, 0.003, 0.584), range('支承半距', 1.101, 1.344, 0.003, 1.203)],

  build(g, [r, d]) {
    const R = 1.041,
      y = -0.446,
      H = y + sqrt((r + R + 0.005) ** 2 - d * d),
      h = -1.916
    bench(g, h, 5.723, 3.52)
    const shaft = group(g, 0, H, 0)
    ring(shaft, orange, 0, 0, 0, r, 0.174, 2.82)
    disc(shaft, dark, r * 0.748, 0, 1.424, 0.061, 0.029)
    const rollers = [-1, 1].map(s => {
      post(g, s * d, y, h, -1.044, 0.844)
      const p = group(g, s * d, y, 0)
      ring(p, iron, 0, 0, 0, R, 0.124, 1.187)
      ring(p, bright, 0, 0, 0.619, R, 0.887, 0.061)
      disc(p, brass, 0.716, 0, 0.613, 0.077, 0.043)
      return p
    })
    return {
      move(t) {
        shaft.rotation.z = t
        rollers.forEach(p => (p.rotation.z = (-t * r) / R))
      },
      labels: [tag('被托转轴', shaft, 0, 0, 1.446), tag('支承轮', rollers[0], 0, 0, 0.911, -1)],
      metric: '轴心高出支承轴 ' + round(H - y, 3),
    }
  },
})
