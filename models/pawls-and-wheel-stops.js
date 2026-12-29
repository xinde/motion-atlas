import {
  PI,
  TAU,
  sin,
  cos,
  min,
  max,
  floor,
  mod,
  clamp,
  smooth,
  xy,
  model,
  pick,
  range,
  group,
  bench,
  post,
  pulley,
  ring,
  disc,
  place,
  tag,
  iron,
  dark,
  orange,
  brass,
} from '../lib/solid.js'
import { ratchet } from '../lib/ratchet.js'
import { gear } from '../lib/gears.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [233, 239, 240],
  cat: '间歇',
  facets: {
    motion: ['触发 → 启停', '往复 → 步进'],
    purpose: ['锁定与释放', '制动与止逆'],
    scene: ['钟表', '起重搬运'],
    also: ['棘轮'],
  },
  title: '止动爪与轮齿',
  type: '抬爪释放 → 落爪锁定',
  desc: '两只止动件夹住销或轮齿，限制转动。抬起后轮子才能转到下一个位置。',
  detail:
    '比较灯笼轮的圆柱销、直齿轮的齿槽和棘轮的陡面。为显示三个止动位置，示例把止动爪垂直抬起，轮子走过一个齿距后再落下，两侧销头在正面可见。',
  english: {
    title: 'Pawls and wheel stops',
    summary:
      'Two stops catch the pins or teeth to hold the wheel. They lift to let it advance to the next position.',
    detail:
      'Compare the cylindrical pins of a lantern wheel, the gaps in a spur gear and the steep faces of a ratchet. For each type, the stops lift vertically and drop back after the wheel advances one tooth pitch. Look from the front to see both pin heads.',
    aliases: { 233: 'Lantern wheel stop', 239: 'Spur gear stop', 240: 'Ratchet stop' },
  },
  controls: [pick('轮型', ['灯笼轮', '直齿轮', '棘轮']), range('轮齿数', 12, 22, 2, 16, ' 齿')],
  aliases: { 233: '灯笼轮止动', 239: '直齿轮止动', 240: '棘轮止动' },
  presets: { 239: [1, 16], 240: [2, 18] },
  build(g, [k, n]) {
    const R = 1.441,
      h = -2.181
    bench(g, h, 6.168, 3.546)
    post(g, 0, 0, h, -1.214, 0.491)
    const wheel =
      k === 2
        ? ratchet(g, 0, 0, 0, R, n, iron)
        : k === 1
          ? gear(g, 0, 0, 0, n, (2 * R) / n, iron)
          : pulley(g, 0, 0, -0.328, R + 0.15, iron, 0.177, 5)
    const p = TAU / n
    if (!k) for (let i = 0; i < n; i++) disc(wheel, brass, R * cos(i * p), R * sin(i * p), 0.309, 0.092, 0.568)
    const locks = [-1, 1].map(s => {
      const a = Math.round((PI / 2 + s * 0.693) / p) * p + p * (k === 2 ? 0.884 : 0.5)
      const P = xy(0, 0, R + 1.038, a)
      post(g, ...P, h, s < 0 ? -0.691 : -1.446, 0.831)
      const lever = connecting(g, orange, 1.073, 0.576, 0.159)
      ring(lever, dark, 1.073, 0, 0, 0.111, k === 2 ? 0.046 : 0.073, 0.128, 0.008)
      const stop = group(g)
      disc(stop, brass, 0, 0, 0.301, k === 2 ? 0.034 : 0.061, 0.558)
      return { P, a, s, lever, stop }
    })
    return {
      move(t) {
        const u = mod(t) / TAU,
          f = smooth(clamp((u - 0.261) * 2.09, 0, 1))
        wheel.rotation.z = p * (floor(t / TAU) + f)
        const lift = smooth(clamp(min(u, 1 - u) * 5.4, 0, 1))
        locks.forEach(({ a, P, s, lever, stop }) => {
          const v = a + PI - s * max(0, lift - 0.812) * 2.13
          place(lever, P, v)
          const pt = xy(...P, 1.073, v)
          place(stop, pt)
          stop.position.z = 0.491 * lift
        })
      },
      labels: [tag('止动爪', locks[0].lever, 0.965, 0, 0.081), tag('被锁轮', wheel, 0, 0, 0.557, -1, 1)],
    }
  },
})
