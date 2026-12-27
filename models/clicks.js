import {
  PI,
  TAU,
  sin,
  cos,
  deg,
  mod,
  xy,
  min,
  sqrt,
  clamp,
  floor,
  round,
  model,
  pick,
  range,
  group,
  bench,
  post,
  place,
  face,
  arm,
  pin,
  box,
  coil,
  disc,
  bore,
  guide,
  pulley,
  tag,
  brass,
  orange,
  iron,
  steel,
  bright,
  dark,
  paint,
} from '../lib/solid.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'

const toothCount = range('棘齿数', 10, 24, 1, 16, ' 齿'),
  steps = range('单程齿数', 1, 3, 1, 1, ' 齿')
const lift = t => (1 - cos(t)) / 2
function ratchetStep(t, s) {
  return (floor(t / TAU) + (mod(t) < PI ? lift(t) : 1)) * s
}
// Shaft, radial pawl follower and its carrying arm. The pivot is kept
// coaxial while the spring-loaded nose rises on the tooth's return flank.
function driver(g, w, offset, z, m = orange, withSpring = false) {
  const { R } = w.rim
  const p = ratchetPawl(g, w, offset, m)
  const bar = arm(g, m, R + 0.189, z, 0.188, 0.131, { holes: [[0, 0, bore]], flat: true, bush: false })
  bar.position.x = w.position.x
  bar.position.y = w.position.y
  pin(bar, R + 0.181, 0, 0.254 - z, 0.109, 0.056, 0)
  if (withSpring) coil(bar, brass, [R * 0.5, 0, 0.116], [R + 0.16, 0, 0.116], 0.041, 0.009, 8)
  const u = group(g, w.position.x, w.position.y, 0)
  u.set = (motion, theta) => {
    p.set(motion, theta)
    bar.rotation.z = p.rotation.z
  }
  return { p, bar, set: u.set }
}
const single = model(
  [75, 225, 235, 232, 277],
  '棘轮',
  '摇臂棘轮进给',
  '往复摆动 → 间歇转动',
  '棘爪随摇臂前进时推着棘轮走，返程时沿齿背抬起，越过齿尖。',
  '把单程齿数调成 1，拖动相位，观察爪尖先抵住陡面、再沿缓坡滑过。图 75 用往复杆推动摇臂，图 225 直接摆动手柄，图 235 靠弹簧保持接触。图 277 在此只保留通用的弹簧拨爪分度运动。这里用径向导向的棘爪展示接触过程。',
  [toothCount, steps, pick('驱动件', ['推杆', '摇臂', '带簧摇臂'])],
  (g, [n, k, mode]) => {
    const R = 1.563,
      h = -2.284,
      s = (k * TAU) / n,
      x = mode ? 0 : -0.82
    bench(g, h, 6.697, 3.23)
    post(g, x, 0, h, -0.786, 0.983)
    const w = ratchet(g, x, 0, 0, R, n, iron)
    const shift = (Math.round(((PI - s / 2) * n) / TAU) * TAU) / n
    const pawn = driver(g, w, shift, 0.436, orange, mode === 2)
    const lever = arm(g, steel, 1.586, 0.634, 0.176, 0.141, { bush: false })
    lever.position.x = x
    pin(lever, 1.586, 0, -0.09, 0.383)
    const rod = mode ? null : arm(g, bright, 2.45, 0.865, 0.156, 0.12, { bush: false })
    const slide = group(g),
      Y = -0.327,
      L = 2.45
    if (!mode) {
      pin(slide, 0, 0, 0.725, 1.114)
      box(slide, dark, 0, 0, 0.502, 0.48, 0.491, 0.446)
      box(slide, orange, 0.536, 0, 0.456, 0.988, 0.201, 0.232)
      box(g, paint, 2.471, (Y + h) / 2 - 0.278, 0.449, 0.343, Y - h - 0.556, 0.591)
      box(g, iron, 2.471, Y - 0.329, 0.463, 2.889, 0.139, 0.548)
    }
    return {
      move(t) {
        const a = s * lift(t),
          u = ratchetStep(t, s),
          v = a - s / 2 - 0.783
        pawn.set(a, u)
        w.rotation.z = u
        lever.rotation.z = v
        if (rod) {
          const P = xy(x, 0, 1.586, v),
            Q = [P[0] + Math.sqrt(L ** 2 - (Y - P[1]) ** 2), Y]
          face(rod, P, Q)
          place(slide, Q)
        }
      },
      labels: [tag('棘爪', pawn.p, R + 0.123, 0, 0.246, -1), tag('棘轮', w, 0.793, 0, 0.163)],
      metric: '每周期转过 ' + round(s / deg) + '°',
    }
  },
  {
    presets: { 225: [14, 1, 1], 235: [18, 1, 2], 232: [12, 2, 1], 277: [10, 1, 2] },
    aliases: {
      75: '推杆棘轮进给',
      225: '摇臂棘轮',
      235: '弹簧棘爪进给',
      232: '提爪棘轮进给',
      277: '弹簧拨爪分度',
    },
  }
)

