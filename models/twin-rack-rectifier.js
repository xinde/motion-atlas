import {
  PI,
  TAU,
  cos,
  mod,
  round,
  floor,
  model,
  range,
  group,
  bench,
  post,
  ring,
  box,
  disc,
  tag,
  iron,
  orange,
  steel,
  brass,
  dark,
  bore,
} from '../lib/solid.js'
import { gear, rack } from '../lib/gears.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'

export default model({
  refs: [116],
  cat: '齿轮',
  facets: {
    motion: ['直线 → 旋转'],
    purpose: ['单向传动', '动力传递'],
    scene: ['工业传动', '自动化'],
    also: ['离合'],
  },
  title: '双齿条单向轮',
  type: '水平往复 → 单向旋转',
  desc: '上下两条齿条各自带动一个空套小轮。两个单向接合件轮流传力，输出轴只朝一个方向转。',
  detail:
    '切到侧视，注意齿条的两个啮合平面。为看清空转与接合，让两组棘爪分列轴向两端，同一时刻只有一组承受驱动。棘轮每半程走过整数个齿距。',
  english: {
    title: 'Twin rack rectifier',
    summary:
      'Each rack drives a loose pinion. Two one-way clutches take turns transmitting torque to the same output shaft.',
    detail:
      'Look from the side to see the two planes of engagement. The pawls sit at opposite ends of the shaft to distinguish the driving set from the freewheeling set. Each half-stroke covers a whole number of ratchet pitches.',
  },
  controls: [range('每程齿数', 2, 7, 1, 5, ' 齿'), range('小轮齿数', 14, 22, 2, 18, ' 齿')],

  build(g, [k, n]) {
    const R = 0.891,
      m = (2 * R) / n,
      p = PI * m,
      h = -2.035,
      W = 3.172
    bench(g, h, 8.519, 4.171)
    post(g, 0, 0, h, -1.677, 1.637)
    const frame = group(g)
    const gears = [-1, 1].map(i => {
      const z = i * 0.327
      const wheel = gear(g, 0, 0, z, n, m, iron, { d: 0.306 })
      const row = rack(frame, 0, i * R, z, 14, m, steel, 0.344, 0.236)
      if (i > 0) row.rotation.z = PI
      box(frame, iron, 0, i * (R + 0.39), z, W * 2, 0.209, 0.34)
      box(frame, dark, i * W, 0, 0, 0.173, R * 2 + 0.907, 0.99)
      const c = group(g, 0, 0, 1.061 * i)
      // Rear assembly faces the opposite way, retaining the same shaft direction.
      const click = ratchet(c, 0, 0, 0, 0.603, n, brass, 0.205)
      const pawl = ratchetPawl(c, click, 0, orange, 0.028)
      box(pawl, iron, 0.521, 0, 0.249, 0.643, 0.149, 0.103)
      ring(pawl, iron, 0, 0, 0.248, 0.221, bore, 0.104, 0.007)
      return { wheel, click, pawl, i }
    })
    for (const x of [-1.427, 1.427]) {
      disc(g, iron, x, -R - 0.708, -0.326, 0.211, 0.461)
      box(g, dark, x, h + 0.21, -0.326, 0.432, 0.42, 0.421)
    }
    const out = group(g, 0, 0, 1.463)
    ring(out, dark, 0, 0, 0, 0.266, bore, 0.127)
    disc(out, orange, 0.191, 0, 0.076, 0.042, 0.035)
    return {
      move(t) {
        const u = mod(t + PI / 2),
          D = (k * p) / 2,
          v = (2 * D * (2 * floor((t + PI / 2) / TAU) + (u <= PI ? (1 - cos(u)) / 2 : (3 + cos(u)) / 2))) / R
        frame.position.x = -D * cos(u)
        out.rotation.z = v
        for (const { wheel, pawl, click, i } of gears) {
          const a = (-i * frame.position.x) / R
          wheel.rotation.z = (i * PI) / 2 + a
          click.rotation.z = v
          pawl.set(a - (i * D) / R, v)
        }
      },
      labels: [tag('输出棘轮', gears[1].click, 0, 0, 0.132, -1), tag('滑框', frame, W, 0.162, 0.51)],
      metric: '单程移动 ' + round(k * p, 3),
    }
  },
})
