import {
  T,
  PI,
  TAU,
  deg,
  cos,
  sin,
  mod,
  round,
  abs,
  min,
  asin,
  smooth,
  clamp,
  xy,
  range,
  pick,
  model,
  group,
  bench,
  post,
  pin,
  place,
  arm,
  hole,
  plate,
  bore,
  ring,
  rodY,
  box,
  disc,
  tag,
  steel,
  brass,
  orange,
  iron,
  dark,
  bright,
} from '../lib/solid.js'
import { polar, cam, support, rockerAngle, lifterStand } from '../lib/cam.js'

// Long rise and short release; the finite ramp avoids an instantaneous jump.
function wipers(n, r, h, rise = 0.75) {
  return polar(a => {
    const f = mod((PI / 2 - a) * n) / TAU
    const u = f < rise ? f / rise : (1 - f) / (1 - rise)
    return r + h * (0.5 - 0.5 * cos(PI * u))
  }, n * 72)
}
function liftPair(g, n, h, press) {
  const X = press ? -1.814 : 0.558,
    Y = -0.321,
    D = 2.257,
    P = [X + D, 0.731],
    H = -2.18
  bench(g, H, 8.253, 3.015)
  post(g, X, Y, H, -0.875, 0.341)
  post(g, ...P, H, -0.886, 0.276)
  const pts = wipers(n, 0.521, h, 0.869)
  const disk = cam(g, X, Y, 0, pts)
  const length = press ? 5.02 : 5.401,
    offset = press ? 2.861 : length
  const lever = group(g, ...P, 0)
  const s = new T.Shape()
  s.moveTo(-offset, -0.162)
  s.lineTo(length - offset + 0.14, -0.162)
  s.lineTo(length - offset + 0.14, 0.162)
  s.lineTo(-offset, 0.162)
  s.closePath()
  hole(s, 0, 0, bore)
  plate(lever, steel, s, 0, 0, 0, 0.481, 0)
  const solve = t => rockerAngle(pts, t, D, P[1] - Y, 0.162)
  let strike = Infinity
  // Each lobe repeats the same motion. Sample that interval densely before
  // setting the anvil height so narrow minima between lobes are included.
  for (let i = 0; i < 192; i++) {
    const a = solve((i * TAU) / (n * 192))
    strike = min(
      strike,
      P[1] + (press ? length - offset : -offset) * sin(a) - 0.725 * cos(a) - 0.244 * abs(sin(a))
    )
  }
  const x = press ? length - offset : -offset
  box(lever, dark, x, -0.19, 0, 0.484, 1.046, 0.668, 0.045)
  box(lever, iron, x, -0.65, 0, 0.493, 0.152, 0.683, 0.026)
  const q = P[0] + x
  box(g, dark, q, (H + strike) * 0.5 - 0.132, 0, 0.681, strike - H - 0.262, 0.772)
  box(g, iron, q, strike - 0.142, 0, 0.958, 0.231, 0.804, 0.032)
  return {
    move(t) {
      lever.rotation.z = solve(t)
      disk.rotation.z = t
    },
    labels: [
      tag(press ? '上刃' : '锤头', lever, x, 0.141, 0.341, press ? 1 : -1),
      tag('凸轮', disk, 0, 0, 0.427, press ? -1 : 1, 1),
    ],
    metric: '每圈 ' + n + ' 次' + (press ? '剪切' : '落锤'),
  }
}
const hammer = model(
  [72, 353],
  '凸轮',
  '凸轮杠杆锤',
  '连续旋转 → 间歇锤击',
  '凸轮先抬起锤杆，再让锤头落回砧面。增加凸起数，一圈中的锤击次数也增加。',
  '锤杆的固定轴位于右端。图 72 中凸轮在锤杆中段施力，左端行程放大。图 353 中支点移到锤头和凸轮之间，使用相反一侧的铰接。这里按接触轮廓定位，省略冲击和反弹。',
  [
    range('凸起数', 1, 4, 1, 4, ' 个'),
    range('凸起高度', 0.251, 0.629, 0.001, 0.51),
    pick('支点布置', ['端支点', '中支点']),
  ],
  (g, [n, h, k]) => {
    const result = liftPair(g, n, h, k === 1)
    result.labels[0][0] = '锤头'
    result.metric = '每圈 ' + n + ' 次落锤'
    return result
  },
  { aliases: { 72: '端支点杠杆锤', 353: '中支点杠杆锤' }, presets: { 353: [4, 0.52, 1] } }
)
const shear = model(
  130,
  '凸轮',
  '凸轮杠杆剪',
  '连续旋转 → 钳口开合',
  '转盘抬起杠杆长臂，支点另一侧的上刃随之下降。',
  '比较锤杆和剪刃相对支点的位置。这里输入和输出分列两侧，凸轮上升时剪刃反而向下。模型省略材料变形和实际切削。',
  [range('凸轮升程', 0.252, 0.612, 0.01, 0.452), range('凸起数', 1, 2, 1, 1, ' 个')],
  (g, [h, n]) => liftPair(g, n, h, true)
)

