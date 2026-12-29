import {
  PI,
  sin,
  cos,
  deg,
  model,
  range,
  group,
  post,
  bench,
  box,
  ball,
  turned,
  disc,
  tag,
  brass,
  orange,
  dark,
  bright,
  iron,
  paint,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [420],
  cat: '连杆',
  facets: { motion: ['直线 → 摆动', '摆动 → 摆动'], purpose: ['往复驱动'], scene: ['日用器具', '钟表'] },
  title: '回弹撞钟机构',
  type: '提拉杠杆 → 击打回弹',
  desc: '提拉左端让撞锤靠近钟壁。松手后弹片把它推开，给钟体留下振动空间。',
  detail:
    '只在相位经过击打位置的一小段时间里，撞锤靠近钟体。改变回弹幅度，观察撞击后的间距。此处只演示机构运动，不合成钟声。',
  english: {
    title: 'Rebounding bell striker',
    summary:
      'Lift the left end to bring the striker to the bell. On release a spring pushes it clear so the bell can vibrate.',
    detail:
      'The striker approaches the bell only briefly around the moment of impact. Change the rebound angle to compare the gap after each strike. This demonstration shows movement only, without sound.',
  },
  controls: [range('摆动角度', 19, 44, 1, 32, '°')],

  build(g, [a]) {
    const x = 1.535,
      y = 0.737,
      h = -2.28,
      P = [-1.23, -0.434]
    bench(g, h, 7.272, 3.395)
    post(g, ...P, h, -0.842, 0.47)
    const outline = [
      [0, 1.297],
      [0.166, 1.296],
      [0.356, 1.169],
      [0.791, 0.946],
      [1.373, 0.835],
      [1.686, 0.658],
      [1.818, 0.241],
      [1.805, 0],
    ]
    turned(g, brass, x, y - 0.736, 0, outline, 0.047).rotation.x = -PI / 2
    box(g, paint, x, h + 2.061, -1.414, 0.226, 4.114, 0.261)
    box(g, dark, x, 1.842, -0.682, 0.262, 0.179, 1.546)
    const rocker = group(g, ...P)
    const striking = connecting(rocker, iron, 1.304, 0.216)
    ball(striking, orange, 1.304, 0, 0, 0.216)
    const tail = connecting(rocker, dark, 1.428, 0)
    tail.rotation.z = PI
    disc(striking, bright, 1.013, 0, 0.331, 0.071, 0.519)
    box(g, iron, P[0] - 0.285, (h + P[1] - 0.539) * 0.5, 0.634, 0.178, P[1] - 0.539 - h, 0.214)
    const spring = cord(g, brass, 0.041, 66)
    return {
      move(t) {
        const u = 0.331 + (1 - cos(t)) * 0.5 * a * deg
        rocker.rotation.z = u
        spring.setPath(f => [
          P[0] - 0.285 + f * (0.285 + 1.013 * cos(u)),
          P[1] - 0.496 + (0.38 + 1.013 * sin(u)) * f * f,
          0.634,
        ])
      },
      labels: [tag('撞锤', striking, 1.347, 0, 0.172, -1), tag('钟体', g, x, 0.69, 0.91)],
    }
  },
})
