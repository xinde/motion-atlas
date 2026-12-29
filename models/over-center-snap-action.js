import {
  T,
  hole,
  plate,
  PI,
  TAU,
  cos,
  sin,
  mod,
  deg,
  group,
  bench,
  post,
  pin,
  model,
  range,
  pick,
  round,
  tag,
  arm,
  ring,
  disc,
  box,
  sector,
  coil,
  bore,
  iron,
  steel,
  brass,
  dark,
  orange,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'
import { screw } from '../lib/helix.js'
import { lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'

function ballEnd(a) {
  disc(a, brass, 1.359, 0, 0, 0.331, 0.389)
}

export default model({
  refs: [64, 66, 67],
  cat: '间歇',
  facets: {
    motion: ['旋转 → 间歇'],
    purpose: ['锁定与释放', '分度'],
    scene: ['自动化', '钟表'],
    also: ['齿轮'],
  },
  title: '越心跳动机构',
  type: '蜗轮慢转 → 突跳停歇',
  desc: '蜗轮缓慢带动套筒。压簧或配重越过临界位置，套筒便向前跳转，在原地等待拨销追上。',
  detail:
    '缓慢转动相位，留意蜗轮与跳动件角度之差。图 64 用凸轮和弹力，66 与 67 分别利用摆臂配重和偏重块。为了看清蓄力与释放，进度条表示蜗轮转过的一周，跳转时长采用设定的比例。',
  english: {
    title: 'Over-center snap action',
    summary:
      'A worm wheel turns a sleeve slowly. As a spring or weight passes center, the sleeve snaps ahead and waits.',
    detail:
      'Move the phase slowly. Notice how far the sleeve jumps and when the worm wheel’s pin catches up. Fig. 64 uses a spring and cam, 66 a weighted arm and 67 an offset mass. The slider covers one worm wheel revolution, with a set fraction of the cycle allotted to the snap.',
    aliases: { 64: 'Spring cam snap', 66: 'Weighted rocking arm', 67: 'Offset weight snap' },
  },
  controls: [
    pick('越心件', ['弹簧凸轮', '摆臂配重', '半圆配重']),
    range('跳转角度', 64, 147, 1, 104, '°'),
    range('释放时间', 4, 19, 1, 9, '%'),
  ],
  aliases: { 64: '压簧凸轮跳动', 66: '摆臂配重跳动', 67: '偏重块跳动' },
  presets: { 66: [1, 116, 7], 67: [2, 125, 8] },
  build(g, [k, jump, d]) {
    const R = 1.423,
      n = 26,
      m = (2 * R) / n,
      r = 0.441,
      y = 0.172,
      h = -2.558
    bench(g, h, 5.966, 3.775)
    post(g, 0, y, h, -1.327, 1.116)
    const wheel = gear(g, 0, y, -0.458, n, m, iron, {
      helix: (-0.371 * m) / (2 * r * R),
      width: 0.196,
      add: 0.711,
    })
    const axis = lateral(g)
    const worm = screw(axis, brass, 0, y - R - r, -0.0, r - 1.184 * m, r + 0.657 * m, m * PI, 3.35, {
      phase: PI / 2,
      h: bore,
      width: 0.222,
      top: 0.08,
    })
    axis.position.z = -0.458
    pin(axis, 0, y - R - r, -2.746, 2.746)
    for (const i of [-1, 1]) {
      const p = group(g, 0, 0, -0.458)
      bearing(p, 2.309 * i, y - R - r, h)
    }
    const out = group(g, 0, y, 0.553)
    const A = jump * deg,
      f = d * 0.01
    sector(out, dark, 0, 0, -0.357, 0.711, 0.314, 0, TAU - A - 0.341, 0.317, 0.009)
    disc(wheel, brass, 0.51 * cos(0.157), -0.51 * sin(0.157), 0.517, 0.069, 0.614)
    ring(out, iron, 0, 0, -0.105, 0.313, bore, 0.242)
    if (k === 1) {
      const a = arm(out, orange, 1.359, 0, 0.231, 0.18, { holes: [[0, 0, bore]] })
      ballEnd(a)
    } else if (k === 2) {
      sector(out, orange, 0, 0, 0, 1.365, 0.226, -PI / 2, PI / 2, 0.239)
    } else {
      const s = new T.Shape()
      s.absarc(0.396, 0, 0.745, 0, TAU)
      hole(s, 0, 0, 0.129)
      hole(s, 0.396, 0, 0.129)
      plate(out, orange, s, 0, 0, 0, 0.215, 0.008)
      arm(out, orange, 0.396, 0.291, 0.18, 0.118, { bush: false })
      pin(out, 0.396, 0, -0.138, 0.423)
    }
    const shoe = group(g, 0, 0, 0.553)
    const spring = coil(g, brass, [0, 0.74, 0.553], [0, 1.859, 0.553], 0.092, 0.019)
    if (!k) {
      box(g, dark, -1.864, -0.161, 0.558, 0.251, 4.779, 0.221)
      box(g, steel, -0.875, 2.101, 0.558, 2.03, 0.229, 0.247)
      box(shoe, steel, 0, 0.061, 0, 1.501, 0.122, 0.242)
    } else g.remove(spring)
    return {
      move(t) {
        const u = mod(t) / TAU,
          p = 1 - f - A / TAU,
          beta = u <= p ? t : u <= p + f ? t + (A * (u - p)) / f : t + TAU * (1 - u)
        wheel.rotation.z = t + PI / 2 + PI / n
        worm.rotation.z = -t * n
        out.rotation.z = beta + PI / 2 + PI / n
        if (!k) {
          shoe.position.y = y + 0.762 + 0.396 * sin(out.rotation.z)
          spring.join([0, shoe.position.y + 0.165, 0.553], [0, 1.951, 0.553])
        }
      },
      labels: [
        tag('蜗杆', worm, 0, 0, 0, -1, 1),
        tag(k ? '配重' : '跳动凸轮', out, k ? 0.876 : 0.631, 0, 0.137),
      ],
      metric: '突跳角 ' + jump + '° · 停歇 ' + round(jump / 3.6, 1) + '%',
    }
  },
})
