import {
  PI,
  model,
  range,
  group,
  arm,
  post,
  bench,
  box,
  ring,
  pin,
  bore,
  disc,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
  teal,
} from '../lib/solid.js'
import { gear, meshAngle } from '../lib/gears.js'

export default model({
  refs: [504],
  cat: '轮系',
  facets: {
    motion: ['旋转 → 旋转'],
    purpose: ['换向', '减速', '运动合成'],
    scene: ['教学演示'],
    also: ['齿轮'],
  },
  title: '弗格森机械悖论',
  type: '公转 → 三个不同转向',
  desc: '同一根轴上的三只输出轮只差一齿。中间轮的标记始终指向同一方向，相邻两轮的标记却缓慢地向两边分开。',
  detail:
    '固定中心轮有 N 齿。行星架每转一圈，N 齿输出轮相对地面没有自转，另外两轮分别转正 1/(N+1) 圈和负 1/(N−1) 圈。模型把原图的宽中间轮分成三个同轴刚连的齿段，各层采用相配模数，保持同一轴距。',
  english: {
    title: 'Ferguson’s paradox',
    summary:
      'Three coaxial gears differ by one tooth each. The center mark keeps its direction while its neighbors drift apart.',
    detail:
      'The fixed sun has N teeth. In one carrier turn the N-tooth output keeps its orientation relative to the ground. The other two turn +1/(N+1) and −1/(N−1) revolutions. The model divides the wide idler into three rigidly joined sections with different gear modules to preserve center distance.',
    keywords: 'mechanical paradox|one tooth difference',
  },
  controls: [range('基准齿数', 18, 26, 1, 20, ' 齿'), range('轴向间距', 0.445, 1.081, 0.003, 0.784)],
  angle: 17,
  keywords: 'Ferguson 机械悖论 差一齿',
  build(g, [n, span]) {
    const b = 14,
      D = 1.472,
      h = -4.313
    bench(g, h, 8.212, 5.129)
    post(g, 0, 0, h, -2.105, span + 0.457)
    const frame = group(g)
    const zs = -span - 0.481
    arm(frame, iron, D * 2, zs, 0.223, 0.187, {
      holes: [
        [0, 0, bore],
        [D, 0, bore],
        [D * 2, 0, bore],
      ],
      flat: true,
    })
    for (const x of [D, 2 * D]) pin(frame, x, 0, zs - 0.169, span + 0.409)
    gear(g, 0, 0, 0, n, (2 * D) / (b + n), dark, { d: 0.238 })
    const axle = ring(frame, dark, D, 0, 0, 0.168, bore, 2 * span + 0.103)
    const rows = [1, 0, -1].map((s, i) => {
      const N = n + s,
        z = -s * span,
        m = (2 * D) / (b + N)
      const idler = gear(frame, D, 0, z, b, m, brass, { d: 0.238, h: 0.178, detail: false })
      const out = gear(frame, D * 2, 0, z, N, m, [orange, steel, teal][i], {
        d: 0.238,
        detail: false,
        window: 0,
      })
      const r = (N * m) / 2
      const ray = group(out)
      ray.rotation.z = -meshAngle(meshAngle(0, n, b), b, N) + PI / 2
      box(ray, dark, r * 0.446, 0, 0.137, r * 0.567, 0.092, 0.037, 0.008)
      disc(ray, bright, 0.727 * r, 0, 0.138, 0.076, 0.039)
      return { N, idler, out }
    })
    return {
      move(t) {
        frame.rotation.z = t
        axle.rotation.z = meshAngle(-t, n, b)
        for (const { N, idler, out } of rows) {
          idler.rotation.z = meshAngle(-t, n, b)
          out.rotation.z = meshAngle(idler.rotation.z, b, N)
        }
      },
      labels: [tag('固定轮', g, -0.461, 0, 0.142, -1), tag('三层输出', rows[2].out, 0, 0, 0.472)],
      metric: '每圈自转 +1/' + (n + 1) + '、0、−1/' + (n - 1) + ' 圈',
    }
  },
})
