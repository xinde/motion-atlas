import {
  TAU,
  abs,
  xy,
  place,
  bench,
  post,
  pulley,
  box,
  tag,
  range,
  pick,
  model,
  steel,
  orange,
  iron,
  teal,
  paint,
} from '../lib/solid.js'
import { band } from '../lib/bands.js'

export default model({
  refs: [383],
  cat: '加工',
  facets: { motion: ['旋转 → 旋转', '旋转 → 直线'], purpose: ['进给', '张紧'], scene: ['纺织与缝纫'] },
  title: '织物整理辊',
  type: '放卷 → 整理与收卷',
  desc: '布从一卷送到另一卷，中间的工作辊与布面接触。改变中间辊的表面和转速，比较相对运动。',
  detail:
    '每根辊轴的方向取决于布料从哪一侧经过。这里采用连续布带，假设两只卷辊线速度相同。中间辊可有不同表面速度，实际速比由工艺决定。',
  english: {
    title: 'Fabric finishing rolls',
    summary:
      'Fabric passes between two reels over working rolls. Change the roll surface and speed to compare relative motion.',
    detail:
      'The side on which the cloth passes each roll determines its direction of rotation. This model assumes a continuous web and equal surface speeds at the two reels. The working rolls can run at different speeds according to the finishing process.',
  },
  controls: [pick('整理表面', ['光面', '刷条']), range('工作辊速比', 0.56, 1.9, 0.01, 1.25, '×')],

  build(g, [k, q]) {
    const L = 1.846,
      r = 0.724,
      R = 0.867,
      h = -2.981
    bench(g, h, 4.737, 4.543)
    const rows = [
      [0, -L, r],
      [0.086, 0, -R],
      [0, L, r],
    ]
    const parts = rows.map(([x, y, r], i) => {
      post(g, x, y, h, -1.773 - i * 0.115, 1.376)
      const p = pulley(g, x, y, 0, abs(r) - (k && i === 1 ? 0.101 : 0), i === 1 ? orange : steel, 2.197, 0)
      if (i === 1 && k)
        for (let j = 0; j < 28; j++) {
          const a = (j * TAU) / 28
          place(box(p, iron, 0, 0, 0, 0.115, 0.055, 2.133, 0.013), xy(0, 0, R - 0.064, a), a)
        }
      return p
    })
    for (const s of [-1, 1]) box(g, paint, s * 1.907, -0.456, -1.344, 0.23, 5.053, 0.22)
    band(g, rows, 0, 1.848, 0.032, null, teal, false)
    return {
      move(t) {
        parts.forEach((o, i) => (o.rotation.z = i === 1 ? (-q * t * r) / R : t))
      },
      labels: [tag('整理辊', parts[1], 0, 0, 1.164), tag('布卷', parts[2], 0, 0, 1.171, -1)],
    }
  },
})
