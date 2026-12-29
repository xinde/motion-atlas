import {
  PI,
  TAU,
  sin,
  cos,
  deg,
  mod,
  xy,
  min,
  clamp,
  floor,
  model,
  range,
  group,
  bench,
  post,
  place,
  arm,
  box,
  pulley,
  tag,
  brass,
  orange,
  iron,
  steel,
  dark,
  paint,
} from '../lib/solid.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'
import { toothCount } from '../lib/assemblies/pawl-drives.js'

export default model({
  refs: [73],
  cat: '棘轮',
  facets: { motion: ['旋转 → 间歇'], purpose: ['单向传动', '分度'], scene: ['自动化'], also: ['间歇'] },
  title: '压簧单圈拨齿',
  type: '连续旋转 → 单齿步进',
  desc: '随盘转动的棘爪经过固定簧片时被压向轮齿，离开后弹起，棘轮停止。',
  detail:
    '主动盘和棘轮同轴。观察橙色拨爪接近上方簧片的过程，只有进入工作角度才会压下。把运转速度降到四分之一，可以看清脱开和停歇。',
  english: {
    title: 'Spring-loaded indexer',
    summary:
      'A fixed leaf spring presses the revolving pawl into the teeth. Once clear, the pawl lifts and the ratchet stops.',
    detail:
      'The driver and ratchet share an axis. Watch the orange pawl approach the spring at the top. It presses down only within the working arc. Slow the motion to quarter speed to see the release and dwell.',
  },
  controls: [toothCount, range('压下位置', 58, 122, 1, 90, '°')],
  angle: 89,
  build(g, [n, a]) {
    const h = -2.316,
      R = 1.207,
      s = TAU / n
    bench(g, h, 5.86, 3.363)
    post(g, 0, 0, h, -1.076, 0.462)
    const drive = pulley(g, 0, 0, -0.435, 1.817, iron, 0.189)
    const w = ratchet(g, 0, 0, 0, R, n, steel)
    const p = ratchetPawl(g, w, 0, orange, 0.035)
    const U = Math.round((a * deg - 0.5 * s) / s) * s
    const shoe = group(g)
    shoe.rotation.z = U
    const leaf = arm(shoe, brass, 1.557, 0.452, 0.102, 0.084, { holes: [], flat: true })
    place(leaf, [1.815, -0.353], PI / 2 + 0.204)
    const A = xy(0, 0, 1.815, U)
    const x = A[0] + 0.351 * sin(U),
      y = A[1] - 0.351 * cos(U)
    box(g, paint, -2.186, (h + y) / 2, 0.577, 0.219, y - h, 0.215)
    box(g, dark, (-2.186 + x) / 2, y, 0.61, 2.336 + x, 0.168, 0.262)
    box(p, orange, R + 0.197, 0, -0.256, 0.135, 0.201, 0.21)
    return {
      move(t) {
        const u = mod(t - U),
          v = floor((t - U) / TAU) * s + min(s, u)
        drive.rotation.z = t
        w.rotation.z = v
        const extra = u < s ? 0 : 0.169 * clamp(min(u - s, TAU - u) * 6, 0, 1)
        p.set(t, v, extra)
      },
      labels: [tag('压簧', leaf, 0.728, 0, 0.051, -1), tag('拨爪', p, R + 0.18, 0, 0.223, 1, 1)],
      metric: '每转推进 1 齿',
    }
  },
})
