import {
  PI,
  TAU,
  sin,
  cos,
  mod,
  group,
  model,
  range,
  pick,
  round,
  bench,
  post,
  slotted,
  place,
  capsule,
  plate,
  box,
  guide,
  ring,
  disc,
  steel,
  iron,
  dark,
  brass,
  bright,
  paint,
  tag,
} from '../lib/solid.js'
import { stud, rollerDrive } from '../lib/assemblies/mangle-gearing.js'

export default model({
  refs: [119, 139, 394, 197, 198],
  cat: '齿轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动', '换向'], scene: ['纺织与缝纫', '机床'] },
  title: '环形往复齿条',
  type: '连续旋转 → 往复平移',
  desc: '小轮沿上下两排齿交替行走，经过端部时绕到另一边。切换结构，观察哪个零件承担升降。',
  detail:
    '上边和下边与小齿轮接触时，切向速度正好相反。图 119、197 是小轮升降，图 139、198 把升降让给内齿框，图 394 用不同直径的挡边导向。这里用圆柱销列示意两侧共用的齿，省去了外部联动装置。',
  english: {
    title: 'Reciprocating loop rack',
    summary:
      'The pinion rounds each end to switch rows of teeth. Change layouts to see which part rises and falls.',
    detail:
      'The pinion’s upper and lower contact points move in opposite directions. In Figs. 119 and 197 the pinion shifts vertically. In Figs. 139 and 198 the internal rack frame shifts instead. Fig. 394 uses guide flanges of different diameters. The model uses pins for the shared teeth and omits external linkages.',
    aliases: {
      119: 'Lifting pinion drive',
      139: 'Floating internal rack',
      197: 'Lifting mangle rack',
      198: 'Floating mangle rack',
      394: 'Guided mangle rack',
    },
  },
  controls: [range('直线齿距数', 6, 10, 1, 8, ' 齿'), pick('换边方式', ['小轮升降', '齿框升降', '双挡边'])],
  aliases: {
    119: '升降小轮与环形齿条',
    139: '浮动内齿框',
    394: '双挡边往复齿条',
    197: '升降轴轧布齿条',
    198: '浮动轧布齿条',
  },
  presets: { 139: [7, 1], 394: [8, 2], 197: [10, 0], 198: [10, 1] },
  build(g, [N, k]) {
    const n = 12,
      m = 0.117,
      r = (n * m) / 2,
      L = N * PI * m,
      A = L / r,
      S = 2 * A + TAU,
      h = -2.142
    bench(g, h, 8.98, 3.336)
    const body = group(g),
      carrier = group(g)
    const rack = group(body, -L / 2, 0, -0.466)
    const frame = capsule(L, r + 0.25)
    frame.holes.push(capsule(L, r + 0.118, 0, 0, true))
    plate(rack, iron, frame, 0, 0, 0.034, 0.226, 0.009)
    plate(rack, dark, capsule(L, r - 0.107), 0, 0, 0.028, 0.189, 0.006)
    plate(rack, iron, capsule(L, r + 0.252), 0, 0, -0.173, 0.204, 0.011)
    for (let i = 0; i <= N; i++) stud(rack, (L * i) / N, 0, m, 0.045)
    const { p, wheel } = rollerDrive(g, n, m)
    if (k === 2) {
      ring(wheel, dark, 0, 0, 0.272, r + 0.135, 0.197, 0.057, 0.006)
      ring(wheel, brass, 0, 0, -0.227, r - 0.073, 0.184, 0.057, 0.006)
    }
    if (k !== 1) {
      const rail = slotted(g, steel, 2 * r + 0.326, 0.519, 0.188, 0.143, 0.132, 2 * r + 0.194, 0.107, [])
      place(rail, [0, -r - 0.163], PI / 2)
      box(g, paint, 0, -1.525, 0.519, 0.236, 1.218, 0.152)
    } else {
      post(g, 0, 0, h, 1.09, 1.429)
      disc(g, bright, 0, 0, 0.793, 0.078, 0.344)
      for (const x of [-1, 1]) {
        const u = x * (L / 2 + 0.483)
        box(carrier, iron, u, -0.353, -1.17, 0.142, 2.987, 0.187)
        guide(body, u, 0, -1.17, 0.397, 0.166, 0.215, 'y')
        box(body, dark, u, 0, -0.829, 0.104, 0.135, 0.327)
      }
    }
    box(carrier, steel, 0, -1.819, -0.556, L + 2.323, 0.236, 1.735)
    for (const x of [-1, 1]) {
      const X = x * (L / 2 + 0.693)
      box(carrier, iron, X, k === 1 ? -1.535 : -1.037, -0.972, 0.207, k === 1 ? 0.475 : 1.496, 0.224)
      if (k !== 1) box(carrier, dark, X, -0.434, -0.744, 0.24, 0.381, 0.508)
    }
    box(g, dark, 0, -2.038, -0.545, 8.701, 0.197, 1.971)
    return {
      move(t) {
        const u = (mod(t) * S) / TAU
        let x, y
        if (u < A) {
          x = -L / 2 + r * u
          y = r
        } else if (u < A + PI) {
          x = L / 2 + r * sin(u - A)
          y = r * cos(u - A)
        } else if (u < 2 * A + PI) {
          x = L / 2 - r * (u - A - PI)
          y = -r
        } else {
          x = r * sin(u - S) - L / 2
          y = r * cos(u - S)
        }
        p.position.y = k === 1 ? 0 : y
        body.position.y = k === 1 ? -y : 0
        body.position.x = carrier.position.x = -x
        wheel.rotation.z = PI / 2 + PI / n - (t * S) / TAU
      },
      labels: [tag('主动轮', p, 0, 0, 0.794), tag('移动框', body, -L / 2, 0, -0.25, -1)],
      metric: '总行程 ' + round(L + 2 * r),
    }
  },
})
