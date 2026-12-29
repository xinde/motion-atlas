import {
  T,
  PI,
  TAU,
  cos,
  range,
  pick,
  model,
  round,
  group,
  pin,
  bore,
  box,
  ring,
  disc,
  plate,
  hole,
  bench,
  tag,
  orange,
  steel,
  iron,
  brass,
  paint,
} from '../lib/solid.js'
import { timber } from '../lib/assemblies/woodwork.js'

export default model({
  refs: [174, 180],
  cat: '夹持',
  facets: {
    motion: ['直线 → 摆动', '触发 → 启停'],
    purpose: ['夹紧', '锁定与释放'],
    scene: ['木工', '机床'],
    also: ['凸轮'],
  },
  title: '偏心工作台夹具',
  type: '工件进给 → 偏心夹紧',
  desc: '推入板材，偏心夹头转到开口更小的位置。换成单侧夹头，可以和固定靠山一起使用。',
  detail:
    '偏心轮绕固定销旋转时，离轴心较远的一侧逐渐靠近板材。这里将原图的异形夹爪简化为偏心圆轮，用设定的相位展示推入和松开，忽略自锁所需的摩擦条件。',
  english: {
    title: 'Eccentric table clamp',
    summary:
      'Feed in a board and the eccentric jaws turn to narrow the opening. A single jaw can clamp against a fixed fence.',
    detail:
      'As the eccentric turns about a fixed pin, its longer radius swings toward the board. Circular eccentrics stand in for the shaped jaws in the drawing. The model prescribes the feed and release sequence and omits the friction conditions for self-locking.',
    aliases: { 174: 'Double eccentric clamp', 180: 'Single table clamp' },
  },
  controls: [
    pick('夹持方式', ['双偏心', '单侧靠山']),
    range('工件厚度', 0.449, 1.152, 0.001, 0.836),
    range('偏心距', 0.131, 0.389, 0.003, 0.248),
  ],
  aliases: { 174: '双侧偏心夹', 180: '单侧台夹' },
  presets: { 180: [1, 0.84, 0.248] },
  build(g, [k, w, e]) {
    const r = 0.84,
      h = -2.796
    bench(g, h, 7.27, 2.861)
    box(g, paint, 0.31, -0.198, -0.596, 2.281, 5.191, 0.277)
    box(g, steel, 1.786, 0, -0.469, 4.433, w - 0.184, 0.173)
    const work = group(g)
    box(work, timber, 0, 0, 0, 4.318, w, 0.746, 0.042)
    const cams = [-1, 1].map(i => {
      if (i < 0 && k) {
        box(g, steel, 0, -w / 2 - 0.211, 0, 3.541, 0.403, 0.932, 0.04)
        return null
      }
      const y = i * (r + w / 2 + e + 0.007)
      pin(g, 0, y, -0.717, 0.518)
      const p = group(g, 0, y, 0),
        s = new T.Shape()
      s.absarc(e, 0, r - 0.019, 0, TAU)
      hole(s, 0, 0, bore + 0.019)
      plate(p, i < 0 ? steel : orange, s, 0, 0, 0, 0.707, 0.019)
      ring(p, iron, 0, 0, 0.409, 0.218, bore, 0.123, 0.013)
      disc(p, brass, e + 0.574, 0, 0.374, 0.082, 0.041)
      return p
    })
    return {
      move(t) {
        const u = 0.5 - 0.5 * cos(t)
        work.position.x = 3.354 - u * 3.501
        cams.forEach((p, j) => {
          if (p) p.rotation.z = ((j ? -1 : 1) * u * PI) / 2
        })
      },
      labels: [tag('偏心夹头', cams[1], 0.464, 0, 0.366, -1), tag('工件', work, 1.134, 0, 0.381, 1, 1)],
      metric: '夹紧间隙 ' + round(w + 0.014, 3),
    }
  },
})
