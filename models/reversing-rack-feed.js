import {
  PI,
  TAU,
  cos,
  sin,
  asin,
  mod,
  round,
  min,
  max,
  abs,
  group,
  model,
  pick,
  range,
  bench,
  post,
  tag,
  bore,
  arm,
  box,
  disc,
  rodX,
  brass,
  steel,
  iron,
  orange,
  dark,
  bright,
} from '../lib/solid.js'
import { sawrack } from '../lib/assemblies/pawl-drives.js'

function clampStep(u, b) {
  return min(b, max(-b, u))
}

export default model({
  refs: [84],
  cat: '棘轮',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 间歇'],
    purpose: ['进给', '换向'],
    scene: ['机床', '自动化'],
    also: ['间歇'],
  },
  title: '双排换向进给',
  type: '改变框高 → 左右进给',
  desc: '转动的拨头位于上下两排棘齿之间。调节齿框高度，可以让拨头接触上排、下排或完全脱开。',
  detail:
    '调速器可以用这一结构微调阀门。切换中性位置，虽然拨头继续转动，齿框却不再移动。本例把多次单向进给和退回复位合并在一个展示周期内。',
  english: {
    title: 'Reversing rack feed',
    summary:
      'A rotating finger runs between two rows of teeth. Raise or lower the frame to engage either row or neither.',
    detail:
      'A governor can use this arrangement to trim a valve setting. In neutral the finger keeps turning while the frame stays still. One demonstration cycle combines several feed steps in one direction with a return to the starting position.',
  },
  controls: [
    pick('接触一侧', ['下排', '空挡', '上排']),
    range('步距', 0.29, 0.48, 0.01, 0.38),
    range('每程格数', 2, 5, 1, 4, ' 格'),
  ],

  build(g, [k, p, n]) {
    const h = -2.568,
      r = 0.936,
      H = 1.514,
      dir = 1 - k,
      W = 3.203
    bench(g, h, 7.977, 3.089)
    post(g, 0, 0, h, -0.831, 0.377)
    const carrier = group(g)
    const wheel = arm(g, orange, r, 0.289, 0.157, 0.151, { holes: [[0, 0, bore]], bush: false })
    const roll = disc(wheel, brass, r, 0, -0.208, 0.062, 0.515)
    for (const s of [-1, 1]) {
      const arm = sawrack(carrier, -s * 6 * p, s * H, 0.163, 12, p, 0, 0.336)
      arm.rotation.z = (-s * PI) / 2
      box(carrier, steel, 0, s * (H + 0.068), 0, 2 * W, 0.213, 0.358)
      box(carrier, iron, s * W, 0, 0, 0.203, H * 2 + 0.343, 0.361)
      rodX(carrier, bright, s * (W + 0.49), 0, 0, 0.083, 1.065)
    }
    const shift = H - 0.35 - r
    for (const s of [-1, 1]) {
      const py = -H + dir * shift - 0.298
      box(g, dark, 1.73 * s, (h + py) * 0.5, 0, 0.393, abs(py - h) + 0.065, 0.485)
      disc(g, iron, 1.73 * s, py, 0, 0.118, 0.508)
    }
    return {
      move(t) {
        const u = (n * (1 - cos(t))) / 2,
          a = mod(u, 1) * TAU - PI
        const b = asin(p / (2 * r)),
          b0 = clampStep(a, b)
        const travel = sin(b0) * r + p * 0.5
        carrier.position.x = dir * ((Math.floor(u) - n * 0.5) * p + travel + 0.048)
        carrier.position.y = dir * shift
        wheel.rotation.z = a - PI / 2
        roll.position.x = r - 0.061 - 0.103 * min(1, max(0, (abs(a) - b) * 7))
      },
      labels: [tag('拨头', wheel, r, 0, 0.219, 1), tag('齿框', carrier, -1.636, H, 0.18, -1)],
      metric: dir ? '单程进给 ' + round(p * n) : '中位停歇',
    }
  },
})
