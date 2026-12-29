import {
  PI,
  cos,
  asin,
  xy,
  clamp,
  range,
  round,
  model,
  post,
  bench,
  group,
  arm,
  box,
  ring,
  pin,
  bore,
  rodY,
  place,
  strut,
  tag,
  orange,
  dark,
  brass,
  bright,
  steel,
  iron,
} from '../lib/solid.js'
import { bevel, bevelAngle, lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'
import { connecting } from '../lib/linkage.js'
import { point } from '../lib/assemblies/drill-bit.js'

export default model({
  refs: [366],
  cat: '齿轮',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 旋转'],
    purpose: ['进给', '切削与成形'],
    scene: ['机床', '金属加工'],
    also: ['加工'],
  },
  title: '踏板进给钻床',
  type: '旋转与进给 → 钻轴复合运动',
  desc: '手柄通过锥齿轮带动竖轴旋转，脚踏杆负责进给。钻轴能沿键槽上下滑动。',
  detail:
    '调整齿数和进给行程，分别观察钻轴的转数与高度。大齿轮转动时，轴向滑动的主轴从小齿轮的中心穿过。脚踏连杆与旋转主轴用独立套环连接。',
  english: {
    title: 'Treadle-feed drill',
    summary:
      'A crank and bevel gears turn the drill spindle. A foot pedal feeds it up and down along a keyway.',
    detail:
      'Change the tooth count and feed stroke to compare spindle rotation and height. As the large gear rotates, the spindle slides through the center of the pinion. A separate collar couples the pedal linkage to the rotating spindle.',
  },
  controls: [range('手柄转数', 2, 6, 1, 3, ' 圈'), range('进给行程', 0.438, 1.182, 0.003, 0.849)],

  build(g, [n, L]) {
    const h = -4.412,
      H = 1.469,
      x = -0.497
    bench(g, h, 6.53, 3.491)
    const root = group(g, x, H)
    root.rotation.x = PI / 2
    const driveAxis = lateral(root),
      A = bevel(driveAxis, 26, 16, 0.082, orange),
      B = bevel(root, 16, 26, 0.082, steel)
    pin(driveAxis, 0, 0, 0.264, 3.146)
    const hand = connecting(driveAxis, iron, 0.913, 2.782)
    pin(hand, 0.913, 0, -0.139, 0.746)
    bearing(g, x + 2.297, H, h)
    const drill = group(g, x)
    rodY(drill, bright, 0, 1.349, 0, 0.105, 4.784)
    point(drill, -1.431)
    const sleeve = ring(g, dark, x, 0, 0, 0.261, 0.116, 0.269)
    sleeve.rotation.x = PI / 2
    const pivot = [-1.697, -2.127]
    post(g, ...pivot, h, -0.889, 1.009)
    const pedal = arm(g, iron, 3.626, 0.626, 0.182, 0.139, {
      bush: false,
      flat: true,
      holes: [
        [0, 0, bore],
        [0.934, 0, bore],
      ],
    })
    const rod = strut(g, brass, [0, 0, 0], [1, 0, 0], 0.068)
    const guide = group(g, x)
    box(guide, iron, -1.094, 0, 0.513, 2.439, 0.196, 0.187)
    box(guide, iron, 0, 0, 0.291, 0.249, 0.187, 0.316)
    return {
      move(t) {
        const shift = (1 - cos(t)) * L * 0.5
        drill.position.y = -shift
        hand.rotation.z = A.rotation.z = n * t
        drill.rotation.y = -(B.rotation.z = bevelAngle(n * t, 26, 16))
        guide.position.y = sleeve.position.y = 2.78 - shift
        const a = asin(clamp(0.569 - shift / 0.937, -0.862, 0.862))
        place(pedal, xy(...pivot, -0.934, a), a)
        const p = xy(...pivot, -0.934, a)
        rod.join([...p, 0.472], [p[0], guide.position.y - 0.106, 0.472])
      },
      labels: [tag('钻轴', drill, 0, -0.697, 0.127, -1), tag('输入锥轮', A, 0, 0, 1.187)],
      metric: '每周期钻轴转 ' + round((n * 26) / 16) + ' 圈',
    }
  },
})
