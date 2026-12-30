import {
  model,
  range,
  TAU,
  bench,
  rodX,
  iron,
  glass,
  orange,
  teal,
  steel,
  smooth,
  phase,
  sin,
  cos,
  dark,
  mod,
  tag,
} from '../lib/solid.js'
import { pillar, washerY, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { cord } from '../lib/bands.js'
import { visual } from '../lib/flow.js'

export default model({
  refs: [],
  project: 117,
  modern: true,
  cat: '折展结构',
  facets: { motion: ['曲线轨迹', '柔性变形'], purpose: ['折叠与展开', '导向与支承'], scene: ['包装设备'] },
  title: '包装膜制袋成形肩',
  type: '曲线轨迹',
  desc: '平膜沿空间曲面折成有搭边的筒状薄膜。',
  detail:
    '平膜宽度等于筒周加上搭接余量。肩部曲面使膜的横截面逐渐卷圆，两侧边在正面错层相遇。橙色边线和移动的印刷条带指示接缝与走膜方向。',
  english: {
    title: 'Film forming collar',
    summary: 'A forming shoulder wraps a flat web into a tube with a lap seam.',
    detail:
      'The web spans one circumference plus an overlap. Its two edges curl around the shoulder and pass at different radii. Edge lines and moving print bands show the seam and feed direction.',
  },
  keywords: '膜宽 筒径 肩角',
  angle: 85,
  controls: [
    range('筒半径', 0.66, 0.98, 0.02, 0.82),
    range('膜宽余量', 0.12, 0.47, 0.01, 0.28),
    range('肩部坡角', 21, 46, 1, 32, '°'),
  ],
  build(g, [radius, lap, angle]) {
    const width = TAU * radius + lap
    bench(g, -2.576, width + 1.541, 4.318)
    for (const s of [-1, 1]) pillar(g, s * (width / 2 + 0.324), -2.576, 2.141, -1.124, 0.317, 0.401)
    const roll = rodX(g, iron, 0, 2.063, -1.124, 0.295, width + 0.288)
    const film = gridSurface(g, glass, 62, 84)
    const edges = [-1, 1].map(() => cord(g, orange, 0.022, 81, 6))
    const print = Array.from({ length: 8 }, () => visual(gridSurface(g, teal, 1, 66)))
    const shoulder = gridSurface(g, steel, 37, 66)
    function wrap(u, v, margin = 0) {
      const f = smooth(phase(u, 0.044, 0.763 - 0.009 * angle))
      const dx = (v - 0.5) * width
      const r = radius + margin + 0.072 * v
      const q = (dx / radius) * f
      const x = f > 0.0001 ? (r * sin(q)) / f : dx
      const z = -0.784 * (1 - f) - r * f + (f > 0.0001 ? (r * (1 - cos(q))) / f : 0)
      return [x, 2.044 - 4.24 * u, z]
    }
    film.reshape((u, v) => wrap(u, v))
    edges.forEach((o, i) => o.setPath(u => wrap(u, i)))
    shoulder.reshape((u, v) => wrap(0.079 + 0.587 * u, 0.018 + 0.964 * v, -0.065))
    const base = washerY(g, dark, 0, -2.349, 0, radius + 0.148, radius - 0.207, 0.389)
    return rig(
      t => {
        roll.rotation.z = t
        print.forEach((o, i) =>
          o.reshape((u, v) => wrap(0.988 * mod((i + 0.417 + t / TAU) / 8, 1) + 0.009 * u, v, 0.009))
        )
      },
      tag('成形肩', shoulder, -1.122, 0.659, 0.095, -1),
      tag('搭接边', edges[1], 0.094, -0.931, radius + 0.074),
      tag('成形筒', base, 0, 0.121, 0.819)
    )
  },
})
