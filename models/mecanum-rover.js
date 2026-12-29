import {
  T,
  TAU,
  PI,
  cos,
  sin,
  sqrt,
  atan2,
  model,
  range,
  pick,
  bench,
  box,
  group,
  ball,
  rodX,
  ring,
  disc,
  strut,
  bolt,
  mesh,
  tag,
  V,
  steel,
  bright,
  dark,
  black,
  orange,
  brass,
  paint,
  iron,
} from '../lib/solid.js'

const radius = 0.718,
  offset = 0.594,
  count = 8
const halfLength = Math.SQRT2 * offset * Math.tan(PI / count)
export function wheelTravel(x, z, hand) {
  return { hub: (z + hand * x) / radius, spin: (-hand * Math.SQRT2 * x) / (radius - offset) }
}
// A roller is a barrel, not a cylinder. Intersect the ground normal with
// the skew axle. Revolving that contour keeps the outer envelope circular.
export function barrelRadius(u) {
  const a = atan2(u, Math.SQRT2 * offset)
  return (radius - offset / cos(a)) * sqrt(1 - 0.5 * sin(a) ** 2)
}
function barrel(g, hand, contrast) {
  const roller = group(g, 0, -offset, 0)
  const length = halfLength + 0.05
  const axis = V(1, 0, hand).normalize()
  roller.quaternion.setFromUnitVectors(V(0, 1, 0), axis)
  const tire = group(roller)
  const profile = [new T.Vector2(0.034, -halfLength)]
  for (let j = 0; j <= 14; j++) {
    const u = halfLength * (j / 7 - 1)
    profile.push(new T.Vector2(barrelRadius(u), u))
  }
  profile.push(new T.Vector2(0.034, halfLength), profile[0])
  // A narrow longitudinal band makes the roller spin visible.
  mesh(tire, new T.LatheGeometry(profile, 19, TAU / 20, (TAU * 19) / 20), black)
  mesh(tire, new T.LatheGeometry(profile, 1, 0, TAU / 20), contrast)
  strut(
    g,
    steel,
    axis
      .clone()
      .multiplyScalar(-length)
      .add(V(0, -offset, 0))
      .toArray(),
    axis
      .clone()
      .multiplyScalar(length)
      .add(V(0, -offset, 0))
      .toArray(),
    0.028,
    12
  )
  for (const side of [-1, 1]) {
    const v = (side * length) / Math.SQRT2
    const foot = [v, -offset, hand * v]
    strut(g, contrast, [v, -0.14, hand * v], foot, 0.035, 12)
    ball(g, bright, ...foot, 0.04)
  }
  return tire
}
function wheel(body, x, z, hand) {
  const hub = group(body, x, 0, z),
    sign = Math.sign(x)
  const tires = []
  for (let i = 0; i < count; i++) {
    const f = group(hub)
    f.rotation.x = (TAU * i) / count
    tires.push(barrel(f, hand, i % 2 ? iron : orange))
  }
  rodX(hub, dark, 0, 0, 0, 0.288, 0.595)
  for (const side of [-1, 1])
    ring(hub, iron, side * 0.277, 0, 0, 0.374, 0.163, 0.061, 0.008).rotation.y = PI / 2
  rodX(hub, orange, sign * 0.33, 0, 0, 0.178, 0.083)
  rodX(hub, bright, sign * 0.389, 0, 0, 0.104, 0.052)
  rodX(hub, brass, sign * 0.334, -0.231, 0, 0.047, 0.048)
  rodX(hub, steel, -sign * 0.401, 0, 0, 0.091, 0.302)
  return { hub, tires, hand }
}
export default model({
  refs: [],
  legacy: 22,
  modern: true,
  cat: '传动轮',
  facets: {
    motion: ['旋转 → 直线', '空间复合运动'],
    purpose: ['运动合成', '推进与操舵'],
    scene: ['机器人', '输送设备', '自动化'],
  },
  title: '麦克纳姆轮底盘',
  type: '四轮配速 → 全向平移',
  desc: '把模式切到横移，车身朝向不变，左右轮却不再同向。观察轮缘小滚子上的彩色标记。',
  detail:
    '小滚子的轴线与轮轴成 45°。同一对角线上的车轮同手性，另两只相反。纵向位移和横向位移相加或相减，得到各轮应滚过的距离。斜行时一对轮毂可以停转。模型按滚子中点近似其自转，省略触地切换和打滑。',
  english: {
    title: 'Mecanum rover',
    summary:
      'Select sideways travel. The chassis keeps its heading as pairs of wheels reverse. Watch the colored roller stripes.',
    detail:
      'Each roller axle sits at 45° to the wheel axle. Diagonally opposite wheels have the same handedness. Adding or subtracting lateral travel from forward travel gives the wheel distances. A diagonal pair can stop during a diagonal move. Roller spin uses the midpoint radius and omits contact transfer and slip.',
    keywords: 'mecanum wheels|mobile robot|omnidirectional|warehouse robot|AGV',
  },
  keywords: '麦轮 麦克纳姆轮 全向轮 小车 物流 仓储 搬运机器人 横移 现代生活',
  angle: 27,
  controls: [
    pick('底盘路线', ['直行', '横移', '斜行', '绕圈平移'], 1),
    range('行驶半幅', 0.44, 1.19, 0.01, 0.99),
  ],
  build(g, [mode, span]) {
    bench(g, -0.009, 7.32, 7.054)
    for (let i = -3; i <= 3; i++) {
      box(g, iron, 0, -0.007, i * 0.95, 6.707, 0.004, 0.014, 0)
      box(g, iron, i * 0.95, -0.007, 0, 0.014, 0.004, 6.171, 0)
    }
    const body = group(g, 0, radius, 0)
    box(body, paint, 0, 0, 0, 1.835, 0.543, 3.533, 0.11)
    box(body, orange, 0, 0.318, 0, 1.928, 0.21, 3.619, 0.079)
    box(body, steel, 0, 0.442, 0, 1.712, 0.073, 2.132, 0.022)
    for (const x of [-0.703, 0.703]) for (const z of [-0.94, 0.94]) bolt(body, x, 0.477, z, 0.067, true)
    for (let i = -2; i <= 2; i++) box(body, iron, 0, 0.485, i * 0.198, 0.85, 0.016, 0.084, 0.006)
    for (const side of [-1, 1]) {
      box(body, dark, 0.6 * side, 0, 1.767, 0.381, 0.171, 0.067)
      disc(body, bright, 0.6 * side, 0, 1.817, 0.067, 0.062)
    }
    const wheels = []
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        const k = x * 1.493,
          v = z * 1.132
        ring(body, iron, x * 1.001, 0, v, 0.175, 0.102, 0.15, 0.009).rotation.y = PI / 2
        wheels.push(wheel(body, k, v, -x * z))
      }
    return {
      move(t) {
        const x = mode === 0 ? 0 : span * sin(t)
        const z = mode === 1 ? 0 : span * (mode === 3 ? cos(t) : sin(t))
        body.position.set(x, radius, z)
        for (const { hub, tires, hand } of wheels) {
          const { hub: theta, spin } = wheelTravel(x, z, hand)
          hub.rotation.x = theta
          for (const tire of tires) tire.rotation.y = spin
        }
      },
      labels: [
        tag('全向底盘', body, 0.164, 0.52, 0.248, -1),
        tag('驱动轮毂', wheels[3].hub, 0.388, 0, 0),
        tag('斜置滚子', wheels[1].tires[2], 0, 0, 0.122, -1, 1),
      ],
      metric: '滚子倾角 45° · 每轮 ' + count + ' 个',
    }
  },
})
