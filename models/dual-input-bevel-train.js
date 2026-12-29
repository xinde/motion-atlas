import {
  PI,
  round,
  model,
  range,
  group,
  arm,
  bench,
  box,
  rodY,
  ring,
  pin,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { bevel, lateral, gearbox, bevelAngle } from '../lib/bevel.js'
import { below, bush } from '../lib/assemblies/coaxial-gears.js'

export default model({
  refs: [506],
  cat: '轮系',
  facets: { motion: ['旋转 → 旋转'], purpose: ['运动合成', '动力传递'], scene: ['工业传动'], also: ['齿轮'] },
  title: '双端驱动锥齿轮系',
  type: '两路转速 → 行星架合成',
  desc: '横轴上的两只锥齿轮分别驱动上下两端。里面的双联行星轮同时受到两端约束，它的自转与绕主轴的公转由两路速比共同决定。',
  detail:
    '外侧两对锥齿轮把同一根输入轴的运动分为两路。内侧两对在行星架上相遇，给定首轮和末轮的速度后，行星架的转速由两对啮合约束共同确定。从侧面看四层齿轮的相对位置。',
  english: {
    title: 'Dual-input bevel train',
    summary:
      'Two bevel gears on one shaft drive the upper and lower gears. Both ratios set the compound planet’s spin and orbit.',
    detail:
      'The two outer bevel pairs split the input into two paths. The inner pairs meet on the carrier. Once the speeds of the first and last gears are set, both meshes together determine the carrier speed. View the four layers from the side.',
    keywords: 'dual input|epicyclic gear train|differential',
  },
  controls: [
    range('外侧主动轮', 26, 30, 2, 28, ' 齿'),
    range('内侧主动轮', 20, 24, 2, 22, ' 齿'),
    range('小行星轮', 14, 18, 2, 16, ' 齿'),
  ],
  keywords: '双端输入 周转轮系 差动',
  build(g, [a, h, e]) {
    const b = 36,
      c = 26,
      d = 22,
      f = 18,
      n = 30,
      small = 0.838,
      opts = { small },
      y = -3.784
    bench(g, y, 9.893, 7.647, 0.427)
    const G = gearbox(g),
      lower = below(G),
      input = lateral(G)
    const A = bevel(input, a, b, 0.184, orange, PI / 2, opts)
    const H = bevel(input, h, n, 0.149, brass, PI / 2, opts)
    const B = bevel(lower, b, a, 0.184, iron, PI / 2, opts)
    const U = bevel(G, n, h, 0.149, steel, PI / 2, opts)
    const C = bevel(lower, c, d, 0.09, brass, PI / 2, opts)
    const F = bevel(G, f, e, 0.067, orange, PI / 2, opts)
    const frame = group(G)
    const axle = lateral(frame)
    const D = bevel(axle, d, c, 0.09, iron, PI / 2, opts)
    const E = bevel(axle, e, f, 0.067, steel, PI / 2, opts)
    // Spindles run through the bored centres. The bevel pinions never pass
    // through the vertical shaft when the planet carrier turns.
    pin(input, 0, 0, 1.748, 4.829)
    pin(G, 0, 0, y + 0.136, 2.899, 0.094)
    pin(axle, 0, 0, 0.128, 1.579, 0.089)
    ring(frame, dark, 0, 0, 0, 0.191, 0.108, 0.375)
    bush(C, brass, C.userData.d + 0.146, B.userData.d * small, 0.119, 0.219)
    bush(F, iron, F.userData.d + 0.136, U.userData.d * small, 0.124, 0.212)
    bush(H, steel, H.userData.d + 0.149, A.userData.d * small, 0.119, 0.221)
    bush(E, dark, E.userData.d + 0.147, D.userData.d * small, 0.113, 0.155)
    for (const z of [2.593, y + 0.179]) ring(G, dark, 0, 0, z, 0.318, 0.102, 0.336)
    box(g, paint, 4.321, (y - 0.303) / 2, 0, 0.555, -y - 0.298, 0.528)
    ring(input, dark, 0, 0, 4.315, 0.379, 0.123, 0.505)
    rodY(g, iron, 0, y + 0.29, 0, 0.454, 0.584)
    box(g, iron, -3.971, (y + 2.586) / 2, 0, 0.351, -y + 2.592, 0.365)
    box(g, dark, -2.012, 2.582, 0, 3.661, 0.245, 0.275)
    const marker = arm(frame, orange, 1.014, 2.833, 0.153, 0.127, {
      bush: false,
      holes: [[0, 0, 0.103]],
      flat: true,
    })
    const vB = -a / b,
      vU = -h / n
    const speed = (f * d * vU - c * e * vB) / (f * d + c * e)
    return {
      move(t) {
        A.rotation.z = H.rotation.z = t
        const u = (C.rotation.z = B.rotation.z = ((a + 1) * PI) / b + vB * t)
        const v = (F.rotation.z = U.rotation.z = ((h + 1) * PI) / n + vU * t)
        frame.rotation.z = t * speed
        D.rotation.z = bevelAngle(u + frame.rotation.z, c, d)
        E.rotation.z = bevelAngle(v - frame.rotation.z, f, e)
      },
      labels: [tag('输入轴', input, 0, 0, 4.827), tag('行星架输出', marker, 0.842, 0, 0.079, -1)],
      metric: '行星架转速 ' + round(speed, 4) + '×',
    }
  },
})
