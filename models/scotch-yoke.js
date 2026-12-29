import {
  PI,
  cos,
  sin,
  place,
  model,
  range,
  pick,
  round,
  bench,
  post,
  arm,
  slotted,
  pin,
  bore,
  group,
  box,
  ring,
  bolt,
  polygon,
  rodX,
  tag,
  steel,
  orange,
  paint,
  dark,
  bright,
  iron,
  brass,
} from '../lib/solid.js'
import { balancedWheel } from '../lib/assemblies/flywheel.js'

export default model({
  refs: [93, 279],
  cat: '连杆',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动'], scene: ['发动机', '泵与压缩机', '自动化'] },
  title: '苏格兰轭',
  type: '旋转运动 → 简谐往复',
  desc: '曲柄销在长槽内上下滑动，只有水平方向的位移传递给滑架。',
  detail:
    '从正面看，滑架的水平位置始终等于销轴的横坐标。匀速旋转时，滑架在中间最快，在两端减速至零。图 279 的滑块用了可调衬块以补偿磨损，可切换销轴配合观察。',
  english: {
    title: 'Scotch yoke',
    summary:
      'The crankpin slides up and down in the slot. Only its horizontal motion passes through to the yoke.',
    detail:
      'In front view the yoke follows the horizontal coordinate of the pin exactly. At constant crank speed the yoke moves fastest at midstroke and stops at either end. Change the pin fitting to see the adjustable wear blocks used in Fig. 279.',
    aliases: { 93: 'Scotch yoke', 279: 'Adjustable Scotch yoke' },
    keywords: 'slotted yoke|crank and slot|reciprocating motion',
  },
  controls: [range('曲柄半径', 0.56, 1.24, 0.01, 1.04), pick('槽内配合', ['滚销', '衬块'])],
  legacy: 4,
  aliases: { 93: '苏格兰轭', 279: '可调衬块苏格兰轭' },
  angle: 48,
  presets: { 279: [1.04, 1] },
  keywords: '曲柄槽框机构 斯考奇轭 Scotch yoke',
  build(g, [r, shoe]) {
    const z = 0.733,
      x = 2.332,
      L = x + r + 0.493
    bench(g, -2.195, 6.268, 2.971)
    post(g, 0, 0, -2.195, -0.97, 0.298)
    const w = balancedWheel(g, 0, 0, r, -0.284, 1.473)
    arm(w, steel, r, 0.502, 0.21, 0.129)
    pin(w, r, 0, 0.421, 1.244)
    const slide = group(g, 0, 0, z)
    const a = r + (shoe ? 0.313 : 0.032),
      h = shoe ? 0.243 : 0.185
    const slot = slotted(slide, orange, 2 * a, 0, h + 0.184, 0.336, 0, 2 * a, h, [])
    place(slot, [0, -a], PI / 2)
    if (shoe) {
      const block = group(g, 0, 0, z)
      polygon(
        block,
        brass,
        [
          [-0.219, -0.27],
          [0.219, -0.27],
          [0.219, 0.27],
          [-0.219, 0.27],
        ],
        0,
        0.365,
        [[0, 0, bore]],
        0.01
      )
      for (const side of [-1, 1]) {
        box(block, dark, side * 0.224, 0, 0.196, 0.017, 0.527, 0.025, 0.004)
        bolt(block, side * 0.158, 0.204, 0.188, 0.039)
      }
      slide.userData.block = block
    } else ring(w, brass, r, 0, z + 0.284, 0.171, bore, 0.391, 0.011)
    for (const side of [-1, 1]) {
      const u = x * side,
        H = h + 0.12
      box(g, paint, u, -1.214, z, 0.46, 1.956, 0.666)
      ring(g, iron, u, 0, z, 0.372, 0.187, 0.584, 0.021).rotation.y = PI / 2
      ring(g, dark, u, 0, z, 0.187, 0.143, 0.672, 0.008).rotation.y = PI / 2
      bolt(g, u, -0.67, z + 0.344, 0.098)
      rodX(slide, bright, (side * (L + H)) / 2, 0, 0, 0.127, L - H)
    }
    return {
      move(t) {
        w.rotation.z = t
        slide.position.x = r * cos(t)
        if (shoe) place(slide.userData.block, [r * cos(t), r * sin(t)])
      },
      labels: [tag('滑架', slide, 0, a + 0.23, 0.17), tag(shoe ? '衬块' : '滚销', w, r, 0, 1.316, -1, 1)],
      metric: '往复行程 ' + round(2 * r),
    }
  },
})
