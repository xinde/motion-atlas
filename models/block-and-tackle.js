import {
  sin,
  abs,
  group,
  model,
  range,
  pick,
  round,
  box,
  rodY,
  pin,
  tag,
  iron,
  brass,
  orange,
  paint,
  dark,
} from '../lib/solid.js'
import { load, gantry, sheave, hand, lineCord, bowCord } from '../lib/hoist.js'

export default model({
  refs: [12, 13, 14, 18, 15],
  cat: '滑轮',
  facets: { motion: ['直线 → 直线'], purpose: ['升降', '增力', '换向'], scene: ['起重搬运', '船舶'] },
  title: '起重滑轮组',
  type: '拉动绳端 → 重物升降',
  desc: '一只定滑轮只改变施力方向。增加承重绳段后，提起同样的重量更省力，但要拉更长的绳子。',
  detail:
    '比较同一牵引行程下的升高量。理想情况下，承重绳段数就是力的放大倍数。选择七股的怀特滑轮时，上下滑轮按绳速配置不同直径，最上方增加一个转向轮，便于向下拉绳。绳股沿轴向依次排开，略去小角度偏斜的影响。',
  english: {
    title: 'Block and tackle',
    summary:
      'A fixed pulley redirects the pull. More supporting strands reduce the effort, but you must pull more rope.',
    detail:
      'Compare the rise of the load for the same pull. Ideally, the mechanical advantage equals the number of supporting strands. In White’s seven-part tackle, the upper and lower sheaves vary in diameter to suit the rope speed. A top sheave redirects the pull downward. The strands sit side by side along the shafts, with slight misalignment ignored.',
    aliases: {
      12: 'Fixed pulley',
      13: 'Moving pulley',
      14: 'Multi-sheave tackle',
      15: 'White’s tackle',
      18: 'Three-part tackle',
    },
    keywords: 'hoist|mechanical advantage|White’s pulley',
  },
  controls: [
    pick('绕绳结构', ['单定轮', '一动一定', '三股', '四股', '六股', '怀特七股']),
    range('拉动行程', 0.38, 1.42, 0.01, 1.23),
  ],
  presets: { 13: [1, 1.23], 14: [4, 1.23], 18: [2, 1.23], 15: [5, 1.23] },
  aliases: { 12: '定滑轮', 13: '动滑轮', 14: '多轮滑车组', 18: '三股滑轮组', 15: '怀特滑轮组' },
  keywords: '重物 起重 省力 白氏滑轮',
  build(g, [k, stroke]) {
    const n = [1, 2, 3, 4, 6, 7][k],
      h = 2.934,
      y = 1.824,
      Y = -0.738
    gantry(g, 4.375, h, -3.119, 4.487, -1.817)
    const top = group(g, 0, y, 0),
      bottom = group(g, 0, Y, 0),
      wire = hand(g)
    const width = (0.315 * (n - 1)) / 2 + 0.365
    box(top, paint, 0, (h - y) / 2, -1.815, 0.369, h - y, 0.364)
    pin(top, 0, 0, -1.816, width)
    if (n > 1) pin(bottom, 0, 0, -width, width)
    const radii = Array.from({ length: n }, (_, i) =>
      k === 5 ? 0.15 + (n - i) * 0.082 : n > 3 ? 0.568 : 0.661
    )
    const rx = () => 0
    const z = i => 0.63 * (i - (n - 1) / 2)
    const zf = z(0),
      ze = z(n - 1),
      r = radii[0]
    const reels = radii.map((R, i) => {
      const p = i % 2 ? bottom : top
      const roll = sheave(p, rx(i), 0, z(i) * 0.5, R, i % 2 ? iron : orange, 0.268)
      bowCord(p, rx(i), 0, z(i) * 0.5, R, i % 2 === 0)
      return roll
    })
    const lines = radii.map(() => lineCord(g))
    const front = lineCord(g),
      xL = rx(0) - r,
      xR = rx(n - 1) + (n % 2 ? 1 : -1) * radii.at(-1)
    const mass = load(bottom, n === 1 ? xR : 0, n === 1 ? 0 : -1.079, 0, 1.206)
    if (n > 1) {
      for (const s of [-1, 1]) rodY(bottom, dark, 0, -0.563, s * (width - 0.02), 0.075, 1.146)
      box(bottom, iron, 0, -1.112, 0, 0.235, 0.135, 2 * width + 0.078)
      const a = n % 2 ? bottom : top,
        zz = ze * 0.5 + 0.305
      box(a, brass, xR * 0.5, 0, zz, abs(xR) + 0.15, 0.17, 0.147)
    }
    return {
      move(t) {
        const pull = (sin(t) * stroke) / 2
        bottom.position.y = Y + pull / n
        wire.position.set(xL, 0.745 - pull, zf * 0.5)
        front.join([xL, 0.747 - pull, zf * 0.5], [xL, y, zf * 0.5])
        for (let i = 0; i < n; i++) {
          const a = i % 2 ? bottom : top,
            b = i % 2 ? top : bottom,
            s = i % 2 ? -1 : 1
          const u = i < n - 1 ? rx(i + 1) + s * radii[i + 1] : xR
          lines[i].join(
            [rx(i) + s * radii[i], a.position.y, z(i) * 0.5],
            [
              u,
              b.position.y + (i < n - 1 ? 0 : n === 1 ? 0.001 : i % 2 ? -0.085 : 0.085),
              i < n - 1 ? z(i + 1) * 0.5 : n === 1 ? 0 : ze * 0.5 + 0.305,
            ]
          )
          reels[i].rotation.z = (pull * (n - i)) / (n * radii[i])
        }
      },
      labels: [
        tag('牵引端', wire, 0, -0.123, 0.1, -1),
        tag(n === 1 ? '重物' : '动滑轮', n === 1 ? mass : bottom, 0, 0, n === 1 ? 0.222 : width + 0.07),
      ],
      metric: '理想倍率 ' + n + ' ∶ 1 · 提升 ' + round(stroke / n, 3),
    }
  },
})
