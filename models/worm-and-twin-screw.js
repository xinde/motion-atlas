import {
  PI,
  TAU,
  sin,
  round,
  range,
  model,
  bench,
  post,
  pin,
  box,
  tag,
  bore,
  orange,
  iron,
  dark,
  steel,
  brass,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'
import { screw, nut } from '../lib/helix.js'
import { lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'

export default model({
  refs: [151],
  cat: '螺旋',
  facets: {
    motion: ['旋转 → 直线'],
    purpose: ['减速', '夹紧', '进给'],
    scene: ['机床', '手动工具'],
    also: ['齿轮', '夹持'],
  },
  title: '蜗轮双向丝杠',
  type: '蜗杆减速 → 对称开合',
  desc: '蜗杆驱动中间蜗轮，左右旋向相反的两段丝杠同时带动螺母靠拢或分开。',
  detail:
    '蜗杆每转一周，蜗轮只转过一个齿距。两端的螺母各自移动同样的距离，总开度改变两倍。进度条表示一次完整的开合。',
  english: {
    title: 'Worm and twin screw',
    summary:
      'A worm drives the center wheel. Opposite-handed screws move two nuts toward or away from each other.',
    detail:
      'Each turn of the worm advances the wheel by one tooth pitch. The nuts travel equal distances, so the change in opening is twice the travel of either nut. The phase slider covers one complete opening and closing cycle.',
  },
  controls: [range('蜗轮齿数', 16, 26, 2, 18, ' 齿'), range('丝杠螺距', 0.208, 0.43, 0.002, 0.322)],

  build(g, [n, p]) {
    const R = 0.984,
      r = 0.368,
      m = (2 * R) / n,
      h = -1.747
    bench(g, h, 8.194, 4.535)
    const ax = lateral(g)
    const wheel = gear(ax, 0, 0, 0, n, m, iron, {
      d: 0.329,
      helix: (0.329 * m) / (2 * R * r),
      width: 0.192,
      add: 0.697,
    })
    const worm = screw(g, orange, 0, R + r, 0, r - 1.17 * m, r + 0.668 * m, m * PI, 2.861, {
      h: bore,
      phase: -PI / 2,
      width: 0.218,
      top: 0.058,
    })
    post(g, 0, R + r, h, -1.917, 1.617)
    pin(ax, 0, 0, -3.841, 3.84)
    const nuts = [-1, 1].map(i => {
      bearing(g, i * 3.48, 0, h)
      screw(wheel, steel, 0, 0, 1.816 * i, 0.162, 0.267, p, 2.751, { h: bore, hand: i })
      const runner = nut(ax, brass, 0, 0, 1.816 * i, 0.162, 0.267, p, 0.481, { hand: i, outer: 0.444 })
      box(runner, iron, 0, -0.873, 0, 0.61, 1.084, 0.408)
      box(g, dark, i * 1.843, -1.587, 0, 2.717, 0.317, 0.853)
      return runner
    })
    return {
      move(t) {
        const v = TAU * 1.991 * sin(t)
        wheel.rotation.z = v
        worm.rotation.z = -(v - PI / 2 - PI / n) * n
        nuts.forEach((p1, i) => (p1.position.z = (2 * i - 1) * (1.816 - (p * v) / TAU)))
      },
      labels: [tag('蜗轮', wheel, 0, 0.812, 0.154), tag('左旋螺母', nuts[0], 0, 0.359, 0, -1)],
      metric: '输入每圈开度变化 ' + round((2 * p) / n, 4),
    }
  },
})
