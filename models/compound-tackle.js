import { sin, group, model, range, pick, round, box, rodY, pin, tag, iron, orange, dark } from '../lib/solid.js'
import { load, gantry, hanger, sheave, hand, lineCord, bowCord } from '../lib/hoist.js'

export default model({
  refs: [19, 20, 21, 22],
  cat: '滑轮',
  facets: { motion: ['直线 → 直线'], purpose: ['升降', '增力', '行程调节'], scene: ['起重搬运'] },
  title: '串级滑轮组',
  type: '多级绕绳 → 行程缩短',
  desc: '每一级绳端都连着另一级轮轴。改变绳头固定的位置，观察各级位移怎样累积。',
  detail:
    '把绳头系在重物上时，各级的相对位移逐级加倍，理想倍率为二的级数次方再减一。把绳头系在顶梁上时，每一级动滑轮把行程减半，最右侧的定滑轮只改变施力方向。',
  english: {
    title: 'Compound tackle',
    summary:
      'Each rope ends at the axle of another pulley. Change the anchorage to see how the stages combine.',
    detail:
      'With the rope ends tied to the load, relative travel doubles from stage to stage. The ideal mechanical advantage is two raised to the number of stages, minus one. With the ends fixed overhead, each moving pulley halves the travel. The fixed pulley at the right simply redirects the pull.',
    aliases: {
      19: 'Tapered compound tackle',
      20: 'Equal-pulley tackle',
      21: 'Two-stage tackle',
      22: 'Multiplying tackle',
    },
  },
  controls: [
    range('滑轮级数', 2, 3, 1, 3, ' 级'),
    pick('绳头位置', ['重物端', '顶梁端']),
    pick('轮径', ['等径', '递减']),
    range('牵引行程', 0.35, 1.24, 0.01, 1.03),
  ],
  presets: { 19: [3, 0, 1, 1.03], 20: [3, 0, 0, 1.03], 21: [2, 0, 0, 1.03], 22: [3, 1, 0, 1.03] },
  aliases: { 19: '递减轮径滑轮组', 20: '等径串级滑轮组', 21: '两级复合滑轮', 22: '倍增滑轮组' },
  build(g, [n, inverse, taper, d]) {
    const h = 3.032,
      r = 0.421,
      y = 2.241
    gantry(g, 4.923, h, -3.275)
    const stack = [],
      Z = i => 0.147 * (i % 2 ? -1 : 1),
      R = i => r - (taper ? 0.057 * i : 0)
    let x = 0.656
    const w = hand(g),
      mass = load(g, 0, -2.06, 0, inverse ? 0.954 : 1.537, 0.677)
    const scale = 2 ** n - (inverse ? 0 : 1)
    for (let i = 0; i < n; i++) {
      const a = R(i),
        u = inverse ? -0.845 + x - 0.62 : x
      const p = group(g, u, 0, Z(i)),
        wheel = sheave(p, 0, 0, 0, a, i ? iron : orange)
      pin(p, 0, 0, -0.364, 0.364)
      bowCord(p, 0, 0, 0, a, !inverse)
      if (inverse) hanger(g, u - a, h, Z(i))
      else if (i === 0) {
        box(g, dark, u, (h + y) / 2, -1.22, 0.247, h - y, 0.289)
        box(g, dark, u, y, -0.728, 0.202, 0.196, 1)
      }
      stack.push({ p, wheel, u, a, left: lineCord(g), right: lineCord(g) })
      x += inverse ? a : -a
    }
    if (inverse) {
      x = stack[n - 1].u + stack[n - 1].a + r
      box(g, dark, x, (h + y) / 2, -1.22, 0.247, h - y, 0.289)
      pin(g, x, y, -1.22, 0.412)
      const wheel = sheave(g, x, y, Z(n - 1), r, orange)
      bowCord(g, x, y, Z(n - 1), r)
      stack.push({ p: group(g, x, y, 0), wheel, u: x, a: r, right: lineCord(g) })
      rodY(mass, iron, 0, 0.365, -0.136, 0.05, 0.75)
      mass.position.x = stack[0].u
    } else mass.position.x = (stack[0].u + r + stack[n - 1].u + stack[n - 1].a) / 2
    return {
      move(t) {
        const s = (sin(t) * d) / (scale * 2),
          Y = -2.02 + s
        mass.position.y = Y
        w.position.set(inverse ? x + r : stack[n - 1].u - stack[n - 1].a, -0.913 - scale * s, Z(n - 1))
        for (let i = 0; i < n; i++) {
          const { p, wheel, a } = stack[i]
          p.position.y = inverse
            ? Y + 0.737 + i * (2.081 / (n - 1)) + (2 ** i - 1) * s
            : y - i * 1.19 - (2 ** i - 1) * s
          wheel.rotation.z = ((inverse ? -1 : 1) * s * 2 ** i) / a
        }
        for (let i = 0; i < n; i++) {
          const { p, u, a, left, right } = stack[i],
            b = p.position.y
          const other = i + 1 < n ? stack[i + 1].p.position.y : inverse ? y : w.position.y
          left.join(
            [u - a, b, Z(i)],
            [u - a, inverse ? h - 0.193 : i + 1 < n ? other + 0.104 : other + 0.002, Z(i)]
          )
          right.join([u + a, b, Z(i)], [u + a, inverse ? (i + 1 < n ? other - 0.104 : other) : Y, Z(i)])
        }
        if (inverse) {
          stack[n].right.join([x + r, y, Z(n - 1)], [x + r, w.position.y + 0.002, Z(n - 1)])
          stack[n].wheel.rotation.z = (-scale * s) / r
        }
      },
      labels: [
        tag('拉绳端', w, 0, -0.1, 0.116, inverse ? 1 : -1),
        tag('重物', mass, 0, -0.37, 0.26, inverse ? -1 : 1, 1),
      ],
      metric: '理想倍率 ' + scale + ' ∶ 1 · 提升 ' + round(d / scale, 3),
    }
  },
})
