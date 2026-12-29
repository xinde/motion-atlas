import {
  PI,
  TAU,
  cos,
  mod,
  round,
  tag,
  model,
  range,
  bench,
  pin,
  bore,
  arm,
  ring,
  disc,
  rodY,
  orange,
  iron,
  dark,
  steel,
  brass,
} from '../lib/solid.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'
import { trio, bearing } from '../lib/transmission.js'

export default model({
  refs: [49],
  cat: '离合',
  facets: {
    motion: ['摆动 → 旋转'],
    purpose: ['单向传动', '动力传递'],
    scene: ['工业传动'],
    also: ['棘轮', '齿轮'],
  },
  title: '双棘轮整流传动',
  type: '往复转动 → 单向旋转',
  desc: '两只同轴棘轮交替接合，同一根轴的去程和回程分别通过左右两只锥齿轮传递动力。',
  detail:
    '观察左右两个橙色棘爪。在一个行程中，一侧压住棘齿，另一侧在齿背上滑动。返程时两者互换职责。立轴只朝一个方向转动。',
  english: {
    title: 'Twin ratchet rectifier',
    summary:
      'Two ratchets share one shaft. They take turns sending power through the left and right bevel gears.',
    detail:
      'Watch the orange pawls. On one stroke, one pawl pushes against a tooth while the other slides over the sloping backs of the teeth. On the return stroke their roles reverse, keeping the vertical shaft turning in one direction.',
  },
  controls: [range('半程齿数', 2, 6, 1, 4, ' 齿'), range('棘轮齿数', 10, 16, 1, 12, ' 齿')],

  build(g, [k, n]) {
    const h = -1.697
    bench(g, h, 7.518, 3.172)
    const { l, r, A, B, w, turn, upright } = trio(g, 18, 0.104)
    pin(B, 0, 0, -3.448, 3.443)
    rodY(g, dark, 0, (h + 0.402) / 2, 0, 0.111, 0.402 - h)
    const set = [A, B].map((axis, i) => {
      bearing(g, (i ? 1 : -1) * 2.874, 0, h)
      const out = i ? r : l
      ring(out, dark, 0, 0, (w + 1.59) / 2, 0.237, bore, 1.59 - w, 0.012)
      const rat = ratchet(axis, 0, 0, 1.714, 0.836, n, iron)
      const pawl = ratchetPawl(axis, rat, PI / 2, orange, 0.034)
      const leader = arm(axis, steel, 1.013, 2.119, 0.167, 0.133, {
        bush: false,
        flat: true,
        holes: [[0, 0, bore]],
      })
      disc(leader, brass, 1.013, 0, -0.121, 0.075, 0.192)
      return { rat, pawl, leader }
    })
    const crank = arm(B, orange, 1.09, 3.292, 0.168, 0.157, { bush: false })
    pin(crank, 1.09, 0, -0.103, 0.414)
    return {
      move(t) {
        const a = mod(t),
          u = ((1 - cos(t)) * k * PI) / n,
          v = ((Math.floor(t / TAU) * 2 + (a < PI ? 0 : 2)) * k * TAU) / n + (a < PI ? u : -u)
        turn(-v)
        crank.rotation.z = u
        set.forEach(({ rat, pawl, leader }, i) => {
          rat.rotation.z = v
          pawl.set(i ? u : -u, v)
          leader.rotation.z = pawl.rotation.z
        })
      },
      labels: [tag('往复摇柄', crank, 0.731, 0, 0.086, 1, 1), tag('输出轴', upright, 0, 0, w + 0.214, -1)],
      metric: '每周期前进 ' + round((720 * k) / n) + '°',
    }
  },
})
