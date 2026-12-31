import {
  model,
  range,
  bench,
  box,
  paint,
  group,
  teal,
  steel,
  disc,
  iron,
  dark,
  xy,
  TAU,
  brass,
  orange,
  arm,
  min,
  PI,
  cos,
  max,
  sin,
  dist,
  face,
  tag,
} from '../lib/solid.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 17,
  cat: '输送',
  facets: {
    motion: ['旋转 → 直线', '直线 → 直线'],
    purpose: ['升降', '导向与支承'],
    scene: ['起重搬运', '自动化'],
  },
  title: '双链咬合刚性推杆',
  type: '旋转 → 直线',
  desc: '两条可以单独弯曲的链，在中间转弯并交错咬合，组成一根能向上推的柱子。',
  detail:
    '左右销轴沿镜像导路前进。每次都由相邻销之间的固定弦长求下一节位置，直线段上错开的凸齿互相嵌入。为看清咬合，省略驱动链轮和细部锁钩。',
  tryIt: [
    '放大两条链第一次碰面的地方，低速前后拖动。注意凸齿在弯道中分开、进入直道后交错。',
    'Zoom in where the chains meet. Scrub slowly to see the teeth separate in the bend and interleave on the straight run.',
  ],
  reading: [
    {
      label: 'U.S. Tsubaki · Zip Chain Actuator',
      url: 'https://www.ustsubaki.com/products/zip-chain-actuator/',
    },
  ],
  english: {
    title: 'Interlocking chain lift',
    summary: 'Two flexible chains meet at a bend and interlock into a column that can push.',
    detail:
      'Pin centers follow mirror-image paths. A fixed chord length locates every successive link. The lugs interleave in the straight section. Sprockets and the small locking hooks are omitted for clarity.',
    keywords: 'zip chain|interlocking chains',
  },
  keywords: '刚性链 拉链式升降 推链',
  angle: 137,
  controls: [range('链节节距', 0.34, 0.39, 0.005, 0.37), range('顶升行程', 1.67, 2.61, 0.02, 2.29)],
  build(g, [pitch, stroke]) {
    const R = 0.676,
      y = -0.825,
      a = 0.217,
      N = 14
    bench(g, -2.276, 10.231, 3.293)
    box(g, paint, 0, -2.096, -0.086, 9.581, 0.323, 1.411)
    const decks = group(g)
    box(decks, teal, 0, 0.239, 0, 2.376, 0.214, 1.421)
    const sets = [-1, 1].map(s => {
      const x = s * (a + R)
      box(g, steel, s * 2.785, y - R - 0.375, 0, 3.963, 0.113, 0.599)
      const outer = group(g, x, y, 0)
      disc(outer, iron, 0, 0, 0, R - 0.136, 0.391)
      for (let k = 0; k < 5; k++) disc(outer, dark, ...xy(0, 0, 0.349, (k * TAU) / 5), 0.206, 0.079, 0.033)
      box(g, dark, x, -1.372, -0.523, 0.446, 1.162, 0.319)
      disc(g, brass, x, y, -0.277, 0.121, 0.117)
      const links = []
      for (let i = 0; i < N; i++) {
        const o = group(g),
          m = s > 0 ? teal : orange
        for (const sign of [-1, 1])
          arm(o, m, pitch, sign * (0.192 + 0.072 * (i % 2)), 0.086, 0.048, {
            bush: false,
            flat: true,
            holes: [
              [0, 0, 0.052],
              [pitch, 0, 0.052],
            ],
          })
        box(o, iron, pitch / 2, 0, 0, pitch - 0.099, 0.127, 0.319, 0.014)
        box(o, m, pitch * (s > 0 ? 0.756 : 0.244), s * 0.159, 0, 0.287 * pitch, 0.233, 0.299, 0.009)
        disc(o, brass, 0, 0, 0, 0.037, 0.579, 18)
        links.push(o)
      }
      box(decks, dark, s * a, 0.064, 0, 0.166, 0.173, 0.311)
      disc(decks, brass, s * a, 0, 0, 0.038, 0.527)
      function track(d) {
        if (d >= 0) return [s * a, y + d]
        const q = min(PI / 2, -d / R)
        return [s * (a + R * (1 - cos(q)) + max(0, -d - (PI * R) / 2)), y - R * sin(q)]
      }
      return { links, track, outer, s }
    })
    return measured(
      (t, u) => {
        const rise = 0.861 + stroke * u
        decks.position.y = y + rise
        for (const { track, links, outer, s } of sets) {
          outer.rotation.z = (-s * rise) / R
          let d = rise
          for (const o of links) {
            const p = track(d)
            let lo = d - pitch * 1.031,
              hi = d - pitch
            for (let j = 0; j < 17; j++) {
              const mid = (hi + lo) / 2
              if (dist(p, track(mid)) > pitch) lo = mid
              else hi = mid
            }
            d = (lo + hi) / 2
            face(o, track(d), p)
          }
        }
      },
      '合链高度',
      () => decks.position.y - y,
      '',
      tag('承载台', decks, 0.655, 0.211, 0.594),
      tag('左链齿', sets[0].links[1], 0.103, -0.146, 0.131, -1),
      tag('咬合入口', g, 0, y, 0.326, 1, 1)
    )
  },
})
