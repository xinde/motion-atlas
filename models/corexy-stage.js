import {
  PI,
  TAU,
  cos,
  sin,
  model,
  range,
  pick,
  group,
  bench,
  tag,
  round,
  box,
  bolt,
  disc,
  rodX,
  rodY,
  ring,
  sector,
  orange,
  teal,
  bright,
  black,
  brass,
  dark,
  steel,
  iron,
  paint,
} from '../lib/solid.js'

const a = 2.65,
  b = 2.112,
  r = 0.193,
  q = a + 2 * r,
  h = 0.317
export function carriagePose(t, mode, span) {
  const x = mode === 1 ? 0 : span * cos(t)
  const y = mode === 0 ? 0 : 0.61 * span * sin(mode === 3 ? 2 * t : t)
  return { x, y, A: x + y, B: x - y }
}

// The mirror image on the second level swaps which Y span gets longer.
// All six straight sections are bounded by tangencies. Their lengths sum
// to a constant even when both the bridge and the nozzle move.
export function beltSpans(x, y, s) {
  return [
    [-a, x - h, y, y],
    [-a - r, -a - r, -s * b, y - s * r],
    [-a, q, -s * (b + r), -s * (b + r)],
    [q + r, q + r, -b, b],
    [a + r, a + r, y + s * r, s * b],
    [x + h, a, y, y],
  ]
}
function beltLevel(g, bridge, s, z, m) {
  const centers = [
    [bridge, -a, -s * r],
    [g, -a, -s * b],
    [g, q, -s * b],
    [g, q, s * b],
    [bridge, a, s * r],
  ]
  const arcs = [
    [1, 2],
    [2, 3],
    [3, 4],
    [0, 2],
    [-1, 0],
  ]
  const wheels = centers.map(([parent, x, y], i) => {
    if (parent === bridge) disc(parent, bright, x, y, (z + 0.02) / 2, 0.067, z + 0.249, 24)
    else if (i === 1) {
      box(parent, dark, x, y, -0.182, 0.563, 0.548, 0.694)
      box(parent, iron, x, y, 0.164, 0.487, 0.49, 0.057)
      disc(parent, steel, x, y, (z + 0.263) / 2, 0.067, z - 0.013, 24)
    }
    const blade = group(parent, x, y, z)
    ring(blade, dark, 0, 0, 0, 0.154, 0.076, 0.18, 0.004)
    for (const side of [-1, 1]) ring(blade, bright, 0, 0, side * 0.103, 0.19, 0.076, 0.022, 0.003)
    disc(blade, i === 1 ? m : brass, 0.111, 0, 0.122, 0.034, 0.016, 16)
    const [from, to] = arcs[i]
    const belt = sector(parent, m, x, y, z, r + 0.027, r - 0.027, (from * PI) / 2, (to * PI) / 2, 0.135, 0)
    if (s < 0) belt.rotation.x = PI
    return blade
  })
  const spans = beltSpans(0, 0, s).map((_, i) =>
    box(
      g,
      m,
      0,
      0,
      z,
      i === 1 || i === 3 || i === 4 ? 0.054 : 1,
      i === 1 || i === 3 || i === 4 ? 1 : 0.054,
      0.135,
      0
    )
  )
  function move(x, y, distance) {
    for (let i = 0; i < wheels.length; i++)
      wheels[i].rotation.z = (s * (i === 0 ? -x : i === 4 ? x : -distance)) / r
    beltSpans(x, y, s).forEach(([x0, x1, y0, y1], i) => {
      const seg = spans[i]
      seg.position.set((x0 + x1) / 2, (y0 + y1) / 2, z)
      if (x0 !== x1) seg.scale.x = x1 - x0
      else seg.scale.y = Math.abs(y1 - y0)
    })
  }
  return { move, drive: wheels[1] }
}

