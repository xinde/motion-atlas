import {
  PI,
  sin,
  cos,
  clamp,
  tag,
  group,
  model,
  pick,
  range,
  bench,
  pin,
  bore,
  arm,
  ring,
  box,
  disc,
  rodX,
  rodY,
  strut,
  ball,
  orange,
  iron,
  dark,
  steel,
  brass,
  bright,
  belt,
} from '../lib/solid.js'
import { trio, bearing } from '../lib/transmission.js'

export default model({
  refs: [53, 87],
  cat: '离合',
  facets: {
    motion: ['旋转 → 旋转', '触发 → 启停'],
    purpose: ['离合', '换向'],
    scene: ['机床', '工业传动'],
    also: ['齿轮'],
  },
  title: '双向离合器',
  type: '单向输入 → 可逆旋转',
  desc: '中间的滑套沿轴向左右移动，分别和转向相反的两只锥齿轮接合。',
  detail:
    '手动模式可选择左侧、空挡和右侧。图 87 的自动模式用限位机构触发换向。这里用摆杆和拨叉展示换挡行程，省略原装置外围的限位传动链。将相位停在 0° 和 180° 可观察滑套越过中间位置。',
  english: {
    title: 'Reversing clutch',
    summary:
      'Slide the central sleeve left or right to engage one of two bevel gears turning in opposite directions.',
    detail:
      'Manual control offers left, neutral and right. Fig. 87 uses a travel stop to trigger reversal automatically. The rocker and fork illustrate the shift without the external trip linkage. Pause at 0° and 180° to see the sleeve pass through neutral.',
    aliases: { 53: 'Twin-cone reversing clutch', 87: 'Self-reversing clutch' },
  },
  controls: [
    pick('拨叉位置', ['接左轮', '空挡', '接右轮', '自动往返']),
    range('盘半径', 0.276, 0.476, 0.01, 0.376),
  ],
  aliases: { 53: '双锥轮换向离合器', 87: '自动换向离合器' },
  presets: { 87: [3, 0.306] },
  build(g, [mode, R]) {
    const h = -1.935
    bench(g, h, 7.043, 3.824)
    const { l, r, turn, upright, w } = trio(g, 20, 0.123, { stem: 0.553 })
    for (const i of [-1, 1]) {
      const p = i > 0 ? r : l
      ring(p, dark, 0, 0, 0.723, 0.237, 0.122, 0.514, 0.018)
      ring(p, steel, 0, 0, 0.474, R, 0.119, 0.114, 0.014)
      ring(p, belt, 0, 0, 0.413, R - 0.04, 0.158, 0.022, 0.007)
      bearing(g, i * 2.326, 0, h)
    }
    const slide = group(g)
    rodX(slide, bright, 0, 0, 0, 0.105, 5.854)
    disc(slide, orange, 0, 0, 0, 0.22, 0.467).rotation.y = PI / 2
    for (const i of [-1, 1]) {
      rodX(slide, brass, i * 0.205, 0, 0, R - 0.009, 0.079)
      rodX(slide, orange, i * 2.812, 0, 0, 0.53, 0.134)
      rodX(slide, dark, i * 2.812, 0.372, 0, 0.072, 0.158)
    }
    const fork = group(g)
    ring(fork, iron, 0, 0, 0, 0.282, 0.228, 0.225, 0.018).rotation.y = PI / 2
    rodY(fork, dark, 0, -0.454, 0, 0.071, 0.418)
    const P = [0, -1.49, 0.796],
      H = arm(g, orange, 1.627, P[2], 0.189, 0.115, { holes: [[0, 0, bore]], flat: true, bush: false })
    H.position.set(...P)
    ball(H, brass, 1.628, 0, 0, 0.147)
    pin(g, 0, P[1], -0.287, 0.923)
    box(g, dark, 0, h + 0.213, 0, 0.465, 0.436, 0.492)
    const link = strut(g, steel, [0, 0, 0], [1, 0, 0])
    return {
      move(t) {
        const q = mode === 3 ? clamp(sin(t) * 6, -1, 1) : mode - 1
        turn(t)
        slide.rotation.x = mode === 3 ? Math.acos(cos(t)) : -q * t
        slide.position.x = fork.position.x = q * 0.149
        H.rotation.z = PI / 2 - q * 0.172
        link.join(
          [0.851 * cos(H.rotation.z), P[1] + 0.851 * sin(H.rotation.z), P[2] - 0.059],
          [fork.position.x, -0.647, 0.075]
        )
      },
      labels: [tag('输入锥轮', upright, 0, 0, w + 0.209, -1), tag('拨叉', fork, 0, -0.492, 0.083, 1, 1)],
      metric: ['左轴接合', '输出静止', '右轴接合', '自动切换'][mode],
    }
  },
})
