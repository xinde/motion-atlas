import {
  slotPath,
  PI,
  TAU,
  sin,
  cos,
  sqrt,
  deg,
  xy,
  crossing,
  face,
  place,
  bench,
  post,
  pin,
  bore,
  group,
  box,
  arm,
  slotted,
  ring,
  sector,
  plate,
  disc,
  hole,
  path,
  rodY,
  model,
  pick,
  range,
  round,
  tag,
  steel,
  iron,
  brass,
  dark,
  paint,
  orange,
} from '../lib/solid.js'
import { connecting, Yguide } from '../lib/linkage.js'
import { gear, profile } from '../lib/gears.js'

function arcRail(g, z, r, a, b) {
  const p = group(g, 0, 0, z)
  for (const k of [-1, 1]) {
    const R = r + k * 0.201
    sector(p, orange, 0, 0, 0, R + 0.066, R - 0.066, a, b, 0.213, 0.012)
  }
  for (const u of [a, b]) place(box(p, iron, 0, 0, 0, 0.546, 0.134, 0.217), xy(0, 0, r, u), u)
  return p
}
const curved = model(
  [203, 210],
  '连杆',
  '弧槽变速摇杆',
  '等幅摆动 → 非线性输出',
  '滚销沿着随摆杆运动的弧槽行走。切换输出约束，可以让它带动另一根摇臂或沿竖直导轨移动。',
  '直槽的方向处处相同，弧槽的切向却随位置变化。模型用槽圆和摇臂端点轨迹的交点确定销位，直动模式则取槽圆与导向线的交点。',
  [
    pick('输出约束', ['摇臂', '直动杆']),
    range('输入半角', 8, 24, 1, 18, '°'),
    range('槽半径', 1.198, 1.647, 0.001, 1.411),
  ],
  (g, [k, a, r]) => {
    const A = [-2.039, -0.474],
      B = [1.796, -0.474],
      L = 1.783,
      D = 1.593,
      h = -2.717
    bench(g, h, 7.413, 3.694)
    post(g, ...A, h, -0.886, 0.38)
    const input = connecting(g, steel, D, 0.135)
    const track = arcRail(input, 0.281, r, k ? 0.671 : -0.467, k ? 2.563 : 1.82)
    track.position.x = D
    const strut = arm(input, iron, r, 0.036, 0.156, 0.12, { holes: [], flat: true })
    place(strut, [D, 0], k ? 2.563 : 1.82)
    disc(strut, iron, r, 0, 0.142, 0.093, 0.299)
    const rod = group(g),
      wrist = pin(g, 0, 0, 0.281, 1.047)
    ring(wrist, brass, 0, 0, 0.427, 0.119, 0.11, 0.228, 0.002)
    if (k) {
      rodY(rod, steel, 0, -1.236, 0.893, 0.107, 2.568)
      Yguide(g, A[0] + D, -0.93, h, 0.893, 1)
    } else {
      post(g, ...B, h, -0.922, 1.107)
      connecting(rod, steel, L, 0.879)
    }
    return {
      move(t) {
        const u = a * deg * sin(t),
          C = xy(...A, D, u)
        const x = A[0] + D
        const q = k ? [x, C[1] + sqrt(r * r - (x - C[0]) ** 2)] : crossing(C, B, r, L)
        place(input, A, u)
        place(wrist, q)
        if (k) place(rod, q)
        else face(rod, B, q)
      },
      labels: [tag('弧槽', track, r * 0.115, r, 0.127, -1), tag('滚销', wrist, 0, 0, 1.127)],
      metric: '摆角范围 ±' + a + '°',
    }
  },
  { aliases: { 203: '弧槽摇杆', 210: '弧槽直动杆' }, presets: { 210: [1, 18, 1.411] } }
)