export default model({
  refs: [],
  legacy: 20,
  modern: true,
  cat: '带传动',
  facets: { motion: ['旋转 → 直线', '曲线轨迹'], purpose: ['运动合成', '进给'], scene: ['增材制造', '自动化'] },
  title: 'CoreXY 打印平台',
  type: '双电机回转 → 平面定位',
  desc: '橙带和青带绕过两层导轮，两台电机都固定在左侧。切换喷头轨迹，看横梁与滑车如何配合。',
  detail:
    '以两条带的收放量为输入，喷头横移量等于两者之和的一半，纵移量等于两者之差的一半。每根带的一段变长时，另一段会等量缩短。两条回路分层，从侧面能看到它们在交叉处互不接触。喷头和电机只示意外形。',
  english: {
    title: 'CoreXY print stage',
    summary:
      'Orange and teal belts run at different depths. Both motors stay on the left while the bridge and carriage move.',
    detail:
      'Horizontal travel is half the sum of the two belt inputs. Vertical travel is half their difference. Each lengthening span is balanced by one that shortens. Turn to the side to see the two belt levels clear one another. The print head and motors are simplified.',
    keywords: '3D printing|Cartesian gantry|two-axis|print head',
  },
  keywords: '3D打印机 增材制造 双轴 龙门 喷头 皮带 平面绘图机 现代生活',
  angle: 57,
  controls: [
    pick('喷头轨迹', ['横向直线', '纵向直线', '椭圆', '八字曲线'], 3),
    range('路径尺度', 0.72, 1.94, 0.02, 1.56),
  ],
  build(g, [mode, span]) {
    bench(g, -2.756, 7.88, 2.88)
    for (const sign of [-1, 1]) {
      box(g, paint, sign * 3.524, -0.11, -0.516, 0.302, 5.287, 0.556)
      box(g, dark, 0, sign * 2.363, -0.578, 7.135, 0.325, 0.395)
      rodY(g, bright, sign * 3.169, 0.007, -0.526, 0.079, 4.75)
      for (const side of [-1, 1]) {
        box(g, iron, side * 3.126, sign * 2.27, -0.454, 0.685, 0.488, 0.252)
        bolt(g, side * 3.531, sign * 2.32, -0.23, 0.083)
      }
      disc(g, bright, q, sign * b, 0.162, 0.067, 1.245, 24)
    }
    const bridge = group(g)
    for (const sign of [-1, 1]) {
      const sleeve = ring(bridge, dark, sign * 3.169, 0, -0.526, 0.193, 0.091, 0.564, 0.009)
      sleeve.rotation.x = PI / 2
      box(bridge, iron, sign * 2.889, 0, -0.147, 0.872, 0.711, 0.379)
      rodX(bridge, bright, 0, sign * 0.187, -0.154, 0.061, 5.291)
    }
    const head = group(bridge)
    for (const side of [-1, 1]) {
      ring(head, dark, 0, side * 0.187, -0.154, 0.146, 0.073, 0.655, 0.008).rotation.y = PI / 2
      box(head, steel, side * 0.168, 0, 0.044, 0.211, 0.541, 0.174)
    }
    box(head, orange, 0, 0, 0.482, h * 2, 0.733, 0.804)
    box(head, paint, 0, 0, 0.907, 0.546, 0.589, 0.084)
    disc(head, black, 0, 0, 0.961, 0.235, 0.051)
    for (let i = 0; i < 6; i++) {
      const a = (TAU * i) / 6
      box(head, iron, 0.122 * cos(a), 0.122 * sin(a), 0.998, 0.168, 0.079, 0.023, 0.009).rotation.z = a + 0.295
    }
    disc(head, orange, 0, 0, 1.02, 0.082, 0.041, 24)
    rodY(head, brass, 0, -0.462, 0.595, 0.105, 0.196)
    rodY(head, bright, 0, -0.616, 0.595, 0.045, 0.116)
    const A = beltLevel(g, bridge, 1, 0.341, orange),
      B = beltLevel(g, bridge, -1, 0.687, teal)
    return {
      move(t) {
        const p = carriagePose(t, mode, span)
        bridge.position.y = p.y
        head.position.x = p.x
        A.move(p.x, p.y, p.A)
        B.move(p.x, p.y, p.B)
      },
      labels: [
        tag('电机 A', A.drive, 0, 0, 0.16, -1, 1),
        tag('电机 B', B.drive, 0, 0, 0.16, -1),
        tag('打印滑车', head, 0, 0.132, 0.969),
      ],
      metric:
        '最大横移 ' + round(mode === 1 ? 0 : 2 * span) + ' · 最大纵移 ' + round(mode === 0 ? 0 : 1.22 * span),
    }
  },
})
