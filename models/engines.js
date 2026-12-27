import {
  T,
  TAU,
  hole,
  plate as makePlate,
  PI,
  cos,
  sin,
  sqrt,
  hypot,
  asin,
  xy,
  angle,
  place,
  face,
  group,
  arm,
  bench,
  post,
  pin,
  bore,
  pulley,
  slotted,
  rodY,
  ring,
  disc,
  box,
  tag,
  iron,
  brass,
  paint,
  dark,
  steel,
  orange,
  bright,
  model,
  range,
  pick,
  round,
} from '../lib/solid.js'
import { cylinder, piston, mountCylinder } from '../lib/cylinder.js'
import { connecting, crankDisk } from '../lib/linkage.js'
import { gear, meshAngle, annulus } from '../lib/gears.js'

const pistonGuide = model(
  [326, 327, 330, 331],
  '活塞',
  '活塞杆直线导向',
  '曲柄回转 → 垂直往复',
  '活塞杆必须沿缸筒轴线移动。切换导向方式，比较滑块、滚轮、叉形杆和横槽各自承担的运动。',
  '图 326 使用固定槽，327 换成双滚轮。330 将杆向上延伸，在气缸轴线上增加导套。331 使用带侧柱导向的槽框，省去斜置连杆。剖开的前壁可以看见活塞密封环始终留在缸内。',
  [pick('导向结构', ['直槽', '滚轮', '延长杆', '横槽']), range('曲柄半径', 0.447, 0.846, 0.003, 0.687)],
  (g, [k, r]) => {
    const S = 2 * r,
      Y = k === 3 ? 0.686 : 2.166,
      L = k === 3 ? 0 : 2.248,
      mid = Y - L,
      C = mid - 2.721,
      h = C - r - 0.728
    bench(g, h, 5.654, 4.426)
    const drive = crankDisk(g, [0, Y], r, h, -0.768, 1.221, r + 0.423, iron)
    const z = 0.881
    cylinder(g, 0, C, z, 0.587, S)
    mountCylinder(g, 0, C, z, h, S)
    const head = piston(g, 0, C, z, 0.587, mid - C - 0.032)
    const guide = group(g)
    let link,
      wheels = []
    const X = k === 3 ? r + 0.563 : k === 1 ? 0.897 : 0.544
    for (const i of [-1, 1]) {
      const start = C + r + 0.327
      box(g, paint, i * X, (start + mid + r + 0.584) / 2, z, 0.179, mid + r + 0.584 - start, 0.361)
      box(g, dark, (i * (X + 0.25)) / 2, start, z, X - 0.261, 0.126, 0.331)
      box(g, bright, i * X, mid, z, 0.188, S + 0.856, 0.388)
    }
    if (k !== 3) {
      link = connecting(g, orange, L, 0.218)
      pin(guide, 0, 0, 0.119, 0.619, 0.104)
      if (k === 0) box(guide, steel, 0, 0, z, 0.867, 0.554, 0.511)
      else if (k === 1) {
        box(guide, iron, 0, 0, z + 0.206, 1.201, 0.239, 0.124)
        for (const i of [-1, 1]) {
          pin(guide, i * 0.546, 0, 0.686, 1.223, 0.077)
          wheels.push(ring(guide, steel, i * 0.546, 0, 0.863, 0.249, 0.086, 0.238, 0.019))
        }
      } else {
        box(guide, orange, 0, 0, z, 0.681, 0.415, 0.531)
        rodY(guide, bright, 0, 1.116, z, 0.103, 2.233)
        ring(g, dark, 0, 1.377, z, 0.248, 0.119, 0.483).rotation.x = PI / 2
        box(g, dark, 0, 1.414, z + 0.311, 1.218, 0.264, 0.177)
      }
    } else {
      const slot = slotted(guide, orange, 2 * r + 0.059, 0.211, 0.274, 0.193, 0, 2 * r + 0.059, 0.132, [])
      slot.position.x = -r - 0.0295
      box(guide, steel, 0, 0, z, 0.622, 0.412, 0.387)
      box(guide, iron, 0, -0.241, 0.526, 0.286, 0.138, 0.562)
      for (const i of [-1, 1]) box(guide, dark, i * (X - 0.217), 0, 0.62, 0.211, 0.582, 1.069)
    }
    return {
      move(t) {
        drive.rotation.z = t
        const P = xy(0, Y, r, t),
          y = k === 3 ? P[1] : P[1] - sqrt(L ** 2 - P[0] ** 2)
        guide.position.y = y
        head.position.y = C + y - mid
        if (link) face(link, P, [0, y])
        wheels.forEach((w, i) => (w.rotation.z = (i ? -y : y) / 0.249))
      },
      labels: [tag('曲柄销', drive, r, 0, 1.297), tag('活塞', head, 0, 0, 0.592, -1)],
      metric: '活塞行程 ' + round(S),
    }
  },
  {
    aliases: { 326: '滑槽十字头', 327: '滚轮十字头', 330: '延长活塞杆导向', 331: '横槽十字头' },
    presets: { 327: [1, 0.687], 330: [2, 0.633], 331: [3, 0.729] },
  }
)

