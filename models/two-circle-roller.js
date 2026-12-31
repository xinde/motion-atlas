import {
  model,
  range,
  pick,
  bench,
  group,
  PI,
  mesh,
  T,
  teal,
  orange,
  rodY,
  steel,
  disc,
  iron,
  rodX,
  brass,
  ball,
  cos,
  sin,
  sqrt,
  hypot,
  V,
  atan2,
  strut,
  min,
  floor,
  tag,
} from '../lib/solid.js'
import { stud } from '../lib/assemblies/exhibit.js'
import { visual } from '../lib/flow.js'
import { cord } from '../lib/bands.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 3,
  cat: '空间运动',
  facets: { motion: ['曲线轨迹', '空间复合运动'], purpose: ['平衡与补偿', '导向与支承'], scene: ['教学演示'] },
  title: '正交双环滚子',
  type: '曲线轨迹',
  desc: '两个正交圆环组成一个滚子。选对中心距后，它左右翻滚，中心却保持等高。',
  detail:
    '当中心距为半径的 √2 倍时，两个相同圆环共有的支承平面到对称中心的距离不变。这里逐步求公切面，再沿瞬时接触线滚动。忽略配件对重心的影响。',
  tryIt: [
    '从正面看橙色中心点，切换三种中心距，比较同样距离内中心的起伏。',
    'Track the orange midpoint from the front. Switch the spacing ratio and compare vertical motion over a roll.',
  ],
  reading: [{ label: 'A. T. Stewart · Two-Circle Roller (1966)', url: 'https://doi.org/10.1119/1.1972824' }],
  english: {
    title: 'Two-circle roller',
    summary: 'Two perpendicular hoops tumble around a midpoint that can stay level.',
    detail:
      'When the centers are √2 radii apart, every common support plane is equally distant from the midpoint. The model solves both contacts and rolls about their connecting line. Fittings are treated as massless.',
    keywords: 'Stewart roller|constant height',
  },
  keywords: '正交圆盘 恒高 双圆滚子',
  angle: 71,
  viewDirection: [3, 5, 14],
  controls: [range('圆环半径', 0.88, 1.18, 0.02, 1), pick('中心距与半径比', ['1.2', '√2', '1.6'], 1)],
  build(g, [radius, ratio]) {
    const R = radius,
      d = (R * [1.2, Math.SQRT2, 1.6][ratio]) / 2,
      tube = 0.064
    bench(g, 0, 7.776, 4.568)
    const body = group(g)
    for (const s of [-1, 1]) {
      const o = group(body, s * d, 0, 0)
      if (s > 0) o.rotation.x = PI / 2
      mesh(o, new T.TorusGeometry(R, tube, 12, 92), s > 0 ? teal : orange)
      for (const k of [-1, 1]) rodY(o, steel, 0, k * 0.499 * R, 0, 0.037, 0.92 * R)
      disc(o, iron, 0, 0, 0, 0.154, 0.27)
      stud(o, 0, 0, 0.139, 0.095)
    }
    rodX(body, brass, 0, 0, 0, 0.083, 2 * d)
    const mid = ball(body, orange, 0, 0, 0, 0.157)
    function plane(phi) {
      const C = cos(phi),
        S = sin(phi)
      let lo = -1,
        hi = 1
      for (let i = 0; i < 28; i++) {
        const u = (lo + hi) / 2,
          w = sqrt(1 - u * u)
        const f = 2 * d * u + R * (hypot(u, w * C) - hypot(u, w * S))
        if (f > 0) hi = u
        else lo = u
      }
      const u = (lo + hi) / 2,
        w = sqrt(1 - u * u),
        n = V(u, w * C, w * S)
      const p = V(u, n.y, 0)
        .normalize()
        .multiplyScalar(-R)
        .add(V(-d, 0, 0))
      const q = V(u, 0, n.z)
        .normalize()
        .multiplyScalar(-R)
        .add(V(d, 0, 0))
      return { n, p, q, h: tube - n.dot(p) + 0.013 }
    }
    // Parallel-transport the support normal. Both contact points have the same
    // velocity, so either one determines the translation of the assembly.
    const samples = [],
      N = 176,
      axis = V(0, 1, 0)
    for (let i = 0; i <= N; i++) {
      const info = plane(4.623 * (i / N - 0.5)),
        { n, p, q, h } = info
      let pos, rot
      if (i === 0) {
        rot = new T.Quaternion().setFromUnitVectors(n, axis)
        const delta = p.clone().sub(q).applyQuaternion(rot)
        rot.premultiply(new T.Quaternion().setFromAxisAngle(axis, -atan2(delta.x, delta.z)))
        pos = V(0, h, 0)
      } else {
        const prev = samples[i - 1]
        rot = prev.rot.clone().multiply(new T.Quaternion().setFromUnitVectors(n, prev.n))
        const pt = p.clone().lerp(prev.p, 0.5)
        pos = prev.pos.clone().add(pt.clone().applyQuaternion(prev.rot)).sub(pt.applyQuaternion(rot))
        pos.y = h
      }
      samples.push({ ...info, pos, rot })
    }
    // Align the endpoint chord with the long direction of the table.
    const center = samples[N / 2].pos.clone().setY(0)
    const chord = samples[0].pos.clone().sub(samples[N].pos)
    const yaw = new T.Quaternion().setFromAxisAngle(axis, atan2(chord.z, chord.x))
    for (const frame of samples) {
      frame.pos.sub(center).applyQuaternion(yaw)
      frame.rot.premultiply(yaw)
    }
    visual(cord(g, brass, 0.014, N, 6)).setPath(v =>
      samples[Math.round(N * v)].pos.clone().setY(0.026).toArray()
    )
    const contacts = [0, 1].map(() => visual(ball(g, brass, 0, 0, 0, 0.071)))
    const line = visual(strut(g, steel, [0, 0, 0], [0, 0, 1], 0.016))
    return measured(
      (t, u) => {
        const k = min(N - 1, floor(u * N)),
          a = samples[k],
          b = samples[k + 1],
          s = u * N - k
        body.quaternion.slerpQuaternions(a.rot, b.rot, s)
        body.position.lerpVectors(a.pos, b.pos, s)
        for (const [i, p] of [a.p, a.q].entries()) {
          contacts[i].position
            .copy(p)
            .lerp(i ? b.q : b.p, s)
            .applyQuaternion(body.quaternion)
            .add(body.position)
          contacts[i].position.y = 0.041
        }
        line.join(...contacts.map(o => o.position.toArray()))
      },
      '中心高度',
      () => body.position.y,
      '',
      tag('双环中点', mid, 0, 0, 0),
      tag('公切线', line, 0, 0, 0, -1, 1),
      tag('滚动接点', contacts[1], 0, 0, 0.038)
    )
  },
})
