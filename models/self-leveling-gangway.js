import {
  PI,
  deg,
  sin,
  xy,
  group,
  model,
  range,
  place,
  bench,
  pin,
  box,
  disc,
  rodY,
  arm,
  strut,
  orange,
  dark,
  brass,
  iron,
  paint,
  steel,
  tag,
} from '../lib/solid.js'

export default model({
  refs: [387],
  cat: '连杆',
  facets: { motion: ['摆动 → 摆动'], purpose: ['导向与支承', '平衡与补偿'], scene: ['船舶', '建筑与家具'] },
  title: '自调平码头梯',
  type: '坡度变化 → 踏板保持水平',
  desc: '一侧码头固定，另一侧随潮位升降。每一级踏板的一端铰接在斜梁上，另一端由扶手连杆托住。',
  detail:
    '主梁和扶手组成平行四边形。斜梁摆动时，上下两个连接点的高度差保持不变，因此每级踏板始终水平。注意观察船侧支点在水平方向的移动。',
  english: {
    title: 'Self-leveling gangway',
    summary:
      'One end of the gangway follows the tide. Each step pivots on the sloping beam and a link to the handrail.',
    detail:
      'The main beam and handrail form a parallelogram. As the beam tilts, the height difference between the upper and lower attachment points stays constant, keeping the steps level. Watch the pivot at the ship move horizontally.',
  },
  controls: [range('级数', 4, 8, 1, 6, ' 级'), range('最大倾角', 14, 38, 1, 29, '°')],

  build(g, [n, a]) {
    const X = 2.824,
      y = 1.138,
      L = 5.743,
      h = -3.331
    bench(g, h, 8.67, 3.299)
    box(g, paint, X + 0.708, (h + y) / 2, 0, 1.047, y - h, 2.226)
    const beams = [],
      w = (L / n) * 0.643
    for (const s of [-1, 1]) {
      const z = s * 0.946
      strut(g, iron, [X, y, z + s * 0.192], [X - w, y + 1.314, z + s * 0.192], 0.069)
      for (const j of [0, 1]) {
        const ref = group(g, X - j * w, y + 1.314 * j, z)
        arm(ref, j ? steel : dark, L, 0, 0.151, 0.126, {
          holes: [
            [0, 0, 0.082],
            [L, 0, 0.082],
            ...Array.from({ length: n }, (_, l) => [((l + 0.329) * L) / n, 0, 0.074]),
          ],
          flat: true,
          bush: false,
        })
        beams.push(ref)
        pin(g, X - j * w, y + j * 1.314, z - 0.218, z + 0.226, 0.061, 0)
      }
    }
    const units = Array.from({ length: n }, () => {
      const p = group(g)
      const w = (L / n) * 0.643
      box(p, orange, -w / 2, 0, 0, w, 0.097, 1.722)
      for (const s of [-1, 1]) {
        rodY(p, steel, -w, 0.651, s * 0.821, 0.037, 1.318)
        disc(p, brass, 0, 0, s * 0.91, 0.058, 0.259)
        disc(p, brass, -w, 1.314, s * 0.91, 0.058, 0.259)
      }
      return p
    })
    const base = group(g)
    for (const i of [-1, 1])
      for (const j of [0, 1]) pin(base, -w * j, 1.314 * j, i * 1.089 - 0.102, i * 1.089 + 0.102, 0.063, 0)
    for (const i of [-1, 1]) strut(base, dark, [0, -0.382, i * 1.145], [-w, 1.389, i * 1.145], 0.078)
    box(base, iron, 0, -0.474, 0, 1.189, 0.35, 2.241)
    return {
      move(t) {
        const u = (a * deg * (1 + sin(t))) / 2
        beams.forEach(b => (b.rotation.z = PI + u))
        units.forEach((p, i) => place(p, xy(X, y, ((i + 0.329) * L) / n, PI + u)))
        place(base, xy(X, y, L, PI + u))
      },
      labels: [tag('随动端', base, 0, -0.318, 0.956, -1), tag('水平踏板', units[1], -0.359, 0.054, 0.729)],
    }
  },
})