const twin = model(
  328,
  '活塞',
  '卡特赖特双轮导向',
  '两轮反转 → 直线往复',
  '两只相同的齿轮带着等长曲柄镜像转动。两侧连杆同时拉住横头，不用侧向导轨也能保持居中。',
  '观察两根连杆的倾角。镜像布置让横向偏移互相抵消，竖直方向的推进量相同。调节曲柄半径不会改变两只齿轮的中心距。',
  [range('曲柄半径', 0.319, 0.769, 0.005, 0.619), range('连杆长度', 2.228, 3.11, 0.003, 2.588)],
  (g, [r, L]) => {
    const R = 1.149,
      n = 20,
      m = (2 * R) / n,
      H = 2.051,
      Y = H - L,
      C = Y - 2.301,
      h = C - r - 0.618
    bench(g, h, 5.676, 3.87)
    const head = piston(g, 0, C, 0.754, 0.671, 2.251)
    cylinder(g, 0, C, 0.754, 0.671, 2 * r)
    mountCylinder(g, 0, C, 0.754, h, 2 * r)
    const cross = box(g, iron, 0, Y, 0.724, 2 * R + 0.473, 0.262, 0.251)
    const sides = [-1, 1].map(s => {
      post(g, s * R, H, h, -0.861, 0.281)
      const wheel = gear(g, s * R, H, 0, n, m, s === 1 ? iron : orange, { window: 0 })
      const pin1 = pin(wheel, r * cos(s === 1 ? -PI / n : 0), r * sin(s === 1 ? -PI / n : 0), 0.19, 0.618)
      const rod = connecting(g, steel, L, 0.443),
        pin2 = pin(g, s * R, Y, 0.314, 0.611, 0.101, -1)
      return { s, wheel, pin1, rod, pin2 }
    })
    return {
      move(t) {
        const y = H + r * sin(t) - sqrt(L * L - (r * cos(t)) ** 2)
        head.position.y = C + y - Y
        cross.position.y = y
        for (const { s, wheel, rod, pin2 } of sides) {
          wheel.rotation.z = s === 1 ? meshAngle(t, n, n) : t
          const P = xy(s * R, H, r, s === 1 ? PI - t : t),
            Q = [s * R, y]
          place(pin2, Q)
          face(rod, P, Q)
        }
      },
      labels: [tag('同步齿轮', sides[1].wheel, 0, 0, 0.368), tag('横头', cross, -0.34, 0, 0.139, -1)],
      metric: '行程 ' + round(2 * r, 3),
    }
  }
)

