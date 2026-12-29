import {
  PI,
  sin,
  deg,
  range,
  model,
  round,
  group,
  bore,
  ring,
  polygon,
  slotted,
  bench,
  post,
  tag,
  orange,
  iron,
  bright,
  brass,
} from '../lib/solid.js'

export default model({
  refs: [409],
  cat: '量具',
  facets: {
    motion: ['摆动 → 摆动'],
    purpose: ['行程调节', '计数与测量'],
    scene: ['测绘制图', '手动工具'],
    also: ['绘图'],
  },
  title: '比例规',
  type: '双臂开合 → 尺寸缩放',
  desc: '调整两腿交点的位置，可以让上下两对针尖以固定比例张开。',
  detail:
    '两侧三角形相似。移动枢轴让两段臂长之比增大，即使张开角不变，下面两针之间的距离也会变大。把比例调回 1，可以核对两端开度。',
  english: {
    title: 'Proportional dividers',
    summary:
      'Move the pivot where the legs cross to set the ratio between the openings of the two pairs of points.',
    detail:
      'The triangles on either side of the pivot are similar. Increase the arm ratio and the lower points spread farther apart at the same angle. Set the ratio back to 1 to check that the openings match.',
  },
  controls: [range('放大比例', 1, 3.8, 0.1, 2.3, '×'), range('张开半角', 12, 39, 1, 28, '°')],

  build(g, [k, a]) {
    const b = 4.562 / (k + 1),
      B = b * k,
      y = (B - b) / 2
    bench(g, -2.914, 5.737, 2.854)
    post(g, 0, y, -2.914, -0.934, 0.704)
    const arms = [0, 1].map(i => {
      const p = group(g, 0, y, 0.13 + i * 0.321)
      const rule = slotted(p, i ? orange : iron, 3.871, 0, 0.187, 0.128, 0.413, 3.09, 0.126, [])
      rule.position.x = 0.297 - b
      for (const side of [-1, 1]) {
        const end = side < 0 ? -b : B
        polygon(
          p,
          bright,
          [
            [end, 0],
            [end - 0.445 * side, -0.158],
            [end - 0.445 * side, 0.158],
          ],
          0,
          0.141,
          [],
          0.002
        )
      }
      ring(p, brass, 0, 0, 0.091, 0.273, bore, 0.059)
      return p
    })
    return {
      move(t) {
        const u = (0.656 + 0.344 * sin(t)) * a * deg
        arms[0].rotation.z = -PI / 2 - u
        arms[1].rotation.z = -PI / 2 + u
      },
      labels: [tag('比例枢轴', g, 0, y, 0.784, -1), tag('长臂', arms[1], B * 0.73, 0, 0.107, 1, 1)],
      metric: '长短臂比 ' + round(k) + ' ∶ 1',
    }
  },
})
