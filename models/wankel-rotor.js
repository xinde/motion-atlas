import {
  model,
  range,
  bench,
  TAU,
  cos,
  sin,
  path,
  plate,
  iron,
  box,
  paint,
  group,
  min,
  sqrt,
  xy,
  teal,
  disc,
  bright,
  orange,
  brass,
  steel,
  dark,
  ball,
  place,
  mod,
  deg,
  tag,
} from '../lib/solid.js'
import { profile, gear } from '../lib/gears.js'
import { visual } from '../lib/flow.js'
import { laser } from '../lib/assemblies/optics.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 13,
  cat: '容积机械',
  facets: {
    motion: ['旋转 → 旋转', '空间复合运动'],
    purpose: ['压缩', '动力转换'],
    scene: ['发动机', '汽车'],
    also: ['齿轮'],
  },
  title: '汪克尔三角转子',
  type: '旋转 → 旋转',
  desc: '偏心轴带着三角转子绕行，转子又慢慢自转，三个腔室轮流变大、变小。',
  detail:
    '壳体内壁由顶点的外旋轮线轨迹生成。固定外齿轮与转子内齿圈约束转角，偏心轴转 3 圈，转子才转 1 圈。转子侧面取运动包络并留出观察间隙，仅展示几何容积变化。',
  tryIt: [
    '跟住橙色顶点，把输入转一整圈。哪一个顶点接替了它刚才的位置？',
    'Follow the orange tip through one input turn. Which tip takes its original place?',
  ],
  reading: [
    { label: 'EP 2742211 · Rotary piston machine', url: 'https://patents.google.com/patent/EP2742211B1/en' },
  ],
  english: {
    title: 'Wankel rotor',
    summary: 'An eccentric shaft carries a triangular rotor through three changing chambers.',
    detail:
      'An epitrochoid traced by an apex defines the housing. A fixed pinion and the rotor’s internal teeth give 1 rotor turn per 3 shaft turns. The curved flanks use a sampled envelope with clearance. Only chamber geometry is modeled.',
    keywords: 'Wankel engine|epitrochoid|rotary engine',
  },
  keywords: '转子发动机 转子机 马自达 外旋轮线 旋轮线',
  angle: 91,
  viewDirection: [2, 3, 13],
  controls: [range('偏心距', 0.21, 0.33, 0.01, 0.29), range('顶点回转半径', 2.01, 2.38, 0.01, 2.22)],
  build(g, [ecc, R]) {
    const count = 240,
      modulus = ecc / 5
    bench(g, -2.951, 7.063, 3.948)
    const outline = Array.from({ length: count }, (_, i) => {
      const a = (i * TAU) / count
      return [R * cos(a) + ecc * cos(3 * a), R * sin(a) + ecc * sin(3 * a)]
    })
    const rim = path(outline.map(([x, y]) => [x * 1.138, y * 1.134]))
    rim.holes.push(path(outline, true))
    plate(g, iron, rim, 0, 0, 0, 0.797, 0.002)
    const low = (ecc - R) * 1.085
    box(g, paint, 0, (low - 2.931) / 2, 0, 1.083, low + 2.931, 0.793)
    const rotor = group(g)
    // In the rotor frame each housing sample traces a circle as the eccentric
    // moves. Intersect their inner envelopes with radial rays to obtain the flank.
    const profilePoints = Array.from({ length: count }, (_, i) => {
      const a = (i * TAU) / count
      let limit = R
      for (let k = -88; k <= 88; k++) {
        const u = k * 0.0044
        const d = (2 * ecc * sin(1.5 * (a + u))) ** 2 - (R * sin(u)) ** 2
        if (d >= 0) limit = min(limit, R * cos(u) - sqrt(d))
      }
      return xy(0, 0, limit - 0.035, a)
    })
    const shape = path(profilePoints)
    shape.holes.push(
      path(profile(30, modulus, { inside: true, width: 0.206, offset: 0.5, root: 1.26, add: 0.58 }), true)
    )
    plate(rotor, teal, shape, 0, 0, 0, 0.628, 0)
    for (let i = 0; i < 3; i++) {
      const p = xy(0, 0, R - 0.347, (TAU * i) / 3)
      disc(rotor, i ? bright : orange, ...p, 0.337, 0.126, 0.043)
    }
    const pinion = gear(g, 0, 0, 0, 20, modulus, brass, {
      h: 0.128,
      d: 0.683,
      detail: false,
      width: 0.198,
      root: 1.286,
      add: 0.643,
      window: 0,
    })
    const crank = disc(g, steel, 0, 0, -0.49, 0.459, 0.143)
    disc(crank, iron, 0, 0, 0.466, 0.1, 0.993)
    disc(crank, orange, ecc, 0, 0.051, 0.092, 0.107)
    disc(g, dark, 0, 0, -0.629, 1.345, 0.083)
    box(g, paint, 0, -2.061, -0.631, 0.534, 1.756, 0.079)
    const axis = visual(ball(g, laser, 0, 0, 0.393, 0.068))
    return measured(
      t => {
        const p = xy(0, 0, ecc, t)
        place(rotor, p, t / 3)
        place(axis, p)
        crank.rotation.z = t
      },
      '转子相位',
      () => mod(rotor.rotation.z) / deg,
      '°',
      tag('三角转子', rotor, R - 0.281, 0, 0.373),
      tag('固定小齿轮', pinion, 0.143, 0, 0.367, -1),
      tag('偏心轴心', axis, 0, 0, 0.071, 1, 1)
    )
  },
})