const lift = model(
  [85, 138, 286],
  '凸轮',
  '凸轮直动顶杆',
  '轮廓转动 → 顶杆升降',
  '顶杆的接触面从轮廓的最高点获得位移。切换轮廓，比较缓升快回、起伏运动和短摆升程。',
  '图 85 的拨片抬起冲杆，图 138 利用曲面改变速度，图 286 用摇轴上的凸趾开启提升阀。这个剖开示例用同一导向件展示三种接触规律。回落按轮廓跟随处理。',
  [pick('驱动轮廓', ['双拨片', '渐升曲面', '摆动凸趾']), range('凸起高度', 0.23, 0.743, 0.001, 0.554)],
  (g, [k, h]) => {
    const b = -2.812,
      y = -0.883
    bench(g, b, 5.389, 2.739)
    post(g, 0, y, b, -0.713, 0.324)
    const pts =
      k === 0
        ? wipers(2, 0.586, h, 0.894)
        : k === 1
          ? wipers(1, 0.623, h, 0.674)
          : polar(u => 0.6 + h * Math.max(0, cos(u)) ** 3)
    const disk = cam(g, 0, y, 0, pts)
    const slide = group(g)
    box(slide, steel, 0, 0.081, 0, 3.161, 0.162, 0.353)
    rodY(slide, bright, 0, 1.297, 0, 0.104, 2.36)
    rodY(slide, dark, 0, 2.49, 0, 0.245, 0.116)
    lifterStand(g, 0, 1.706, b)
    if (!k) {
      box(slide, dark, 1.548, -1.124, 0, 0.163, 2.166, 0.244)
      box(slide, iron, 1.588, -2.079, 0, 0.515, 0.228, 0.48)
    }
    return {
      move(t) {
        const a = k === 2 ? (PI / 2) * (1 + sin(t)) : t
        disk.rotation.z = a
        slide.position.y = y + support(pts, PI / 2 - a) + 0.008
      },
      labels: [tag('推杆', slide, 0, 0.79, 0.11, 1), tag('凸轮', disk, 0, 0, 0.429, -1, 1)],
      metric: '轮廓高度 ' + round(h, 3),
    }
  },
  {
    presets: { 138: [1, 0.621], 286: [2, 0.55] },
    aliases: { 85: '双拨片落杆', 138: '变速顶杆凸轮', 286: '凸趾提升阀' },
  }
)

const release = model(
  86,
  '凸轮',
  '脱钩回落卷筒',
  '旋转运动 → 往复提水',
  '驱动销带着卷筒收绳。到达止挡，挂钩松开，泵杆把卷筒拉回原位。',
  '让驱动销转到上方，注意挂钩在止挡处如何抬起。卷筒随即反转放绳。此处用规定的回程表示泵杆和水的重力作用。',
  [range('卷筒半径', 0.78, 1.22, 0.01, 0.98), range('牵引角', 88, 168, 1, 128, '°')],
  (g, [r, a]) => {
    const x = -0.586,
      y = 0.493,
      A = a * deg,
      travel = (r + 0.052) * A,
      hi = y - 0.947,
      h = hi - 2 * travel - 1.064
    bench(g, h, 6.974, 3.49)
    post(g, x, y, h, -0.961, 1.152)
    const drum = group(g, x, y, 0)
    ring(drum, steel, 0, 0, 0, r, bore, 0.474)
    ring(drum, dark, 0, 0, 0.261, r + 0.071, bore, 0.05)
    const claw = arm(drum, brass, r * 0.239 + 0.268, 0.453, 0.136, 0.172, {
      holes: [[0, 0, 0.088]],
      bush: false,
      flat: true,
    })
    pin(drum, r * 0.761, 0, 0.272, 0.577, 0.076)
    const drive = arm(g, orange, r + 0.268, 0.844, 0.188, 0.172, { bush: false })
    drive.position.set(x, y, 0.844)
    pin(drive, r + 0.268, 0, -0.484, 0.157, 0.089)
    const fixed = xy(x, y, r * 1.202, A - 0.491)
    box(g, dark, fixed[0], (h + fixed[1]) / 2, 1.312, 0.212, fixed[1] - h, 0.231)
    disc(g, steel, ...fixed, 1.196, 0.129, 0.223)
    const mass = group(g, x + r + 0.052, 0, 0)
    box(mass, dark, 0.406, 0, 0, 1.116, 0.23, 0.386)
    rodY(mass, bright, 0.882, -(travel + 0.83) / 2, 0, 0.101, travel + 0.83)
    const string = rodY(g, brass, x + r + 0.052, 0, 0, 0.041, 1)
    const s = group(g, x + r + 0.936, h + 0.364 + travel * 0.5, 0)
    ring(s, iron, 0, 0, 0, 0.338, 0.125, travel + 0.721, 0.016).rotation.x = PI / 2
    return {
      move(t) {
        const u = mod(t),
          phi = u < A ? u : (A * (1 + cos(PI * min(1, ((u - A) / (TAU - A)) * 1.28)))) / 2
        drive.rotation.z = u - 0.491
        drum.rotation.z = phi - 0.491
        const closed = asin(0.231 / (r * 0.239 + 0.268))
        const open = smooth(clamp(min((u - A) / 0.093, (TAU - u) / 0.338), 0, 1))
        place(claw, [r * 0.761, 0], closed + open * (1.481 - closed))
        mass.position.y = hi + (r + 0.052) * (phi - A)
        const top = y
        string.scale.z = top - mass.position.y - 0.12
        string.position.y = top - string.scale.z * 0.5
      },
      labels: [tag('挂钩', claw, 0.244, 0, 0.131, -1), tag('泵杆', mass, 0.882, -0.277, 0.107)],
      metric: '每圈提放 1 次',
    }
  },
  { angle: 48 }
)
export default [hammer, shear, lift, release]
