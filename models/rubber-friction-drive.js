import {
  group,
  bench,
  post,
  bore,
  ring,
  disc,
  turned,
  tag,
  model,
  range,
  iron,
  steel,
  brass,
  orange,
  belt,
} from '../lib/solid.js'

export default model({
  refs: [413],
  cat: '摩擦',
  facets: { motion: ['直线 → 直线', '旋转 → 旋转'], purpose: ['夹紧', '动力传递'], scene: ['工业传动'] },
  title: '压紧式橡胶摩擦轮',
  type: '轴向夹紧 → 径向胀大',
  desc: '两块金属夹板挤压橡胶盘，使它的边缘向外伸出，逐渐压入另一只轮的 V 形槽。',
  detail:
    '切到俯视图，调节夹紧量可以同时看见轮宽变窄、外径增大。模型用设定的几何关系近似橡胶变形，达到接触位置后按理想滚动给出速比。',
  english: {
    title: 'Rubber friction drive',
    summary:
      'Two plates squeeze a rubber disc. Its rim expands into the V-groove of the other wheel to engage the drive.',
    detail:
      'From above, increase the clamping travel. The disc narrows as its diameter grows. A prescribed geometric relation approximates the rubber deformation. Once the rims touch, ideal rolling sets the speed ratio.',
  },
  controls: [range('夹紧程度', 0, 100, 1, 100, '%'), range('槽底半径', 0.862, 1.293, 0.001, 1.067)],

  build(g, [p, R]) {
    const r = 1.342,
      d = R + r + 0.012,
      x = r - d * 0.5 - d * 0.5,
      X = x + d,
      h = -2.052
    bench(g, h, 7.421, 4.27)
    for (const v of [x, X]) post(g, v, 0, h, -1.361, 1.254)
    const left = turned(g, iron, x, 0, 0, [
      [-0.717, R + 0.398],
      [-0.425, R + 0.398],
      [0, R],
      [0.425, R + 0.398],
      [0.717, R + 0.398],
    ])
    disc(left, orange, R * 0.648, 0, 0.736, 0.089, 0.041)
    const wheel = group(g, X)
    const u = p / 100,
      w = 0.545 - 0.199 * u,
      r1 = r - 0.223 * (1 - u)
    turned(wheel, belt, 0, 0, 0, [
      [-w, r1 - 0.447],
      [0, r1],
      [w, r1 - 0.447],
    ])
    for (const i of [-1, 1]) ring(wheel, steel, 0, 0, i * (w + 0.076), r - 0.47, bore, 0.143)
    disc(wheel, orange, 0.681, 0, w + 0.169, 0.071, 0.042)
    ring(wheel, brass, 0, 0, w + 0.336, 0.318, bore, 0.418)
    return {
      move(t) {
        wheel.rotation.z = t
        left.rotation.z = p >= 95 ? (-t * r) / R : 0
      },
      labels: [tag('橡胶盘', wheel, -0.876, 0.614, 0), tag('螺母', wheel, 0, 0, w + 0.577, 1, 1)],
      metric: p < 95 ? '放松' : '压紧传动',
    }
  },
})
