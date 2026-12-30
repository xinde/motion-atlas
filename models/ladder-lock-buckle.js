import { model, range, group, orange, teal, disc, bright, box, dark, deg, cos, sin, tag } from '../lib/solid.js'
import { panel, blade, stud, rig } from '../lib/assemblies/exhibit.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [],
  project: 20,
  modern: true,
  cat: '摩擦',
  facets: {
    motion: ['旋转 → 摆动', '直线 → 摆动'],
    purpose: ['张紧', '夹紧'],
    scene: ['日用器具', '运动器材'],
  },
  title: '背包承重调节扣',
  type: '旋转 → 摆动',
  desc: '背带绕过两条横梁改变包角，转动扣体后织带松脱。',
  detail:
    '从侧面观察织带在横梁间形成的折返。扣体转动时入口和出口的方向不变，接触包角变化，松紧趋势随之改变。演示绳路，不计算摩擦系数。',
  english: {
    title: 'Ladder lock buckle',
    summary: 'Tilting the buckle changes how the strap wraps the two crossbars.',
    detail:
      'Both ends keep their direction while the central pair pivots. Inspect the changing contact arcs in profile. This is a routing model without a friction calculation.',
  },
  keywords: '穿带路径 扣体倾角',
  angle: 115,
  controls: [range('扣体倾角', 8, 34, 1, 22, '°'), range('横杆间距', 0.89, 1.48, 0.01, 1.22)],
  build(g, [tilt, length]) {
    panel(g, 6.712, 3.337)
    const lever = group(g, 0, 0, 0.133)
    const bar = blade(lever, orange, -length / 2, 0, 0, length, 0.562, 0.226, false)
    const strap = cord(g, teal, 0.08, 164, 9)
    for (const x of [-1, 1]) {
      disc(lever, bright, (x * length) / 2, 0, 0.37, 0.195, 0.538)
      stud(lever, (x * length) / 2, 0, 0.644, 0.123)
      box(g, dark, x * 2.829, -x * 0.815, 0.195, 0.553, 0.511, 0.361)
    }
    return rig(
      (t, u) => {
        const a = (lever.rotation.z = (u - 0.5) * tilt * 2 * deg)
        const X = (length / 2) * cos(a),
          Y = (length / 2) * sin(a)
        strap.wrap(
          [
            [-2.82, 0.815, 0],
            [-X, -Y, -0.203],
            [X, Y, 0.203],
            [2.82, -0.815, 0],
          ],
          0.493
        )
      },
      tag('调节横杆', bar, 0.02, 0.08, 0.561, -1),
      tag('背包织带', strap, 1.9, -0.52, 0, 1, 1)
    )
  },
})