const offset = model(
  220,
  '联轴器',
  '平行偏轴槽形联轴器',
  '等速旋转 → 变速旋转',
  '两根轴互相平行但中心错开。主动臂的销在另一根臂的槽内滑动，离轴心忽远忽近。',
  '两个臂每次都同步完成一整圈，但只有在两根轴同轴时瞬时角速度才相等。调大偏置后，销靠近输出轴的一段更快。',
  [range('偏心距离', 0.451, 0.93, 0.001, 0.74), range('臂长', 1.592, 2.155, 0.001, 1.88)],
  (g, [d, L]) => {
    const h = -L - d - 0.502
    bench(g, h, 6.342, 3.609)
    const x = -d / 2,
      X = d / 2
    post(g, x, 0, h, -1.119, 0.044)
    const seat = group(g, X, 0, 1.269)
    ring(seat, iron, 0, 0, 0, 0.374, bore, 0.385)
    box(seat, paint, 0, h * 0.5 - 0.128, 0, 0.458, -h - 0.255, 0.378)
    pin(g, X, 0, 0.443, 1.609)
    const driver = arm(g, orange, L, -0.173)
    const out = slotted(g, steel, L + d + 0.099, 0.675, 0.292, 0.213, L - d - 0.085, L + d + 0.061, 0.131)
    pin(driver, L, 0, 0.105, 1.083)
    return {
      move(t) {
        place(driver, [x, 0], t)
        face(out, [X, 0], xy(x, 0, L, t))
      },
      labels: [tag('主动臂', driver, L * 0.437, 0, 0.124, -1), tag('滑动销', driver, L, 0, 1.173)],
      metric: '力臂变化 ' + round(L - d) + ' ~ ' + round(L + d),
    }
  }
)

const expand = model(
  224,
  '带传动',
  '可胀带轮',
  '转动槽盘 → 轮径变化',
  '转动调节小齿轮，六条曲槽会同时向外推轮辐。每段轮缘都沿自己的径向移动。',
  '从正面看，轮辐的直线导向固定在轮毂上，橙色盘上的螺旋槽只转过一小段就能改变轮径。这里展示静止带轮调整工作直径的过程。',
  [range('径向行程', 0.307, 0.767, 0.005, 0.577), range('轮缘段数', 5, 8, 1, 6, ' 段')],
  (g, [L, n]) => {
    const R = 1.916,
      m = (2 * R) / 42,
      b = (TAU / n) * 0.603,
      h = -3.173
    bench(g, h, 7.237, 3.241)
    post(g, 0, 0, h, -1.292, 1.212)
    const s = path(profile(42, m)),
      rho = 0.767
    hole(s, 0, 0, 0.185)
    for (let i = 0; i < n; i++) {
      const center = (TAU * i) / n,
        pts = []
      for (let j = 0; j <= 78; j++) {
        const q = j / 78
        pts.push(xy(0, 0, rho + q * L, center + b * (0.5 - q)))
      }
      s.holes.push(slotPath(pts, 0.058))
    }
    const disk = group(g)
    plate(disk, orange, s, 0, 0, 0, 0.278, 0)
    ring(disk, dark, 0, 0, 0, 0.421, 0.127, 0.308, 0.011)
    const X = R + m * 7
    post(g, X, 0, h, -0.917, 0.174)
    const drive = gear(g, X, 0, 0, 14, m, iron, { d: 0.241 })
    const sectors = []
    for (let i = 0; i < n; i++) {
      const ax = group(g)
      ax.rotation.z = (i * TAU) / n
      const p = group(ax)
      slotted(ax, steel, 1.981, 0.512, 0.128, 0.147, 0.422, 1.759, 0.058, [])
      const end = group(p)
      box(end, iron, 1.473, 0, 0.747, 1.546, 0.236, 0.211)
      sector(end, dark, 0, 0, 0.633, 2.316, 2.154, (-PI * 0.914) / n, (PI * 0.914) / n, 0.657, 0.011)
      pin(p, rho, 0, -0.196, 0.882, 0.045)
      sectors.push(p)
    }
    ring(g, brass, 0, 0, 0.516, 0.42, bore, 0.177, 0.007)
    return {
      move(t) {
        const u = 0.5 - 0.5 * cos(t)
        disk.rotation.z = b * (u - 0.5)
        drive.rotation.z = PI + PI / 14 - 3 * disk.rotation.z
        sectors.forEach(p => (p.position.x = u * L))
      },
      labels: [tag('活动轮缘', sectors[2], 2.261, 0, 0.883, -1), tag('调节轮', drive, 0, 0, 0.493)],
      metric: '直径变化 ' + round(L * 2),
    }
  }
)
export default [curved, offset, expand]
