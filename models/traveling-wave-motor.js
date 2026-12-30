import {
  model,
  range,
  bench,
  dark,
  iron,
  TAU,
  group,
  box,
  bright,
  orange,
  teal,
  steel,
  rodY,
  cos,
  PI,
  sin,
  deg,
  max,
  hypot,
  tag,
} from '../lib/solid.js'
import { washerY, copper, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 35,
  modern: true,
  cat: '摩擦',
  facets: {
    motion: ['柔性变形', '旋转 → 旋转'],
    purpose: ['动力传递', '导向与支承'],
    scene: ['摄影与影像', '微机电'],
    also: ['振动'],
  },
  title: '超声波对焦马达',
  type: '柔性变形',
  desc: '环上行波使表面质点沿椭圆运动，摩擦带动压紧转子。',
  detail:
    '两组正交波相加，齿顶在法向起伏的同时产生切向微动。改变相位差可让行波减弱或换向。橙色齿突出质点轨迹，位移已放大，转子速度仅表示趋势。',
  english: {
    title: 'Traveling-wave motor',
    summary: 'Two standing waves launch a traveling disturbance around a stator.',
    detail:
      'The tooth tips move both vertically and tangentially. Change the phase difference to reverse travel or approach a standing pattern. Motion is enlarged. Rotor speed indicates the trend only.',
  },
  keywords: '相位差 波数',
  angle: 76,
  controls: [range('激励相位差', -90, 90, 5, 75, '°'), range('波数', 2, 5, 1, 3)],
  build(g, [delta, count]) {
    bench(g, -1.169, 5.647, 4.914)
    washerY(g, dark, 0, -0.978, 0, 1.985, 0.996, 0.367)
    washerY(g, copper, 0, -0.694, 0, 1.842, 1.283, 0.189)
    washerY(g, iron, 0, -0.144, 0, 1.234, 1.028, 1.249)
    const teeth = []
    for (let i = 0; i < 36; i++) {
      const a = (i * TAU) / 36
      const holder = group(g)
      holder.rotation.y = -a
      const tooth = box(holder, i ? bright : orange, 1.563, 0, 0, 0.514, 1, 0.139, 0.016)
      teeth.push([tooth, a])
    }
    const rotor = group(g)
    washerY(rotor, teal, 0, 0.347, 0, 1.851, 1.257, 0.319)
    washerY(rotor, steel, 0, 0.573, 0, 1.577, 1.297, 0.128)
    for (let i = 0; i < 8; i++)
      rodY(rotor, i ? iron : orange, 1.716 * cos((i * PI) / 4), 0.526, 1.716 * sin((i * PI) / 4), 0.091, 0.054)
    return rig(
      t => {
        const a = cos(t),
          b = cos(t - delta * deg),
          norm = max(1, hypot(a, b))
        for (const [tooth, theta] of teeth) {
          const q = theta * count
          const h = 0.58 + (0.189 * (a * cos(q) + b * sin(q))) / norm
          tooth.position.set(1.563, -0.584 + h / 2, (0.065 * (a * sin(q) - b * cos(q))) / norm)
          tooth.scale.y = h
        }
        rotor.rotation.y = (t * 0.52 * sin(delta * deg)) / count
      },
      tag('振动齿', teeth[0][0], 0, 0.286, 0),
      tag('摩擦转子', rotor, -1.352, 0.466, 0.872, -1)
    )
  },
})
