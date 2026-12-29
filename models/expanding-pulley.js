import {
  slotPath,
  PI,
  TAU,
  cos,
  xy,
  bench,
  post,
  pin,
  bore,
  group,
  box,
  slotted,
  ring,
  sector,
  plate,
  hole,
  path,
  model,
  range,
  round,
  tag,
  steel,
  iron,
  brass,
  dark,
  orange,
} from '../lib/solid.js'
import { gear, profile } from '../lib/gears.js'

export default model({
  refs: [224],
  cat: '带传动',
  facets: { motion: ['旋转 → 直线'], purpose: ['变速', '张紧'], scene: ['工业传动', '机床'] },
  title: '可胀带轮',
  type: '转动槽盘 → 轮径变化',
  desc: '转动调节小齿轮，六条曲槽会同时向外推轮辐。每段轮缘都沿自己的径向移动。',
  detail:
    '从正面看，轮辐的直线导向固定在轮毂上，橙色盘上的螺旋槽只转过一小段就能改变轮径。这里展示静止带轮调整工作直径的过程。',
  english: {
    title: 'Expanding pulley',
    summary:
      'Turn the adjusting pinion and six curved slots push the spokes outward together. Each rim segment slides radially.',
    detail:
      'From the front, locate the straight guides fixed to the hub. A small turn of the orange disc moves the spokes along them through the spiral slots. The model shows how to change the working diameter with the pulley at rest.',
  },
  controls: [range('径向行程', 0.307, 0.767, 0.005, 0.577), range('轮缘段数', 5, 8, 1, 6, ' 段')],

  build(g, [L, n]) {
    const R = 1.916,
      m = (2 * R) / 42,
      b = (TAU / n) * 0.603,
      h = -3.173
    bench(g, h, 7.237, 3.241)
    post(g, 0, 0, h, -1.292, 1.212)
    const s = path(profile(42, m)),
      rho = 0.767
    hole(s, 0, 0, 0.185)
    for (let i = 0; i < n; i++) {
      const center = (TAU * i) / n,
        pts = []
      for (let j = 0; j <= 78; j++) {
        const q = j / 78
        pts.push(xy(0, 0, rho + q * L, center + b * (0.5 - q)))
      }
      s.holes.push(slotPath(pts, 0.058))
    }
    const disk = group(g)
    plate(disk, orange, s, 0, 0, 0, 0.278, 0)
    ring(disk, dark, 0, 0, 0, 0.421, 0.127, 0.308, 0.011)
    const X = R + m * 7
    post(g, X, 0, h, -0.917, 0.174)
    const drive = gear(g, X, 0, 0, 14, m, iron, { d: 0.241 })
    const sectors = []
    for (let i = 0; i < n; i++) {
      const ax = group(g)
      ax.rotation.z = (i * TAU) / n
      const p = group(ax)
      slotted(ax, steel, 1.981, 0.512, 0.128, 0.147, 0.422, 1.759, 0.058, [])
      const end = group(p)
      box(end, iron, 1.473, 0, 0.747, 1.546, 0.236, 0.211)
      sector(end, dark, 0, 0, 0.633, 2.316, 2.154, (-PI * 0.914) / n, (PI * 0.914) / n, 0.657, 0.011)
      pin(p, rho, 0, -0.196, 0.882, 0.045)
      sectors.push(p)
    }
    ring(g, brass, 0, 0, 0.516, 0.42, bore, 0.177, 0.007)
    return {
      move(t) {
        const u = 0.5 - 0.5 * cos(t)
        disk.rotation.z = b * (u - 0.5)
        drive.rotation.z = PI + PI / 14 - 3 * disk.rotation.z
        sectors.forEach(p => (p.position.x = u * L))
      },
      labels: [tag('活动轮缘', sectors[2], 2.261, 0, 0.883, -1), tag('调节轮', drive, 0, 0, 0.493)],
      metric: '直径变化 ' + round(L * 2),
    }
  },
})
