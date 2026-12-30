import {
  model,
  range,
  bench,
  group,
  disc,
  dark,
  ring,
  steel,
  iron,
  brass,
  box,
  teal,
  orange,
  xy,
  PI,
  hypot,
  deg,
  floor,
  sin,
  smooth,
  phase,
  mix,
  tag,
} from '../lib/solid.js'
import { pillar, drum, rig } from '../lib/assemblies/exhibit.js'
import { cord, routing } from '../lib/bands.js'

export default model({
  refs: [],
  project: 51,
  modern: true,
  cat: '传动轮',
  facets: {
    motion: ['空间复合运动', '旋转 → 旋转'],
    purpose: ['变速', '张紧'],
    scene: ['骑行与代步'],
    also: ['索传动'],
  },
  title: '自行车后拨链器',
  type: '空间复合运动',
  desc: '横移导轮引导链条跨齿片，弹簧导轮架同时吸收链长差。',
  detail:
    '链条从大飞轮向小飞轮横移，导轮架随链线变化而摆动。用节圆代替轮齿，每次换挡按闭合链路长度反求导轮架角度。换挡时链条先抬出原齿片再落入下一档。',
  english: {
    title: 'Rear derailleur',
    summary: 'The guide pulley moves across a cassette while the cage swings to take up slack.',
    detail:
      'The chain lifts off one pitch circle before moving to the next. The cage angle is solved from a fixed chain length, including the two sloping spans between the chainring and the selected cog.',
  },
  keywords: '飞轮档位 导轮架角度',
  angle: 111,
  controls: [range('飞轮档位', 2, 5, 1, 4), range('导轮架初角', 11, 34, 1, 25, '°')],
  build(g, [gear, swing]) {
    bench(g, -3.148, 8.642, 3.72, -0.449)
    const x = 1.027,
      y = 1.046
    pillar(g, x, -3.148, y, -0.939, 0.669, 0.613)
    const set = group(g, x, y, 0)
    disc(set, dark, 0, 0, 0.044, 0.326, 1.291)
    const radius = i => 1.217 - 0.148 * i
    for (let i = 0; i < 5; i++) {
      const r = radius(i),
        z = -0.49 + 0.237 * i
      ring(set, i % 2 ? steel : iron, 0, 0, z, r, 0.317, 0.097)
      disc(set, brass, 0, 0.71 * r, z + 0.057, 0.068, 0.023)
    }
    const cage = group(g, 1.578, -0.862, 0)
    disc(g, steel, 1.578, -0.862, 0, 0.147, 1.743)
    box(g, iron, 1.431, -0.861, -0.947, 0.673, 0.509, 0.305)
    const a = ring(cage, teal, 0, 0, 0, 0.36, 0.167, 0.183)
    const b = drum(cage, orange, 0, -1.494, 0, 0.338, 0.176)
    const fork = box(cage, iron, 0, -0.856, 0.237, 0.219, 1.296, 0.09)
    disc(cage, steel, 0, -1.494, 0.215, 0.102, 0.079)
    ring(cage, brass, 0, 0, 0.18, 0.228, 0.164, 0.164)
    pillar(g, -2.481, -3.148, -0.216, -0.939, 0.456, 0.613)
    disc(g, iron, -2.481, -0.216, -0.417, 0.184, 0.417)
    const input = drum(g, teal, -2.481, -0.216, 0, 1.472, 0.389)
    const chain = cord(g, brass, 0.043, 256, 8, true)
    function wrap(r, q, z) {
      const [X, Y] = xy(1.578, -0.862, 1.494, q - PI / 2)
      const path = routing([
        [x, y, -r],
        [1.578, -0.862, 0.421],
        [X, Y, -0.405],
        [-2.481, -0.216, -1.534],
      ])
      let total = 0
      for (const p of path.parts) {
        p.za = p.i === 3 ? 0 : z
        p.zb = p.arc ? p.za : p.i === 2 ? 0 : z
        p.start = total
        p.len = hypot(p.length, p.za - p.zb)
        total += p.len
      }
      return { total, arcs: path.parts }
    }
    const target = wrap(1.284, -swing * deg, -0.49).total
    return rig(
      (t, u) => {
        const k = (gear - 1) * u,
          i = floor(k),
          f = k - i
        const z = -0.49 + 0.237 * k
        const r = radius(i) + 0.067 + 0.056 * sin(PI * f) - 0.148 * smooth(phase(f, 0.447, 1))
        let lo = -0.738,
          hi = 0.812
        for (let j = 0; j < 21; j++) {
          const mid = (lo + hi) / 2
          if (wrap(r, mid, z).total > target) hi = mid
          else lo = mid
        }
        const q = (lo + hi) / 2
        cage.position.z = z
        cage.rotation.z = q
        input.rotation.z = -0.72 * t
        set.rotation.z = -t
        a.rotation.z = t * 2.311
        b.rotation.z = -t * 2.67
        const { total, arcs } = wrap(r, q, z)
        chain.setPath(v => {
          const d = v * total
          const p = arcs.find(a => a.start + a.len >= d) ?? arcs.at(-1)
          const f = (d - p.start) / p.len
          return [...p.point(f), mix(p.za, p.zb, f)]
        })
      },
      tag('多片飞轮', set, 0, 0.67, 0.53),
      tag('导轮架', fork, 0, 0, 0.086, 1, 1),
      tag('张紧轮', b, 0, 0, 0.191, -1, 1)
    )
  },
})