const straight = model(
  329,
  '活塞',
  '内摆线直线机构',
  '行星滚动 → 精确直线',
  '行星轮的直径正好是固定内齿圈的一半。选取节圆上的一点，它就沿着同一条直径来回移动。',
  '按原书图 329，圆盘 C 带着偏心销公转，销上的行星轮 B 在固定内齿圈 D 中滚动。观察节圆上的连接点，公转和自转带来的水平位移正好抵消。把相位拖到 90° 和 270°，比较滑杆的两个行程端点。',
  [range('行星轮齿数', 14, 26, 2, 18, ' 齿'), range('节圆半径', 0.789, 1.147, 0.002, 0.947)],
  (g, [n, r]) => {
    const y = 1.431,
      length = 4 * r + 1.243,
      h = y - 2 * r - length - 0.324,
      m = (r * 2) / n
    bench(g, h, 6.23, 4.391)
    post(g, 0, y, h, -1.046, -0.296)
    const ringOuter = annulus(g, 0, y, 0, n * 2, m, iron, { rim: 0.308 })
    ring(ringOuter, dark, 0, 0, -0.623, 2 * r + 0.25, 2 * r + 0.191, 0.793)
    pulley(g, 0, y, -1.097, 2 * r + 0.249, dark, 0.139, 5)
    const carrier = group(g, 0, y, 0)
    // Brown, fig. 329, plate C. Bore the central shaft and orbiting journal.
    const carrierDisk = new T.Shape()
    carrierDisk.absarc(0, 0, 1.43 * r, 0, TAU)
    hole(carrierDisk, 0, 0, bore + 0.012)
    hole(carrierDisk, r, 0, bore + 0.012)
    makePlate(carrier, steel, carrierDisk, 0, 0, -0.416, 0.147, 0.012)
    pin(carrier, r, 0, -0.536, 0.577)
    const small = gear(carrier, r, 0, 0, n, m, orange)
    const plate = arm(small, steel, r, 0.46, 0.167, 0.154, { bush: false })
    plate.rotation.z = PI - PI / n
    pin(plate, r, 0, -0.102, 0.752, 0.101, 0)
    const slide = group(g, 0, y, 1.371)
    box(slide, brass, 0, 0, 0, 0.471, 0.322, 0.311)
    rodY(slide, bright, 0, -length / 2, 0, 0.102, length)
    ring(g, iron, 0, y - 2 * r - 0.923, 1.371, 0.266, 0.119, 0.411).rotation.x = PI / 2
    box(g, dark, 0.453, h + (length - 0.611) / 2, 1.371, 0.46, length - 0.611, 0.466)
    return {
      move(t) {
        carrier.rotation.z = t
        small.rotation.z = PI / n - 2 * t
        slide.position.y = y + 2 * r * sin(t)
      },
      labels: [tag('行星轮', small, 0, 0, 0.293), tag('直线描点', slide, 0, 0, 0.173, -1)],
      metric: '理论行程 ' + round(4 * r),
    }
  },
  { angle: 38, keywords: '图西偶 卡尔达诺 Hypocycloid' }
)

const oscillating = model(
  [344, 345],
  '活塞',
  '摆动气缸机构',
  '曲柄回转 → 缸体摆动',
  '连杆直接连在活塞上，气缸自己绕耳轴摆动，对准曲柄销的方向。',
  '在气缸中部设置支点，或把它移到一端并将整个布置倒置，可以省去直线滑架。切换侧面观察固定耳轴与往复活塞杆的相对位置。',
  [
    range('曲柄半径', 0.364, 0.749, 0.005, 0.604),
    pick('耳轴位置', ['缸体中部', '顶部倒置']),
    range('轴间距', 3.424, 3.924, 0.005, 3.719),
  ],
  (g, [r, k, d]) => {
    const sign = k ? -1 : 1,
      A = [0, d * 0.5 * sign],
      B = [0, -d * 0.5 * sign],
      h = -3.579,
      z = 0.629
    bench(g, h, 4.398, 3.944)
    const crank = crankDisk(g, A, r, h, -0.431, 1.381, r + 0.327)
    post(g, ...B, h, k ? -1.476 : -0.861, -0.337, 0.104, 0.311, 0.349, 0)
    const frame = group(g, ...B, z),
      u = k ? 0.817 : 0
    cylinder(frame, 0, u, 0, 0.573, 2 * r)
    disc(frame, iron, 0, 0, -0.783, 0.173, 0.342)
    if (k) box(frame, dark, 0, 0.357, -0.791, 0.269, 1.08, 0.224)
    const head = piston(frame, 0, u, 0, 0.573, d - u - 0.152)
    ring(head, steel, 0, d - u, 0, 0.196, bore, 0.466)
    return {
      move(t) {
        const p = xy(...A, r, t)
        crank.rotation.z = t
        frame.rotation.z = angle(B, p) - PI / 2
        head.position.y = u + hypot(p[0], p[1] - B[1]) - d
      },
      labels: [tag('摆动缸', frame, -0.644, u, 0, -1), tag('曲柄销', crank, r, 0, 1.432)],
      metric: '最大摆角 ' + round((asin(r / d) * 180) / PI, 1) + '°',
    }
  },
  { aliases: { 344: '中置耳轴摆缸', 345: '倒置摆缸' }, presets: { 345: [0.544, 1, 3.624] } }
)
export default [pistonGuide, twin, straight, oscillating]
