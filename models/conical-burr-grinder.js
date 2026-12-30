import {
  model,
  range,
  bench,
  tan,
  deg,
  dark,
  group,
  rodY,
  iron,
  brass,
  mesh,
  T,
  steel,
  orange,
  sin,
  PI,
  cos,
  box,
  sector,
  tag,
} from '../lib/solid.js'
import { washerY, pillar, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface, membrane } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 25,
  modern: true,
  cat: '加工',
  facets: { motion: ['旋转 → 旋转', '直线 → 直线'], purpose: ['研磨与抛光', '进给'], scene: ['家用电器'] },
  title: '咖啡机锥刀磨盘',
  type: '旋转 → 旋转',
  desc: '内外锥刀间隙随轴向调节而变化，沿剖面观察通道。',
  detail:
    '剖去外磨环的前半部，露出带斜齿的旋转内锥。内锥沿轴线升高时，同一高度处的半径增大，出口间隙收窄。齿形用于观察进料方向。',
  english: {
    title: 'Conical burr grinder',
    summary: 'A cutaway reveals the rotating cone and the gap to a stationary burr.',
    detail:
      'Raising the cone presents a wider radius at a fixed height, narrowing the grind gap. Slanted ribs indicate the feed direction. The teeth have a simplified profile.',
  },
  keywords: '锥角 轴向间距',
  angle: 49,
  controls: [range('磨锥半角', 14, 25, 1, 19, '°'), range('轴向间距', 0.03, 0.51, 0.02, 0.27)],
  build(g, [half, gap]) {
    bench(g, -2.283, 5.441, 4.161)
    const slope = tan(half * deg)
    washerY(g, dark, 0, -1.919, 0, 0.73, 0.277, 0.68)
    const spindle = group(g, 0, -gap, 0)
    rodY(spindle, iron, 0, -0.942, 0, 0.26, 1.495)
    rodY(spindle, brass, 0, 0.756, 0, 0.179, 1.123)
    const core = mesh(spindle, new T.CylinderGeometry(0.86 - slope, 0.86 + slope, 2, 72), steel)
    for (let i = 0; i < 16; i++) {
      const ridge = gridSurface(spindle, i % 4 === 0 ? orange : iron, 20, 4)
      ridge.reshape((v, w) => {
        const y = 1.974 * v - 0.987,
          r = 0.859 - y * slope + 0.055 * sin(w * PI),
          a = (i * PI) / 8 + 0.47 * v + 0.184 * w
        return [r * cos(a), y, r * sin(a)]
      })
    }
    const housing = group(g)
    for (const s of [-1, 1]) {
      pillar(g, s * 1.779, -2.283, 0.66, 0, 0.388, 0.531)
      box(g, brass, s * 1.542, 0.091, -0.204, 0.323, 1.221, 0.355)
    }
    const shell = membrane(housing, dark, 4, 54, -PI)
    shell.form(
      v =>
        [
          [1.421, -0.682],
          [0.948 + slope * 0.682, -0.682],
          [0.948 - slope * 0.425, 0.425],
          [1.421, 0.425],
          [1.421, -0.682],
        ][v * 4]
    )
    sector(housing, orange, 0, 0.516, 0, 1.413, 1.047, 0, PI, 0.131).rotation.x = -PI / 2
    return rig(
      t => {
        spindle.rotation.y = t
      },
      tag('内锥刀', core, 0.597, 0.013, 0.652),
      tag('固定磨环', housing, -1.255, 0.259, 0.036, -1)
    )
  },
})
