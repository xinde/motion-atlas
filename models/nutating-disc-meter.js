import {
  model,
  range,
  bench,
  rodY,
  dark,
  glass,
  PI,
  sin,
  cos,
  iron,
  box,
  brass,
  group,
  ball,
  steel,
  sector,
  teal,
  TAU,
  orange,
  V,
  deg,
  tag,
} from '../lib/solid.js'
import { membrane } from '../lib/assemblies/flexible.js'
import { flow } from '../lib/flow.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 125,
  modern: true,
  cat: '水力',
  facets: {
    motion: ['流体 → 机械运动', '空间复合运动'],
    purpose: ['计数与测量'],
    scene: ['供水与灌溉', '仪器仪表'],
  },
  title: '倾斜圆盘容积水表',
  type: '流体 → 机械运动',
  desc: '隔板限制圆盘自转，圆盘在球形腔内章动，把定量流体送往出口。',
  detail:
    '倾斜圆盘的法线绕竖直轴进动，径向缺口保持朝向固定隔板。上下腔的空间依次扩张和缩小。中心探杆描出圆锥，顶端可带动计数机构。',
  english: {
    title: 'Nutating disc meter',
    summary: 'A slotted disc nutates inside a spherical measuring chamber.',
    detail:
      'The normal traces a cone while the slot stays aligned with a partition. Fluid pockets above and below the disc grow and shrink in sequence. The stem indicates the motion available for counting.',
  },
  keywords: '圆盘倾角 腔体直径',
  angle: 45,
  controls: [range('圆盘倾角', 7, 22, 1, 16, '°'), range('腔体直径', 3.2, 4.4, 0.05, 3.85)],
  build(g, [incline, diameter]) {
    const R = diameter / 2
    bench(g, -2.589, 6.647, 5.225)
    rodY(g, dark, 0, -2.398, 0, 0.987, 0.359)
    const shell = membrane(g, glass, 38, 64, 1.511 * PI)
    shell.rotation.y = -1.927
    shell.form(v => [R * sin(PI * v * 0.825), -R * cos(PI * v * 0.825)])
    rodY(g, iron, 0, (-2.219 - R) / 2, 0, 0.651, 2.259 - R)
    box(g, brass, (R + 0.359) / 2, 0, 0, R - 0.479, 0.729 * R, 0.082)
    const rotor = group(g)
    ball(rotor, steel, 0, 0, 0, 0.394)
    sector(rotor, teal, 0, 0, 0, R - 0.034, 0.387, 0.191, TAU - 0.191, 0.104).rotation.x = -PI / 2
    rodY(rotor, orange, 0, 1.138, 0, 0.097, 1.615)
    ball(rotor, brass, 0, 1.949, 0, 0.141)
    const flowPath = flow(
      g,
      v => {
        const a = 0.36 + v * (TAU - 0.72)
        return [R * 0.773 * cos(a), R * 0.411 * sin(a), R * 0.773 * sin(a)]
      },
      { count: 15, r: 0.082 }
    )
    return rig(
      t => {
        rotor.quaternion.setFromAxisAngle(V(0, 1, 0), t)
        rotor.rotateZ(incline * deg)
        rotor.rotateY(-t)
        flowPath(-t)
      },
      tag('章动圆盘', rotor, -1.186, 0.071, 0.406, -1),
      tag('计量探杆', rotor, 0, 1.879, 0),
      tag('固定隔板', g, R - 0.641, 0, 0.047)
    )
  },
})
