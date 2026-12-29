import {
  TAU,
  sin,
  cos,
  atan2,
  sqrt,
  min,
  max,
  round,
  deg,
  model,
  range,
  pick,
  group,
  post,
  bench,
  turned,
  bore,
  tag,
  brass,
  orange,
  dark,
} from '../lib/solid.js'
import { sweep } from '../lib/helix.js'

export default model({
  refs: [488],
  cat: '船舶',
  facets: { motion: ['机械运动 → 流体', '旋转 → 直线'], purpose: ['推进与操舵'], scene: ['船舶'] },
  title: '螺旋桨',
  type: '轴的旋转 → 轴向推进',
  desc: '桨叶是一段带有螺距的扭曲翼面。靠近轴心的叶根倾角较大，靠近外缘的叶尖较平缓。',
  detail:
    '从侧面观察桨叶随半径变化的安装角。这里让各半径处的几何螺距相同，跟随局部螺旋线生成有厚度的截面。几何螺距未计入水的滑移。',
  english: {
    title: 'Screw propeller',
    summary:
      'Each blade twists along a helix. The section near the hub is steeply inclined and flattens toward the tip.',
    detail:
      'From the side, compare blade angle at different radii. The model builds each section around its local helix with a finite thickness and the same geometric pitch throughout. Pitch alone does not account for slip in water.',
    keywords: 'ship propulsion|impeller',
  },
  controls: [
    range('桨叶数量', 2, 6, 1, 3, ' 片'),
    range('几何螺距', 1.791, 4.998, 0.003, 3.921),
    pick('旋向', ['右旋', '左旋']),
  ],
  keywords: '船桨 推进器 叶轮',
  build(g, [n, P, k]) {
    const h = -2.518,
      hand = k ? -1 : 1
    bench(g, h, 5.628, 4.737)
    post(g, 0, 0, h, -1.611, 1.125)
    const p = group(g)
    turned(
      p,
      dark,
      0,
      0,
      0,
      [
        [-1.036, 0.266],
        [-0.612, 0.437],
        [-0.478, 0.456],
        [0.467, 0.448],
        [0.669, 0.389],
        [0.815, 0.276],
        [0.938, 0.132],
      ],
      bore
    )
    for (let i = 0; i < n; i++) {
      const blade = sweep(
        p,
        i === 0 ? orange : brass,
        u => {
          const r = 0.417 + 1.711 * u
          const arc = atan2(P / TAU, r),
            skew = 0.276 * u * u
          const c = min(0.717, (0.398 * r * TAU) / n) * sqrt(max(0.002, 1 - (u - 0.452) ** 2 / 0.304))
          return Array.from({ length: 28 }, (_, j) => {
            const a = (-j * TAU) / 28,
              y = c * cos(a),
              z = (0.093 - 0.036 * u) * sin(a) * sqrt(1 - 0.585 * cos(a))
            const th = skew + (y * cos(arc) - z * sin(arc)) / r
            return [r * cos(th), r * sin(th), hand * (y * sin(arc) + z * cos(arc))]
          })
        },
        54
      )
      blade.rotation.z = (i * TAU) / n
    }
    return {
      move(t) {
        p.rotation.z = hand * t
      },
      labels: [tag('桨叶', p, 1.614, 0.276, 0.101), tag('桨毂', p, 0, 0, 0.93, -1)],
      metric: '叶尖几何角 ' + round(atan2(P, TAU * 2.128) / deg, 1) + '°',
    }
  },
})