const reversible = model(
  [121, 155, 415],
  '棘轮',
  '可逆棘轮进给',
  '推杆往复 → 可逆步进',
  '把棘爪换到另一边，进给轴便反向转动。可比较圆盘和弯臂两种驱动。',
  '机床工作台的每次进给量由一次拨过的齿数决定。图 415 从两个相反方向的爪中选择一个接合，这里展开到外缘。切换方向时，示例同时镜像了爪和齿的配合面，展示双向棘爪对相反齿面的作用。',
  [toothCount, pick('进给方向', ['逆时针', '顺时针']), pick('载体', ['摆盘', '肘杆', '双爪'])],
  (g, [n, rev, mode]) => {
    const h = -2.41,
      R = 1.42,
      s = TAU / n
    bench(g, h, 6.039, 3.118)
    const p = group(g)
    if (rev) p.scale.x = -1
    post(p, 0, 0, h, -1.14, 1.075)
    const w = ratchet(p, 0, 0, 0, R, n, steel)
    const a = driver(p, w, Math.round(n / 4) * s, 0.429)
    const frame = group(p)
    const idle = mode === 2 ? driver(p, w, -Math.round(n / 4) * s, 0.543, steel) : null
    if (!mode) pulley(frame, 0, 0, -0.442, 1.875, iron, 0.199, 5)
    const bar = arm(frame, orange, 1.833, 0.681, 0.191, 0.133)
    bar.rotation.z = -s / 2
    pin(bar, 1.833, 0, mode ? -0.106 : -1.201, 0.413)
    const link = group(p)

    const handle = arm(link, steel, 1.491, 0.944, 0.158, 0.126, { bush: false })
    handle.rotation.z = PI / 2
    const connector = arm(p, steel, 0.983, 0.441, 0.159, 0.13, { bush: false })
    connector.rotation.z = PI / 2
    return {
      move(t) {
        const u = lift(t) * s,
          v = ratchetStep(t, s)
        frame.rotation.z = u
        w.rotation.z = v
        a.set(u, v)
        if (idle) {
          idle.p.set(u, v, 0.217)
          idle.bar.rotation.z = idle.p.rotation.z
        }
        place(link, xy(0, 0, 1.833, bar.rotation.z + u))
        connector.rotation.z = u + 0.773
      },
      labels: [tag('换向爪', a.p, R + 0.131, 0, 0.267, -1), tag('推杆', handle, 0.911, 0, 0.068)],
      metric: '单次进给 ' + round(s / deg) + '°',
    }
  },
  {
    aliases: { 121: '摆盘双向进给', 155: '肘杆双向进给', 415: '双爪选向进给' },
    presets: { 155: [14, 1, 1], 415: [18, 1, 2] },
  }
)

const spring = model(
  73,
  '棘轮',
  '压簧单圈拨齿',
  '连续旋转 → 单齿步进',
  '随盘转动的棘爪经过固定簧片时被压向轮齿，离开后弹起，棘轮停止。',
  '主动盘和棘轮同轴。观察橙色拨爪接近上方簧片的过程，只有进入工作角度才会压下。把运转速度降到四分之一，可以看清脱开和停歇。',
  [toothCount, range('压下位置', 58, 122, 1, 90, '°')],
  (g, [n, a]) => {
    const h = -2.316,
      R = 1.207,
      s = TAU / n
    bench(g, h, 5.86, 3.363)
    post(g, 0, 0, h, -1.076, 0.462)
    const drive = pulley(g, 0, 0, -0.435, 1.817, iron, 0.189)
    const w = ratchet(g, 0, 0, 0, R, n, steel)
    const p = ratchetPawl(g, w, 0, orange, 0.035)
    const U = Math.round((a * deg - 0.5 * s) / s) * s
    const shoe = group(g)
    shoe.rotation.z = U
    const leaf = arm(shoe, brass, 1.557, 0.452, 0.102, 0.084, { holes: [], flat: true })
    place(leaf, [1.815, -0.353], PI / 2 + 0.204)
    const A = xy(0, 0, 1.815, U)
    const x = A[0] + 0.351 * sin(U),
      y = A[1] - 0.351 * cos(U)
    box(g, paint, -2.186, (h + y) / 2, 0.577, 0.219, y - h, 0.215)
    box(g, dark, (-2.186 + x) / 2, y, 0.61, 2.336 + x, 0.168, 0.262)
    box(p, orange, R + 0.197, 0, -0.256, 0.135, 0.201, 0.21)
    return {
      move(t) {
        const u = mod(t - U),
          v = floor((t - U) / TAU) * s + min(s, u)
        drive.rotation.z = t
        w.rotation.z = v
        const extra = u < s ? 0 : 0.169 * clamp(min(u - s, TAU - u) * 6, 0, 1)
        p.set(t, v, extra)
      },
      labels: [tag('压簧', leaf, 0.728, 0, 0.051, -1), tag('拨爪', p, R + 0.18, 0, 0.223, 1, 1)],
      metric: '每转推进 1 齿',
    }
  },
  { angle: 89 }
)

