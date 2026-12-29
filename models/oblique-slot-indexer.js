import {
  PI,
  TAU,
  sin,
  cos,
  asin,
  floor,
  clamp,
  range,
  round,
  model,
  post,
  bench,
  group,
  ring,
  pin,
  bore,
  rodX,
  tag,
  orange,
  dark,
  brass,
  bright,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { gearbox } from '../lib/bevel.js'
import { sweep } from '../lib/helix.js'

export default model({
  refs: [364],
  cat: '间歇',
  facets: { motion: ['旋转 → 间歇'], purpose: ['分度', '换向'], scene: ['自动化', '机床'] },
  title: '斜槽滚子分度器',
  type: '连续旋转 → 垂轴间歇转动',
  desc: '径向滚子从斜槽一端进入，从另一端退出，推动竖轴转过一个槽距。',
  detail:
    '转到俯视图看滚子怎样从两个槽壁之间穿过。滚子离开后，竖轴停歇，等下一根滚子到达。这里用等导程的斜槽表示分度工作段，不含锁紧附件。',
  english: {
    title: 'Oblique slot indexer',
    summary:
      'A radial roller passes through an inclined slot and advances the vertical shaft by one slot pitch.',
    detail:
      'Look down from above to follow the roller between the slot walls. Once it leaves, the shaft pauses until another roller arrives. A constant-lead slot represents the indexing portion of the stroke. Locking devices are omitted.',
  },
  controls: [range('拨辊数', 4, 6, 1, 5, ' 个'), range('斜槽数', 8, 14, 1, 10, ' 道')],

  build(g, [n, N]) {
    const r = 1.656,
      R = 1.329,
      D = R + r - 0.031,
      x = -D / 2,
      X = -x,
      h = -2.232,
      span = 0.572
    bench(g, h, 7.24, 3.724)
    post(g, x, 0, h, -1.173, 0.39)
    const drive = group(g, x),
      ax = gearbox(g, X)
    ring(drive, iron, 0, 0, 0, 1.036, bore, 0.498)
    for (let i = 0; i < n; i++) {
      const a = group(drive)
      a.rotation.z = (i * TAU) / n
      rodX(a, bright, 1.239, 0, 0, 0.056, 0.443)
      rodX(a, orange, 1.511, 0, 0, 0.102, 0.228)
    }
    pin(ax, 0, 0, h, 1.866)
    ring(ax, paint, 0, 0, -1.471, 0.31, bore, 1.512)
    const drum = group(ax)
    ring(drum, dark, 0, 0, 0, R - 0.119, bore, 1.422)
    for (let i = 0; i < N; i++) {
      sweep(
        drum,
        i === 0 ? brass : steel,
        u => {
          const y = (u * 2 - 1) * span,
            t = PI + (TAU * (i + 0.5)) / N - (y * PI) / (span * N)
          return [
            [-0.047, R - 0.127],
            [0.047, R - 0.127],
            [0.047, R + 0.021],
            [-0.047, R + 0.021],
          ].map(([a, d]) => [d * cos(t + a), d * sin(t + a), y])
        },
        26
      )
    }
    const beta = asin(span / r)
    return {
      move(t) {
        drive.rotation.z = t
        const j = floor((t * n) / TAU + 0.5),
          u = t - (TAU * j) / n
        drum.rotation.z = ((j + (sin(clamp(u, -beta, beta)) * r) / (2 * span)) * TAU) / N
      },
      labels: [tag('滚子', drive, r - 0.14, 0, 0.051, -1), tag('斜槽轮', drum, 0, -R, 0.116)],
      metric: '每次分度 ' + round(360 / N) + '°',
    }
  },
})
