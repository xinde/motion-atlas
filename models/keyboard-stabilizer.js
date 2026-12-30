import {
  model,
  range,
  bench,
  box,
  teal,
  group,
  rodX,
  bright,
  iron,
  disc,
  brass,
  dark,
  rodY,
  orange,
  coil,
  steel,
  mix,
  sin,
  PI,
  tag,
} from '../lib/solid.js'
import { ceramic, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 48,
  modern: true,
  cat: '连杆',
  facets: {
    motion: ['摆动 → 直线', '空间复合运动'],
    purpose: ['平衡与补偿', '导向与支承'],
    scene: ['音响与电子'],
  },
  title: '机械键盘长键平衡杆',
  type: '摆动 → 直线',
  desc: '从空格键一端按下，弯曲钢丝同步拉低另一端。',
  detail:
    '长键两端的滑块由弯折钢丝联接。靠近按压侧的滑块先消除间隙，钢丝绕长边转动后带动远端下降。用细小的倾斜表示空程，橙色压头标明受力位置。',
  english: {
    title: 'Keyboard stabilizer',
    summary: 'A bent stabilizer wire couples the two ends of a wide key.',
    detail:
      'The near slider takes up the clearance first. The long section of wire then rotates and draws the far slider down. The orange pad marks the press point and slight key tilt reveals play.',
  },
  keywords: '受力点 间隙',
  angle: 91,
  controls: [range('受力点', -1.96, 1.96, 0.07, -1.47), range('钢丝间隙', 0.01, 0.11, 0.01, 0.05)],
  build(g, [press, play]) {
    bench(g, -1.123, 7.483, 3.436)
    box(g, teal, 0, -0.976, 0, 6.945, 0.277, 3.033)
    const z = -0.533,
      span = 2.09
    const wire = group(g, 0, -0.424, z)
    rodX(wire, bright, 0, 0, 0, 0.064, 2 * span)
    const slides = []
    for (const s of [-1, 1]) {
      const x = s * span
      box(g, iron, x * 0.784, -0.674, z, 0.223, 0.317, 0.291)
      disc(wire, bright, x, 0, 0.501, 0.064, 1.026)
      rodX(wire, brass, x + s * 0.122, 0, 0.987, 0.063, 0.252)
      const slide = group(g, x, 0, 0.438)
      box(slide, iron, 0, 0.208, -0.091, 0.331, 0.181, 0.759)
      box(slide, dark, 0, 0.363, 0, 0.447, 0.128, 0.775)
      slides.push([slide, s])
    }
    const key = group(g)
    box(key, ceramic, 0, 0, 0.075, 5.998, 0.499, 1.911, 0.185)
    rodY(key, orange, press, 0.316, 0.17, 0.325, 0.132)
    const spring = coil(g, steel, [0, -0.816, 0], [0, 0.592, 0], 0.249, 0.022, 7)
    return rig(
      (t, u) => {
        const a = mix(-0.903, -0.039, u),
          h = -0.424 - 0.987 * sin(a)
        wire.rotation.x = a
        const tilt = (-press / 1.96) * play * 0.41 * sin(PI * u)
        for (const [o, s] of slides) o.position.y = h + 0.021 + s * tilt
        key.position.y = h + 0.707
        key.rotation.z = tilt / span
        spring.join([0, -0.801, 0], [0, key.position.y - 0.287, 0])
      },
      tag('同步钢丝', wire, -1.245, 0, 0, -1, 1),
      tag('长键帽', key, press, 0.299, 0.416),
      tag('从动滑块', slides[1][0], 0, 0.204, 0.264)
    )
  },
})
