import {
  model,
  range,
  PI,
  sin,
  bench,
  group,
  pin,
  teal,
  orange,
  arm,
  mix,
  deg,
  cos,
  TAU,
  xy,
  place,
  tag,
  floor,
} from '../lib/solid.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 8,
  cat: '折展结构',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['折叠与展开', '行程调节'],
    scene: ['建筑与家具', '教学演示'],
    also: ['连杆'],
  },
  title: '折角剪叉伸缩环',
  type: '摆动 → 摆动',
  desc: '把直剪叉改成折角杆，伸缩方向会沿圆周逐段转弯。',
  detail:
    '交叉点排成正多边形，每对折角杆的端点落在两条相邻径线上。内外铰点向相反方向滑开时，所有中铰点仍在同一圆上。折角由单元数决定。',
  tryIt: [
    '俯视并暂停在中间位置，沿一根橙杆从头看到尾。它的折角始终固定。',
    'Pause halfway in Top view. Follow one orange link across its center hinge and check that its bend stays fixed.',
  ],
  reading: [{ label: 'C. Hoberman · US 5024031', url: 'https://patents.google.com/patent/US5024031A/en' }],
  english: {
    title: 'Expanding scissor ring',
    summary: 'Angled scissor links make an expanding ring instead of a straight chain.',
    detail:
      'Each pair has its center on a regular polygon. End joints slide along neighboring radial lines. The angle of each rigid link is fixed by the number of units.',
    keywords: 'Hoberman|radial expansion',
  },
  keywords: '霍伯曼 变径环 伸缩球 径向桁架',
  angle: 119,
  viewDirection: [2, 14, 6],
  controls: [range('剪叉单元', 8, 12, 2, 10), range('最大张角', 54, 76, 1, 69, '°')],
  build(g, [n, limit]) {
    const half = PI / n,
      L = 2.788 * sin(half),
      width = 0.107
    bench(g, -0.647, 6.741, 6.739)
    const mount = group(g)
    mount.rotation.x = -PI / 2
    mount.position.y = -0.646
    const joints = [],
      segments = []
    for (let i = 0; i < n; i++) {
      const set = []
      for (let j = 0; j < 3; j++) set.push(pin(mount, 0, 0, 0.021, 0.364, 0.048))
      joints.push(set)
      const levels = []
      for (const [z, m] of [
        [0.111, teal],
        [0.263, orange],
      ]) {
        const bar = group(mount)
        for (const s of [-1, 1]) {
          const a = arm(bar, m, L, z, width, 0.106, {
            flat: true,
            bush: false,
            holes: [
              [0, 0, 0.061],
              [L, 0, 0.061],
            ],
          })
          a.rotation.z = s * (PI / 2 - half)
        }
        levels.push(bar)
      }
      segments.push(levels)
    }
    let inner
    return measured(
      (t, u) => {
        const a = mix(42, limit, u) * deg
        const R = (L * sin(a)) / sin(half),
          delta = L * cos(a)
        inner = R * cos(half) - delta
        for (let i = 0; i < n; i++) {
          const b = (i * TAU) / n,
            M = xy(0, 0, R, b)
          place(joints[i][0], M)
          place(joints[i][1], xy(0, 0, inner, b + half))
          place(joints[i][2], xy(0, 0, inner + 2 * delta, b + half))
          place(segments[i][0], M, b + PI / 2 + a)
          place(segments[i][1], M, b - PI / 2 - a)
        }
      },
      '内铰圆直径',
      () => 2 * inner,
      '',
      tag('折角中铰', joints[0][0], 0, 0, 0.437),
      tag('内圈铰点', joints[floor(n / 2)][1], 0, 0, 0.415, -1),
      tag('外圈铰点', joints[n - 2][2], 0, 0, 0.437, 1, 1)
    )
  },
})
