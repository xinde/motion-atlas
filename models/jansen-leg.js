import {
  model,
  range,
  xy,
  crossing,
  dist,
  arm,
  rotate,
  angle,
  group,
  path,
  between,
  hole,
  plate,
  orange,
  steel,
  brass,
  teal,
  bright,
  iron,
  pin,
  disc,
  TAU,
  min,
  face,
  place,
  max,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { visual } from '../lib/flow.js'
import { cord } from '../lib/bands.js'
import { cyan } from '../lib/assemblies/optics.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 21,
  cat: '连杆',
  facets: {
    motion: ['曲线轨迹', '旋转 → 摆动'],
    purpose: ['推进与操舵', '轨迹绘制'],
    scene: ['机器人', '风能与水能'],
  },
  title: '扬森步行连杆腿',
  type: '曲线轨迹',
  desc: '输入端只转一圈，连杆就让足尖走完一次近似平直的支撑段和一段抬脚回程。',
  detail:
    '以扬森步行腿的杆长比例为起点，两块三角件各自保持刚性。每个活动铰点由相邻定长杆的圆交点定位，足尖轨迹由闭链直接产生。图中省略机身，杆长按同一比例缩小显示。',
  tryIt: [
    '切到正面，比较轨迹下缘和上缘。改变足端短边，看看哪组参数能使支撑段更平直。',
    'Use Front view to compare stance and swing. Vary the short foot link and look for a flatter stance.',
  ],
  reading: [
    {
      label: 'Theo Jansen · Currens Ventosa',
      url: 'https://www.strandbeest.com/strandbeest/1993-currens-ventosa',
    },
    {
      label: 'Cleveland State University · The Jansen Linkage',
      url: 'https://www.csuohio.edu/sites/default/files/47A-2016.pdf',
    },
  ],
  english: {
    title: 'Jansen walking linkage',
    summary: 'One crank traces a near-horizontal stance and a lifted return path at the foot.',
    detail:
      'The starting proportions follow the Jansen linkage. Two triangular links stay rigid. Intersections of circles locate the joints, so the foot path is an output of the mechanism. Link dimensions share one display scale.',
    keywords: 'Theo Jansen|Strandbeest|walking leg',
  },
  keywords: '风力仿生兽 詹森连杆 沙滩兽',
  angle: 180,
  viewDirection: [3, 2, 13],
  controls: [range('曲柄长度', 12, 15.4, 0.2, 15), range('足端短边', 45, 53, 0.5, 49)],
  build(g, [crank, foot]) {
    panel(g, 7.416, 6.947, 3.062)
    const scale = 0.0461,
      O = [2.127, 1.441],
      B = [O[0] - 38 * scale, O[1] - 7.8 * scale]
    function pose(a) {
      const C = xy(...O, crank * scale, a)
      const D = crossing(B, C, 41.5 * scale, 50 * scale, 1)
      const E = crossing(B, C, 39.3 * scale, 61.9 * scale, -1)
      const F = crossing(B, D, 40.1 * scale, 55.8 * scale, 1)
      const G = crossing(F, E, 39.4 * scale, 36.7 * scale, -1)
      const H = crossing(G, E, 65.7 * scale, foot * scale, -1)
      return { O, B, C, D, E, F, G, H }
    }
    const initial = pose(0)
    const links = []
    function bar(a, b, z, m) {
      const L = dist(initial[a], initial[b])
      const o = arm(g, m, L, z, 0.128, 0.122, {
        flat: true,
        bush: false,
        holes: [
          [0, 0, 0.072],
          [L, 0, 0.072],
        ],
      })
      links.push([o, a, b])
      return o
    }
    function triangle(a, b, c, z, m) {
      const L = dist(initial[a], initial[b]),
        q = rotate(
          [initial[c][0] - initial[a][0], initial[c][1] - initial[a][1]],
          -angle(initial[a], initial[b])
        )
      const corners = [[0, 0], [L, 0], q],
        g3 = group(g, 0, 0, z)
      const center = [(L + q[0]) / 3, q[1] / 3]
      const trim = path(corners.map(p => between(center, p, 1.249)))
      trim.holes.push(
        path(
          corners.map(p => between(center, p, 0.646)),
          true
        )
      )
      for (const p of corners) hole(trim, ...p, 0.077)
      plate(g3, m, trim, 0, 0, 0, 0.131, 0.004)
      links.push([g3, a, b])
      return g3
    }
    const driver = bar('O', 'C', 0.117, orange)
    bar('C', 'E', 0.313, steel)
    bar('C', 'D', 0.493, brass)
    triangle('B', 'D', 'F', 0.684, teal)
    bar('B', 'E', 0.886, bright)
    bar('F', 'G', 1.081, iron)
    triangle('E', 'G', 'H', 1.288, orange)
    const pins = {}
    for (const [p, lo, hi] of [
      ['O', 0.014, 0.194],
      ['B', 0.012, 0.956],
      ['C', 0.032, 0.565],
      ['D', 0.409, 0.771],
      ['E', 0.233, 1.369],
      ['F', 0.585, 1.154],
      ['G', 0.991, 1.369],
      ['H', 1.203, 1.436],
    ]) {
      pins[p] = pin(g, 0, 0, lo, hi, 0.06, p === 'O' ? 0 : 1)
    }
    disc(g, steel, ...O, 0.21, 0.086, 0.021)
    const track = visual(cord(g, cyan, 0.021, 170, 6, true)).setPath(v => [...pose(v * TAU).H, 1.518])
    let lift = 0
    const floorY = min(...Array.from({ length: 220 }, (_, i) => pose((i * TAU) / 220).H[1]))
    return measured(
      t => {
        const q = pose(t)
        for (const [o, a, b] of links) face(o, q[a], q[b])
        for (const p of Object.keys(pins)) place(pins[p], q[p])
        lift = max(0, (q.H[1] - floorY) / scale)
      },
      '足尖离地量',
      () => lift,
      '',
      tag('输入曲柄', driver, 0.437, 0, 0.197),
      tag('足尖', pins.H, 0, 0, 1.512, 1, 1),
      tag('步行轨迹', track, -0.772, -2.764, 1.524, -1, 1)
    )
  },
})