const dual = model(
  [77, 78, 236, 79, 206],
  '棘轮',
  '双爪交替进给',
  '双向摆动 → 单向转动',
  '两路棘爪交替推轮。一个越过齿背时，另一个正把轮子向前推。',
  '单个棘爪要等到下次工作行程才能再进给。两只棘爪交替工作，可以利用两个方向的输入行程。图 79 的两根连杆和推杆形成对称菱形。图 77、78 和 236 用不同的摇杆布置，本例将爪尖的运动展开在同一端面。',
  [
    range('棘齿数', 12, 24, 2, 16, ' 齿'),
    pick('分配机构', ['轮缘销', '双摆臂', '对称推杆']),
    range('每程齿数', 1, 2, 1, 1, ' 齿'),
  ],
  (g, [n, mode, k]) => {
    const A = TAU / n,
      step = k * A,
      R = 1.394,
      h = -2.181,
      x = mode === 2 ? -1.161 : 0
    bench(g, h, mode === 2 ? 8.476 : 5.967, 3.773)
    post(g, x, 0, h, -0.852, 1.156)
    const w = ratchet(g, x, 0, 0, R, n, iron)
    const arms = [
      driver(g, w, Math.round(n / 4) * A, 0.465),
      driver(g, w, -Math.round(n / 4) * A, 0.694, steel),
    ]
    const links = []
    if (!mode)
      for (let i = 0; i < n; i++)
        disc(w, brass, 1.002 * cos(i * A), 1.002 * sin(i * A), 0.206, 0.067, 0.109, 16)
    const end = group(g)
    if (mode === 2) {
      for (const s of [-1, 1]) {
        const link = arm(g, s > 0 ? orange : steel, 1.712, s > 0 ? 1.286 : 1.492, 0.153, 0.13, { bush: false })
        pin(link, 0, 0, -(s > 0 ? 0.801 : 0.798), 0.11, 0.091)
        const rocker = arm(g, iron, 1.187, s > 0 ? 0.465 : 0.694, 0.157, 0.109, { bush: false })
        links.push([s, link, rocker])
      }
      pin(end, 0, 0, 1.023, 1.624, 0.092)
      box(end, dark, 1.05, 0, 1.094, 2.394, 0.221, 0.22)
      guide(g, 2.756, 0, 1.094, 0.472, 0.249, 0.242)
      box(g, paint, 2.756, h * 0.5 - 0.099, 1.097, 0.446, -h - 0.199, 0.398)
    } else {
      for (const p of arms) {
        box(p.bar, brass, 0.923, 0, 0.087, 1.13, 0.079, 0.074, 0.032)
        disc(p.bar, steel, R + 0.142, 0, 0.066, 0.096, 0.097)
      }
    }
    return {
      move(t) {
        const u = step * lift(t),
          v = step * (floor(t / TAU) * 2 + (mod(t) < PI ? lift(t) : 2 - lift(t)))
        w.rotation.z = v
        arms[0].set(u, v)
        arms[1].set(-u, v)
        for (const [s, link, rocker] of links) {
          const a = s * (0.534 + u),
            p = xy(x, 0, 1.187, a)
          const q = [p[0] + sqrt(1.712 ** 2 - p[1] ** 2), 0]
          place(rocker, [x, 0], a)
          place(end, q)
          face(link, p, q)
        }
      },
      labels: [
        tag('推爪', arms[0].p, R + 0.167, 0, 0.257, -1),
        tag('回程爪', arms[1].p, R + 0.167, 0, 0.247, 1, 1),
      ],
      metric: '每周期步进 ' + 2 * k + ' 齿',
    }
  },
  {
    aliases: {
      77: '轮缘销双爪进给',
      78: '摆臂双爪进给',
      236: '交替双棘爪',
      79: '菱形连杆双爪',
      206: '双爪往复摇杆',
    },
    presets: { 78: [14, 1, 1], 236: [18, 1, 1], 79: [18, 2, 1], 206: [16, 1, 2] },
  }
)
export default [single, reversible, spring, dual]
