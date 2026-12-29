import {
  PI,
  round,
  tag,
  model,
  range,
  bench,
  pulley,
  pin,
  bore,
  disc,
  ring,
  box,
  rodY,
  iron,
  dark,
  paint,
  orange,
  belt,
} from '../lib/solid.js'
import { gearbox, lateral } from '../lib/bevel.js'

export default model({
  refs: [28],
  cat: '摩擦',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速', '换向'], scene: ['工业传动', '机床'] },
  title: '端面摩擦变速',
  type: '径向移动 → 改变转速',
  desc: '把小轮从圆盘外缘推向圆心，滚过的距离就会缩短，越过圆心后转向也会改变。',
  detail:
    '盘面不同位置的线速度与到转轴的距离成正比。小轮移到圆心，接触点速度为零。本例用理想点接触估计传动比，未模拟滑动摩擦。',
  english: {
    title: 'Friction disc variator',
    summary:
      'Slide the roller toward the disc center to slow it down. Move it past the center to reverse its direction.',
    detail:
      'Linear speed on the disc is proportional to distance from its axis. At the center the contact point is stationary. The model estimates the ratio using ideal point contact and neglects slip.',
    keywords: 'continuously variable transmission|CVT|brush wheel',
  },
  controls: [range('接触位置', -1.66, 1.66, 0.01, 1.28), range('滚轮半径', 0.442, 0.802, 0.01, 0.612)],
  keywords: '无级变速 刷轮',
  build(g, [x, r]) {
    const h = -1.929,
      y = -0.406
    bench(g, h, 6.189, 4.308)
    const plateRoot = gearbox(g, 0, y)
    const discWheel = pulley(plateRoot, 0, 0, -0.277, 1.924, iron, 0.354, 6)
    disc(discWheel, belt, 0, 0, 0.226, 1.945, 0.097)
    disc(discWheel, orange, 1.95, 0, 0.21, 0.069, 0.124)
    pin(plateRoot, 0, 0, h - y, -0.108, 0.104, 0)
    rodY(g, paint, 0, h + 0.508, 0, 0.317, 1.016)
    const shaft = lateral(plateRoot)
    const roll = pulley(shaft, -r, 0, x, r, orange, 0.339, 5)
    pin(shaft, -r, 0, -2.807, 2.807)
    for (const i of [-1, 1]) {
      const X = i * 2.469
      box(g, dark, X, h + (r + y - h) / 2 - 0.108, 0, 0.433, r + y - h - 0.216, 0.657)
      ring(g, iron, X, y + r, 0, 0.341, bore, 0.484, 0.018).rotation.y = PI / 2
    }
    return {
      move(t) {
        discWheel.rotation.z = t
        roll.rotation.z = (t * x) / r
      },
      labels: [tag('摩擦盘', discWheel, 0, -1.634, 0.285, -1, 1), tag('移位滚轮', roll, 0, 0, 0.203)],
      metric: '带符号速比 ' + round(x / r, 3),
    }
  },
})
