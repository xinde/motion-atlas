import {
  PI,
  hypot,
  cos,
  asin,
  smooth,
  clamp,
  mod,
  xy,
  place,
  round,
  max,
  group,
  model,
  pick,
  range,
  bench,
  post,
  tag,
  pin,
  bore,
  arm,
  box,
  disc,
  brass,
  steel,
  iron,
  orange,
  dark,
  paint,
  strut,
} from '../lib/solid.js'
import { sawrack } from '../lib/assemblies/pawl-drives.js'

export default model({
  refs: [80, 271],
  cat: '棘轮',
  facets: { motion: ['摆动 → 直线', '往复 → 步进'], purpose: ['升降', '单向传动'], scene: ['起重搬运'] },
  title: '双钩提拉齿条',
  type: '摆杆往复 → 逐齿上升',
  desc: '横杆两端各带一根交叉的拉钩。左右交替抬升，每次摆动将中间的齿条提升一格。',
  detail:
    '抬起的一侧拉住齿肩，另一侧沿齿背下滑，准备接下一齿。注意两根钩杆在交叉处的前后间距。图 271 横向布置，调到横置即可对照。到达展示行程上限后，沿原路径退回起点。',
  english: {
    title: 'Twin-hook lifting rack',
    summary:
      'Crossed hooks hang from opposite ends of a beam. They take turns lifting the central rack one tooth per swing.',
    detail:
      'One hook lifts against a tooth shoulder while the other slides down a tooth back to catch the next one. Look from the side to see the clearance where the hooks cross. Select the horizontal layout for Fig. 271. At the travel limit the demonstration retraces its path.',
    aliases: { 80: 'Twin-hook lifting rack', 271: 'Horizontal pawl rack' },
  },
  controls: [
    range('齿距', 0.23, 0.39, 0.01, 0.31),
    range('往复次数', 1, 3, 1, 2, ' 次'),
    pick('输出方向', ['竖直', '水平']),
  ],
  aliases: { 80: '双钩提拉齿条', 271: '横置双爪齿条' },
  presets: { 271: [0.31, 2, 1] },
  build(root, [p, k, side]) {
    const h = -3.842,
      y = 1.319,
      L = 1.249,
      N = 12
    bench(root, side ? -2.561 : h, side ? 7.891 : 5.341, 3.411)
    const g = group(root)
    if (side) {
      g.rotation.z = -PI / 2
      box(root, paint, -1.32, -1.31, -1.081, 0.343, 2.614, 0.36)
    }
    post(g, 0, y, side ? -3.177 : h, -1.109, 0.981)
    const lever = arm(g, orange, 2 * L, 0.78, 0.165, 0.143, {
      holes: [
        [0, 0, bore],
        [L, 0, bore],
        [2 * L, 0, bore],
      ],
      bush: false,
      flat: true,
    })
    for (const x of [0, 2 * L]) pin(lever, x, 0, -0.374, 0.461)
    const rack = group(g)
    const hooks = [-1, 1].map(i => {
      sawrack(rack, i * 0.136, (-p * N) / 2, 0.233, N, p, 0, 0.437, iron, i < 0)
      const hook = group(g)
      disc(hook, brass, 0, 0, i < 0 ? 0.056 : 0.318, 0.057, i < 0 ? 0.451 : 0.969)
      const link = strut(g, steel, [0, 0, 0], [1, 0, 0], 0.061)
      return { hook, link, i }
    })
    box(g, dark, 0, -1.513, -0.811, 1.612, 0.342, 0.212)
    box(rack, steel, 0, (-p * N) / 2, 0, 0.558, 0.129, 0.374)
    for (const i of [-1, 1]) box(g, dark, i * 0.662, -1.513, -0.316, 0.103, 0.342, 1.141)
    return {
      move(t) {
        const pos = k * (1 - cos(t)),
          j = Math.floor(pos),
          f = pos - j,
          u = 0.5 - 0.5 * cos(PI * f),
          sign = j % 2 ? 1 : -1
        const theta = asin(((u - 0.5) * sign * p) / L)
        place(lever, xy(0, y, -L, theta), theta)
        const Y = p * (j + u - k) - p * 0.5
        rack.position.y = Y
        for (const { hook, link, i } of hooks) {
          const s = i === sign ? u : 1 - u
          const ty = (s - 0.5) * p - 0.068
          const offset = mod(ty - Y, p)
          // Blend the flank with a finite lift just before the next shoulder.
          const reach =
            0.468 + 0.172 * max(1 - offset / (p * 0.969), smooth(clamp(1 - (p - offset) / 0.14, 0, 1)))
          const tx = -i * reach
          hook.position.set(tx, ty, 0.32)
          const z = i < 0 ? 0.531 : 1.055
          const X = i * L * cos(theta),
            B = y + i * p * (u - 0.5) * sign,
            M = hypot(X - tx, B - ty)
          link.join(
            [X + ((tx - X) * 0.105) / M, B + ((ty - B) * 0.105) / M, z],
            [tx + ((X - tx) * 0.059) / M, ty + ((B - ty) * 0.059) / M, z]
          )
        }
      },
      labels: [tag('摇杆', lever, L + 0.573, 0, 0.087, 1), tag('拉钩', hooks[1].hook, 0, 0, 0.173, -1, 1)],
      metric: '提升 ' + 2 * k + ' 格 · ' + round(2 * k * p),
    }
  },
})
