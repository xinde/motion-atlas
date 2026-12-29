import {
  PI,
  cos,
  tan,
  deg,
  round,
  group,
  model,
  range,
  pick,
  pin,
  bore,
  ring,
  box,
  rodY,
  ball,
  tag,
  bench,
  dark,
  iron,
  bright,
  brass,
  orange,
  paint,
} from '../lib/solid.js'
import { gearbox } from '../lib/bevel.js'
import { lifterStand } from '../lib/cam.js'
import { bandFace } from '../lib/assemblies/cam-surfaces.js'

export default model({
  refs: [95, 272],
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线', '空间复合运动'], purpose: ['往复驱动'], scene: ['泵与压缩机', '发动机'] },
  title: '斜盘推杆机构',
  type: '空间旋转 → 轴向往复',
  desc: '推杆顶住倾斜的盘面。斜盘每转一圈，推杆经历一次上升和下降。',
  detail:
    '倾角增大或接触点离中心更远时，轴向行程都会增大。图 272 的推杆方向沿斜侧面布置。这里用倾斜的整套支承展示盘面与顶杆的空间关系。',
  english: {
    title: 'Swashplate follower',
    summary:
      'The follower rests against an inclined disc. Each revolution of the disc raises and lowers it once.',
    detail:
      'Increase the tilt or move the contact point farther from the center to lengthen the axial stroke. Fig. 272 places the follower along the sloping side. Tilting the support assembly reveals the spatial relationship between the disc and rod.',
    aliases: { 95: 'Vertical swashplate', 272: 'Inclined disc cam' },
  },
  controls: [
    range('盘面倾角', 5, 27, 1, 18, '°'),
    range('接触半径', 0.49, 1.354, 0.001, 1.15),
    pick('轴线方向', ['竖直', '斜置']),
  ],
  aliases: { 95: '立轴斜盘', 272: '斜面盘形凸轮' },
  presets: { 272: [16, 1.15, 1] },
  build(g, [a, x, k]) {
    bench(g, -2.51, 6.143, 3.884)
    const support = group(g, -0.336, -0.518, 0)
    support.rotation.z = k ? PI / 3 : 0
    const axis = gearbox(support),
      wheel = group(axis)
    const slope = tan(a * deg)
    bandFace(wheel, orange, t => {
      const h = slope * cos(t)
      return [
        [0.117, 0.117 * h - 0.131],
        [0.117, 0.117 * h],
        [1.668, 1.668 * h],
        [1.668, 1.668 * h - 0.131],
      ]
    })
    ring(wheel, iron, 0, 0, -0.132, 0.296, bore, 0.552)
    pin(axis, 0, 0, -1.991, 0.257)
    ring(axis, paint, 0, 0, -1.465, 0.379, 0.124, 0.941)
    const slide = group(support, x)
    ball(slide, brass, 0, 0, 0, 0.153)
    rodY(slide, bright, 0, 1.36, 0, 0.107, 2.548)
    rodY(slide, iron, 0, 2.641, 0, 0.217, 0.125)
    lifterStand(support, x, 1.514, -1.988, 0, 2.003 - x)
    if (k) {
      box(g, dark, 1.011, -1.837, 0, 0.489, 1.341, 0.54)
      box(g, iron, 1.891, -0.109, -0.477, 0.282, 4.786, 0.362)
    }
    return {
      move(t) {
        wheel.rotation.z = t
        slide.position.y = x * slope * cos(t) + 0.157 / cos(a * deg)
      },
      labels: [tag('斜盘', wheel, -1.164, 0.103, 0.085, -1), tag('推杆', slide, 0, 1.838, 0.121)],
      metric: '理论行程 ' + round(2 * x * slope, 3),
    }
  },
})
