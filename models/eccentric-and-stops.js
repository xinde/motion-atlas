import {
  PI,
  TAU,
  cos,
  sin,
  sqrt,
  abs,
  min,
  mod,
  floor,
  disc,
  bench,
  post,
  pin,
  pulley,
  tag,
  model,
  range,
  orange,
  steel,
  brass,
} from '../lib/solid.js'
import { cam, polar } from '../lib/cam.js'
import { rotate } from '../lib/motion.js'

export default model({
  refs: [88],
  cat: '间歇',
  facets: { motion: ['旋转 → 间歇'], purpose: ['分度', '锁定与释放'], scene: ['自动化'], also: ['凸轮'] },
  title: '偏心双挡块机构',
  type: '匀速旋转 → 半圈分度',
  desc: '两根相对的挡销轮流接受偏心拨轮驱动。每次接力后，挡盘停下，等下一圈的拨动。',
  detail:
    '从正面看主动件与从动件两个不重合的轴心。这里按先推进半圈、再停歇半圈的相位关系生成拨轮包络，重点展示偏心和交替接触，未计算惯性过冲。',
  english: {
    title: 'Eccentric and stops',
    summary:
      'An eccentric driver engages two opposite pins in turn. The driven disc pauses after each push until the next turn.',
    detail:
      'In front view, locate the two offset centers. The driver profile follows a motion law with half a turn of advance and half a turn of dwell. The model shows alternating contact and neglects overshoot from inertia.',
  },
  controls: [range('轴心偏距', 0.224, 0.457, 0.001, 0.349), range('挡销半径', 1.173, 1.598, 0.001, 1.378)],
  angle: 59,
  build(g, [e, r]) {
    const h = -2.394
    bench(g, h, 5.511, 3.36)
    post(g, 0, 0, h, -1.286, -0.292)
    post(g, e, 0, h, 1.151, 1.406)
    const wheel = pulley(g, 0, 0, -0.646, r + 0.316, steel, 0.361, 6)
    const R = 0.122
    for (const s of [-1, 1]) disc(wheel, brass, s * r, 0, 0.681, R, 1.098)
    const pts = polar(a => {
      let rho = r + e + 0.03
      for (let j = 0; j <= 420; j++) {
        const t = (TAU * j) / 420,
          u = min(PI, t)
        for (const s of [-1, 1]) {
          const b = rotate([r * s * cos(u) - e, r * s * sin(u)], -t)
          const d = b[0] * cos(a) + b[1] * sin(a),
            v = b[1] * cos(a) - b[0] * sin(a)
          if (d > 0 && abs(v) < R + 0.029) rho = min(rho, d - sqrt((R + 0.029) ** 2 - v * v))
        }
      }
      return rho
    }, 330)
    const disk = cam(g, e, 0, 0.231, pts, orange, 0.336)
    pin(g, e, 0, -0.034, 1.085, 0.098, 0)
    return {
      move(t) {
        disk.rotation.z = t
        wheel.rotation.z = PI * floor(t / TAU) + min(PI, mod(t))
      },
      labels: [tag('挡销', wheel, -r, 0, 1.244, -1), tag('偏心拨轮', disk, 0.641, 0, 0.208)],
      metric: '每圈分度 180°',
    }
  },
})
