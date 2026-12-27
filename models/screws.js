import {
  T,
  PI,
  TAU,
  sin,
  group,
  model,
  pick,
  range,
  round,
  bench,
  pulley,
  box,
  ring,
  disc,
  rodX,
  ball,
  tag,
  orange,
  iron,
  bright,
  dark,
  steel,
  brass,
  paint,
} from '../lib/solid.js'
import { screw, nut } from '../lib/helix.js'
import { gearbox, lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'
const pitch = range('螺距', 0.235, 0.58, 0.005, 0.38)
const boltNut = model(
  102,
  '螺旋',
  '螺栓与螺母',
  '旋转运动 → 轴向移动',
  '握住螺栓转动螺母。每旋转一圈，螺母沿轴向移动一个螺距。',
  '从斜上方看，内外螺纹的凸起和凹槽交错。调整螺距可以比较相同转数下的位移。为保证螺母始终留在螺栓上，每行程三圈，随后退回。',
  [pitch, pick('旋向', ['右旋', '左旋'])],
  (g, [p, left]) => {
    const h = -2.633,
      q = left ? -1 : 1
    bench(g, h, 3.981, 3.458)
    const axis = gearbox(g)
    screw(axis, steel, 0, 0, 0, 0.416, 0.558, p, 4.432, { hand: q, root: iron })
    const hex = nut(axis, orange, 0, 0, 0, 0.416, 0.558, p, 0.747, { hand: q, outer: 1.005 })
    disc(axis, dark, 0, 0, -2.366, 0.893, 0.512, 6)
    disc(axis, bright, 0, 0, 2.215, 0.41, 0.082, 48)
    disc(hex, brass, 0.76, 0, 0.39, 0.061, 0.032)
    return {
      move(t) {
        hex.rotation.z = 3 * PI * sin(t)
        hex.position.z = (q * p * hex.rotation.z) / TAU
      },
      labels: [tag('螺母', hex, 0.758, 0, 0.428), tag('螺纹', axis, -0.49, 0, 1.551, -1)],
      metric: '三圈位移 ' + round(3 * p, 3),
    }
  }
)
const lead = model(
  [103, 285],
  '螺旋',
  '丝杠进给',
  '手轮旋转 → 直线进给',
  '丝杠只能转动，螺母被导轨限制旋转，于是沿着丝杠前后移动。',
  '图 103 把螺母固定在滑台上，图 285 借助空心套筒把进给传给车床尾座的顶尖。调节螺距，观察相同转数下滑台与顶尖的位置。',
  [pitch, pick('输出件', ['滑台', '尾座顶尖']), range('单程圈数', 1, 4, 1, 3, ' 圈')],
  (g, [p, k, n]) => {
    const h = -1.641
    bench(g, h, 8.633, 2.969)
    const axis = lateral(g),
      rotor = screw(axis, steel, 0, 0, 0, 0.164, 0.289, p, 5.391)
    const carriage = nut(axis, orange, 0, 0, 0, 0.164, 0.289, p, 0.796, { sides: k ? 36 : 4, outer: 0.694 })
    if (!k) carriage.rotation.z = PI / 4
    disc(rotor, iron, 0, 0, 3.054, 0.107, 0.824)
    pulley(rotor, 0, 0, 3.528, 1.158, dark, 0.221, 6, 0.176)
    disc(rotor, iron, 0, 0, 3.501, 0.241, 0.283)
    disc(rotor, orange, 0.897, 0, 3.943, 0.123, 0.638)
    bearing(g, 2.984, 0, h)
    if (k) {
      ring(carriage, steel, 0, 0, -2.218, 0.436, 0.323, 3.868, 0.013)
      const cone = new T.ConeGeometry(0.431, 0.736, 48)
      cone.rotateX(-PI / 2)
      const point = new T.Mesh(cone, iron)
      point.position.z = -4.486
      point.castShadow = true
      carriage.add(point)
      ring(axis, dark, 0, 0, -2.344, 0.711, 0.45, 0.746)
      box(g, paint, -2.344, -1.103, 0, 0.612, 1.061, 0.796)
      box(g, dark, 0, -0.81, 0, 3.684, 0.192, 0.574)
      box(g, iron, 1.527, -1.19, 0, 0.498, 0.889, 0.534)
    } else {
      disc(rotor, iron, 0, 0, -2.878, 0.105, 0.476)
      bearing(g, -2.99, 0, h)
      const slide = group(carriage)
      slide.rotation.z = -PI / 4
      box(slide, orange, 0, -0.727, 0, 1.698, 0.472, 1.383)
      box(g, iron, 0, -1.089, 0, 5.442, 0.245, 1.871)
      box(g, dark, 0, -1.351, 0, 5.348, 0.56, 1.465)
      for (const s of [-1, 1]) box(g, steel, 0, -0.867, s * 0.929, 5.416, 0.208, 0.138)
    }
    return {
      move(t) {
        const a = n * PI * sin(t) + (k ? 0 : PI / 4)
        rotor.rotation.z = a
        carriage.position.z = ((carriage.rotation.z - a) * p) / TAU
      },
      labels: [tag('手轮', rotor, 0, 0, 3.688), tag(k ? '套筒' : '滑台', carriage, 0, 0.631, 0, -1)],
      metric: '进给行程 ' + round(n * p, 3),
    }
  },
  {
    aliases: { 103: '丝杠滑台', 285: '车床尾座顶尖' },
    presets: { 285: [0.32, 1, 2] },
    keywords: '丝杆 螺杆 螺旋副',
  }
)

const press = model(
  105,
  '螺旋',
  '螺旋冲压机',
  '横杆旋转 → 压头升降',
  '横杆和螺杆一起旋转。螺母固定在机架上，螺杆只能一边转一边带着压头升降。',
  '旋转半径越大，相同手力产生的转矩越大。理想条件下，手柄端点走过的圆周长与螺距之比就是力的放大倍数。这里忽略螺纹摩擦。',
  [range('螺距', 0.236, 0.46, 0.004, 0.364), range('手柄半径', 0.829, 2.153, 0.001, 1.765)],
  (g, [p, R]) => {
    const h = -2.957
    bench(g, h, 5.421, 4.922)
    const axis = gearbox(g)
    const rotor = screw(axis, steel, 0, 0, 0, 0.213, 0.366, p, 3.284)
    nut(axis, iron, 0, 0, 0, 0.213, 0.366, p, 0.921, { outer: 0.602 })
    for (const s of [-1, 1]) {
      box(g, paint, s * 1.561, h / 2 + 0.117, 0, 0.398, -h + 0.234, 0.561)
      box(g, dark, s * 0.989, 0, 0, 1.216, 0.619, 0.511)
    }
    disc(rotor, iron, 0, 0, 1.756, 0.347, 0.336, 6)
    rodX(rotor, bright, 0, 0, 1.812, 0.082, 2 * R)
    for (const s of [-1, 1]) ball(rotor, orange, s * R, 0, 1.812, 0.193)
    disc(rotor, dark, 0, 0, -1.713, 0.369, 0.171)
    disc(rotor, orange, 0, 0, -1.932, 0.72, 0.31)
    box(g, iron, 0, (h - 2.091 - 1.5 * p) / 2, 0, 2.152, -2.091 - 1.5 * p - h, 1.741, 0.053)
    return {
      move(t) {
        rotor.rotation.z = 3 * PI * sin(t)
        rotor.position.z = 1.5 * p * sin(t)
      },
      labels: [tag('横杆', rotor, R, 0, 1.812), tag('压头', rotor, 0.594, 0, -1.926, -1)],
      metric: '理想增力 ' + round((TAU * R) / p, 1) + ' 倍',
    }
  }
)

const differential = model(
  [111, 266],
  '螺旋',
  '差动螺旋机构',
  '两种螺距 → 微量进给',
  '两段螺纹在一次旋转中产生不同位移。让这两段位移相减，就能得到更细的进给。',
  '图 111 把内外螺纹套在一起，图 266 把它们沿同一轴排开。试着把两段螺距调得很接近，再观察橙色输出件与旁边刻线的相对位置。',
  [
    range('固定端螺距', 0.32, 0.512, 0.004, 0.4),
    range('螺距差', 0.012, 0.138, 0.002, 0.064),
    pick('布置', ['内外套合', '分段同轴']),
  ],
  (g, [p, d, k]) => {
    const q = p - d,
      h = -1.817
    bench(g, h, 8.623, 3.153)
    const axis = lateral(g),
      rot = group(axis),
      slide = group(axis)
    const Z = -1.592
    screw(rot, steel, 0, 0, Z, 0.385, 0.5, p, 2.858, { h: 0.255 })
    nut(axis, iron, 0, 0, Z, 0.385, 0.5, p, 0.843, { outer: 0.726 })
    box(g, dark, Z, -1.195, 0, 0.733, 1.25, 0.666)
    disc(rot, orange, 0, 0, -3.156, 0.746, 0.253)
    disc(rot, iron, 0.56, 0, -3.449, 0.103, 0.368)
    if (k) {
      screw(rot, steel, 0, 0, 1.424, 0.188, 0.284, q, 3.371, { phase: (TAU * (1.424 - 1.326)) / q })
      nut(slide, orange, 0, 0, 1.326, 0.188, 0.284, q, 0.764, { outer: 0.61 })
    } else {
      screw(slide, brass, 0, 0, 0.079, 0.135, 0.219, q, 4.483)
      nut(rot, steel, 0, 0, -0.581, 0.135, 0.219, q, 0.788, {
        phase: (TAU * (-0.58 - 0.079)) / q,
        outer: 0.324,
      })
      disc(slide, orange, 0, 0, 1.326, 0.579, 0.858)
    }
    box(slide, orange, 0, -0.819, 1.326, 0.984, 0.762, 0.761)
    box(g, iron, 1.326, -1.53, 0, 3.322, 0.654, 1.134)
    for (let i = -10; i <= 10; i++)
      box(g, dark, 1.326 + i * 0.138, -1.309, 0.579, 0.012, i % 5 ? 0.113 : 0.191, 0.019, 0)
    return {
      move(t) {
        const f = 1.547 * sin(t)
        rot.rotation.z = TAU * f
        rot.position.z = p * f
        slide.position.z = d * f
      },
      labels: [tag('固定螺母', axis, 0, 0.617, Z, -1), tag('微动滑块', slide, 0, -0.824, 1.326, 1, 1)],
      metric: '每圈微移 ' + round(d, 3),
    }
  },
  { aliases: { 111: '套筒微分螺杆', 266: '差动丝杠' }, presets: { 266: [0.404, 0.082, 1] } }
)

const drill = model(
  112,
  '螺旋',
  '推拉螺旋钻',
  '手部推拉 → 钻轴正反转',
  '把手柄推下再提起。螺旋槽限制手柄与钻轴的相对位移，迫使钻轴交替旋转。',
  '将螺距调小，同一次推拉就能使钻头多转几圈。顶端的轴承帽保持静止。与丝杠进给比较，输入与输出在这里交换了角色。',
  [range('螺距', 0.511, 0.991, 0.01, 0.751), range('推拉行程', 0.837, 2.117, 0.01, 1.647)],
  (g, [p, h]) => {
    bench(g, -3.134, 4.143)
    const ax = gearbox(g),
      shaft = screw(ax, steel, 0, 0, 0, 0.152, 0.268, p, 3.87)
    disc(shaft, iron, 0, 0, -2.199, 0.161, 0.579)
    const bit = new T.ConeGeometry(0.185, 0.609, 24)
    bit.rotateX(-PI / 2)
    const tip = new T.Mesh(bit, bright)
    tip.position.z = -2.781
    shaft.add(tip)
    disc(shaft, brass, 0.156, 0, -2.159, 0.04, 0.559, 12)
    const handle = nut(ax, orange, 0, 0, 0, 0.152, 0.268, p, 0.769, { outer: 0.556 })
    for (const s of [-1, 1]) {
      rodX(handle, dark, s * 0.815, 0, 0, 0.133, 0.761)
      ball(handle, orange, s * 1.238, 0, 0, 0.191)
    }
    disc(ax, dark, 0, 0, 2.066, 0.546, 0.219)
    box(g, paint, -1.627, -0.534, -0.554, 0.221, 5.188, 0.23)
    box(g, iron, -0.815, 2.066, -0.442, 1.844, 0.192, 0.45)
    return {
      move(t) {
        handle.position.z = (sin(t) * h) / 2
        shaft.rotation.z = (-TAU * handle.position.z) / p
      },
      labels: [tag('推柄', handle, 0.937, 0, 0, 1), tag('钻头', shaft, 0, -0.135, -2.563, -1, 1)],
      metric: '单程转动 ' + round(h / p) + ' 圈',
    }
  }
)
export default [boltNut, lead, press, differential, drill]
