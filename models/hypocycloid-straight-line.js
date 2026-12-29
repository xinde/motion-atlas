import {
  T,
  TAU,
  hole,
  plate as makePlate,
  PI,
  sin,
  group,
  arm,
  bench,
  post,
  pin,
  bore,
  pulley,
  rodY,
  ring,
  box,
  tag,
  iron,
  brass,
  dark,
  steel,
  orange,
  bright,
  model,
  range,
  round,
} from '../lib/solid.js'
import { gear, annulus } from '../lib/gears.js'

export default model({
  refs: [329],
  cat: '活塞',
  facets: {
    motion: ['旋转 → 直线'],
    purpose: ['导向与支承', '往复驱动'],
    scene: ['发动机', '泵与压缩机', '教学演示'],
    also: ['齿轮', '轮系'],
  },
  title: '内摆线直线机构',
  type: '行星滚动 → 精确直线',
  desc: '行星轮的直径正好是固定内齿圈的一半。选取节圆上的一点，它就沿着同一条直径来回移动。',
  detail:
    '按原书图 329，圆盘 C 带着偏心销公转，销上的行星轮 B 在固定内齿圈 D 中滚动。观察节圆上的连接点，公转和自转带来的水平位移正好抵消。把相位拖到 90° 和 270°，比较滑杆的两个行程端点。',
  english: {
    title: 'Hypocycloid straight line',
    summary:
      'The planet is half the diameter of the fixed ring gear. A point on its pitch circle travels along a diameter.',
    detail:
      'In figure 329 disc C carries the crankpin around the axis. Planet B rolls inside fixed ring D. At the joint on the pitch circle, the horizontal motions from orbit and spin cancel exactly. Compare the ends of the slider stroke at 90° and 270°.',
    keywords: 'Tusi couple|Cardan circles|Cardano|hypocycloid',
  },
  controls: [range('行星轮齿数', 14, 26, 2, 18, ' 齿'), range('节圆半径', 0.789, 1.147, 0.002, 0.947)],
  angle: 38,
  keywords: '图西偶 卡尔达诺 Hypocycloid',
  build(g, [n, r]) {
    const y = 1.431,
      length = 4 * r + 1.243,
      h = y - 2 * r - length - 0.324,
      m = (r * 2) / n
    bench(g, h, 6.23, 4.391)
    post(g, 0, y, h, -1.046, -0.296)
    const ringOuter = annulus(g, 0, y, 0, n * 2, m, iron, { rim: 0.308 })
    ring(ringOuter, dark, 0, 0, -0.623, 2 * r + 0.25, 2 * r + 0.191, 0.793)
    pulley(g, 0, y, -1.097, 2 * r + 0.249, dark, 0.139, 5)
    const carrier = group(g, 0, y, 0)
    // Brown, fig. 329, plate C. Bore the central shaft and orbiting journal.
    const carrierDisk = new T.Shape()
    carrierDisk.absarc(0, 0, 1.43 * r, 0, TAU)
    hole(carrierDisk, 0, 0, bore + 0.012)
    hole(carrierDisk, r, 0, bore + 0.012)
    makePlate(carrier, steel, carrierDisk, 0, 0, -0.416, 0.147, 0.012)
    pin(carrier, r, 0, -0.536, 0.577)
    const small = gear(carrier, r, 0, 0, n, m, orange)
    const plate = arm(small, steel, r, 0.46, 0.167, 0.154, { bush: false })
    plate.rotation.z = PI - PI / n
    pin(plate, r, 0, -0.102, 0.752, 0.101, 0)
    const slide = group(g, 0, y, 1.371)
    box(slide, brass, 0, 0, 0, 0.471, 0.322, 0.311)
    rodY(slide, bright, 0, -length / 2, 0, 0.102, length)
    ring(g, iron, 0, y - 2 * r - 0.923, 1.371, 0.266, 0.119, 0.411).rotation.x = PI / 2
    box(g, dark, 0.453, h + (length - 0.611) / 2, 1.371, 0.46, length - 0.611, 0.466)
    return {
      move(t) {
        carrier.rotation.z = t
        small.rotation.z = PI / n - 2 * t
        slide.position.y = y + 2 * r * sin(t)
      },
      labels: [tag('行星轮', small, 0, 0, 0.293), tag('直线描点', slide, 0, 0, 0.173, -1)],
      metric: '理论行程 ' + round(4 * r),
    }
  },
})
