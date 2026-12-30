import {
  model,
  range,
  bench,
  box,
  dark,
  group,
  disc,
  steel,
  orange,
  ring,
  teal,
  brass,
  PI,
  tan,
  deg,
  max,
  tube,
  iron,
  cos,
  tag,
} from '../lib/solid.js'
import { pine, ceramic, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 143,
  modern: true,
  cat: '输送',
  facets: {
    motion: ['曲线轨迹', '直线 → 直线'],
    purpose: ['分离与分拣', '进给'],
    scene: ['输送设备', '包装设备'],
  },
  title: '物流滑块分拣机',
  type: '曲线轨迹',
  desc: '一组滑靴随主输送链前进，遇斜导轨后沿横杆移动推走包裹。',
  detail:
    '载杆沿主线前进，滑靴下方的随动销进入斜向导槽。横向位移由主线行程和分岔角确定。前后几个滑靴依次进入分流段，推动纸箱向支线移动。',
  english: {
    title: 'Sliding-shoe sorter',
    summary: 'A guide diverts sliding shoes across a moving conveyor.',
    detail:
      'A follower beneath each shoe meets the angled guide in sequence. Chain travel and the branch angle set the transverse offset. The package follows the leading shoes toward the outlet.',
  },
  keywords: '分岔角 链速',
  angle: 113,
  controls: [range('分岔角', 17, 34, 1, 27, '°'), range('主链速度', 0.6, 1.7, 0.05, 1.1)],
  build(g, [angle, speed]) {
    bench(g, -1.414, 9.179, 6.591)
    for (const z of [-2.756, 2.756]) box(g, dark, 0, -0.869, z, 8.729, 1.046, 0.288)
    const shoes = Array.from({ length: 7 }, (_, i) => {
      const o = group(g)
      disc(o, steel, 0, -0.192, 0, 0.119, 5.232)
      const shoe = group(o)
      box(shoe, orange, 0, 0.132, 0, 0.494, 0.324, 0.331)
      ring(shoe, teal, 0, -0.192, 0, 0.204, 0.149, 0.328)
      disc(shoe, brass, 0, -0.522, 0, 0.087, 0.154).rotation.x = -PI / 2
      return { o, shoe, i }
    })
    const rail = group(g, 0, -0.699, 0)
    function track(x) {
      return -1.706 + tan(angle * deg) * max(0, x + 1.291)
    }
    for (const s of [-1, 1])
      tube(
        rail,
        iron,
        Array.from({ length: 55 }, (_, i) => {
          const x = 8.518 * (i / 54 - 0.5)
          return [x, 0, track(x) + s * 0.141]
        }),
        0.056
      )
    const pack = group(g)
    box(pack, pine, 0, 0.453, 0, 1.801, 0.981, 1.322)
    box(pack, ceramic, 0, 0.961, 0, 0.344, 0.072, 1.332)
    return rig(
      t => {
        const x = -2.237 * cos(speed * t)
        for (const { o, shoe, i } of shoes) {
          o.position.x = x + (i - 3) * 0.647
          shoe.position.z = track(o.position.x)
        }
        pack.position.set(x, 0, track(x + 0.647) + 0.852)
      },
      tag('分拣滑靴', shoes[3].shoe, 0, 0.287, 0.125),
      tag('斜导轨', rail, 1.93, 0.141, track(1.93), -1),
      tag('待分拣包裹', pack, 0, 0.937, 0.424)
    )
  },
})
